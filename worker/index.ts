// auto-recipe 피드백 Worker. run_worker_first 가 /api/* 만 보내므로 정적 페이지는 여기를 거치지 않는다.
//   POST /api/feedback  {slug, kind: "up"|"issue", message?, website?}
//   GET  /api/stats     {up: {slug: count}}
import {
  BODY_MAX_BYTES,
  ISSUE_LABEL,
  MAX_ISSUES_PER_HOUR,
  MAX_REQUESTS_PER_HOUR,
  buildIssueBody,
  hashIp,
  isUsableRepo,
  isValidSlug,
  issueTitle,
  keys,
  validateMessage,
} from './feedback';
import type { Env } from './types';

export interface Deps {
  fetch: typeof fetch;
  now: () => Date;
}

const defaultDeps: Deps = { fetch: (...a) => fetch(...a), now: () => new Date() };

function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

async function bumpHourly(env: Env, key: string, max: number): Promise<boolean> {
  // KV 는 원자적 증가를 지원하지 않는다. 동시 요청이면 조금 더 통과할 수 있지만 남용 억제 용도로는 충분하다.
  const n = Number((await env.FEEDBACK_KV.get(key)) ?? '0');
  if (n >= max) return false;
  await env.FEEDBACK_KV.put(key, String(n + 1), { expirationTtl: 3600 });
  return true;
}

async function recipeExists(env: Env, url: URL, slug: string): Promise<boolean> {
  // build.format 이 'file' 이라 실제 파일은 /dev/<slug>.html 또는 /guides/<slug>.html 이다.
  // 정적 자산은 .html 요청을 확장자 없는 주소로 리다이렉트하므로 둘 다 시도한다.
  // (v1 의 /recipes/<slug> 는 _redirects 로 새 주소에 연결되므로 확인 대상에서 뺀다.)
  for (const base of ['/dev', '/guides']) {
    for (const path of [`${base}/${slug}`, `${base}/${slug}.html`]) {
      const res = await env.ASSETS.fetch(new URL(path, url));
      if (res.status === 200) return true;
    }
  }
  return false;
}

async function handleFeedback(request: Request, env: Env, deps: Deps): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return json(403, { error: 'forbidden' });

  const declared = Number(request.headers.get('content-length') ?? '0');
  if (declared > BODY_MAX_BYTES) return json(413, { error: 'too large' });
  const text = await request.text();
  if (new TextEncoder().encode(text).length > BODY_MAX_BYTES) return json(413, { error: 'too large' });

  let data: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('not object');
    data = parsed as Record<string, unknown>;
  } catch {
    return json(400, { error: 'invalid json' });
  }

  // 허니팟: 봇에게는 성공한 것처럼 보이게 하고 아무것도 하지 않는다.
  if (typeof data.website === 'string' && data.website.trim() !== '') return json(200, { ok: true });

  if (!isValidSlug(data.slug)) return json(400, { error: 'invalid slug' });
  const slug = data.slug;
  const kind = data.kind;
  if (kind !== 'up' && kind !== 'issue') return json(400, { error: 'invalid kind' });
  const msg = validateMessage(data.message, kind === 'issue');
  if (!msg.ok) return json(400, { error: msg.error });

  const now = deps.now();
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const ipHash = await hashIp(ip, env.FEEDBACK_SALT ?? '', now);

  // 속도 제한: 분당(바인딩) + 시간당(KV). 둘 다 ip 해시가 키다.
  if (env.FEEDBACK_LIMITER) {
    const { success } = await env.FEEDBACK_LIMITER.limit({ key: ipHash });
    if (!success) return json(429, { error: 'rate limited' }, { 'retry-after': '60' });
  }
  if (!(await bumpHourly(env, keys.hourly(ipHash, now), MAX_REQUESTS_PER_HOUR))) {
    return json(429, { error: 'rate limited' }, { 'retry-after': '3600' });
  }
  if (kind === 'issue' && !(await bumpHourly(env, keys.hourlyIssue(ipHash, now), MAX_ISSUES_PER_HOUR))) {
    return json(429, { error: 'rate limited' }, { 'retry-after': '3600' });
  }

  if (!(await recipeExists(env, url, slug))) return json(404, { error: 'unknown recipe' });

  if (kind === 'up') {
    const dedupe = keys.upDedupe(ipHash, slug, now);
    if (await env.FEEDBACK_KV.get(dedupe)) return json(200, { ok: true, duplicate: true });
    await env.FEEDBACK_KV.put(dedupe, '1', { expirationTtl: 86400 });
    // 읽고 쓰는 방식이라 원자적이지 않다. 동시 👍 가 겹치면 1 정도 덜 셀 수 있으며 순위 용도로는 무방하다.
    const n = Number((await env.FEEDBACK_KV.get(keys.upCount(slug))) ?? '0');
    await env.FEEDBACK_KV.put(keys.upCount(slug), String(n + 1));
    return json(200, { ok: true });
  }

  if (!env.GITHUB_TOKEN || !isUsableRepo(env.GITHUB_REPO)) return json(503, { error: 'issue reporting is not configured' });
  try {
    const res = await deps.fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/issues`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.GITHUB_TOKEN}`,
        accept: 'application/vnd.github+json',
        'content-type': 'application/json',
        'user-agent': 'auto-recipe-feedback-worker',
        'x-github-api-version': '2022-11-28',
      },
      body: JSON.stringify({
        title: issueTitle(slug),
        body: buildIssueBody({ slug, message: msg.value, now }),
        labels: [ISSUE_LABEL],
      }),
    });
    if (!res.ok) return json(503, { error: 'upstream error' });
  } catch {
    return json(503, { error: 'upstream error' });
  }
  return json(200, { ok: true });
}

async function handleStats(env: Env): Promise<Response> {
  const up: Record<string, number> = {};
  let cursor: string | undefined;
  for (let page = 0; page < 5; page++) {
    const res = await env.FEEDBACK_KV.list({ prefix: 'up:', cursor, limit: 200 });
    for (const k of res.keys) {
      const n = Number(await env.FEEDBACK_KV.get(k.name));
      if (Number.isFinite(n) && n > 0) up[k.name.slice(3)] = n;
    }
    if (res.list_complete) break;
    cursor = res.cursor;
  }
  return json(200, { up }, { 'cache-control': 'public, max-age=300' });
}

export async function handleRequest(request: Request, env: Env, deps: Deps = defaultDeps): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname === '/api/feedback') {
    if (request.method !== 'POST') return json(405, { error: 'method not allowed' }, { allow: 'POST' });
    return handleFeedback(request, env, deps);
  }
  if (url.pathname === '/api/stats') {
    if (request.method !== 'GET') return json(405, { error: 'method not allowed' }, { allow: 'GET' });
    return handleStats(env);
  }
  if (url.pathname.startsWith('/api/')) return json(404, { error: 'not found' });
  return env.ASSETS.fetch(request);
}

export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};
