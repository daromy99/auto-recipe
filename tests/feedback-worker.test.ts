import { describe, expect, it, vi } from 'vitest';
import {
  buildIssueBody,
  fenceFor,
  hashIp,
  isUsableRepo,
  isValidSlug,
  keys,
  neutralize,
  validateMessage,
} from '../worker/feedback';
import { handleRequest } from '../worker/index';
import type { Env, KVLike } from '../worker/types';

const NOW = new Date('2026-11-29T05:30:00Z');
const IP = '203.0.113.7';
const SLUGS = new Set(['claude-code-plan-mode-mvp']);

describe('검증 헬퍼', () => {
  it('slug 형식', () => {
    expect(isValidSlug('abc-123')).toBe(true);
    expect(isValidSlug('ABC')).toBe(false);
    expect(isValidSlug('../etc')).toBe(false);
    expect(isValidSlug('a'.repeat(81))).toBe(false);
    expect(isValidSlug(5)).toBe(false);
  });
  it('message: 필수/길이/제어문자', () => {
    expect(validateMessage('', true).ok).toBe(false);
    expect(validateMessage('   ', true).ok).toBe(false);
    expect(validateMessage(undefined, false)).toEqual({ ok: true, value: '' });
    expect(validateMessage('a\u0000b\nc', true)).toEqual({ ok: true, value: 'a b c' });
    expect(validateMessage('가'.repeat(300), true).ok).toBe(true);
    expect(validateMessage('가'.repeat(301), true).ok).toBe(false);
    expect(validateMessage(12, true).ok).toBe(false);
  });
  it('멘션·URL 무력화', () => {
    const out = neutralize('@octocat 보세요 https://x.example/a http://y.example');
    expect(out).not.toMatch(/@(?!​)/);
    expect(out).toContain('hxxps://x.example/a');
    expect(out).toContain('hxxp://y.example');
    expect(out).not.toMatch(/https?:\/\//);
  });
  it('펜스는 본문의 백틱보다 길다', () => {
    expect(fenceFor('plain')).toBe('```');
    expect(fenceFor('a ```` b')).toBe('`````');
    const body = buildIssueBody({ slug: 'a-b', message: 'x ``` y ```` z', now: NOW });
    expect(body).toContain('\n`````\n');
    expect(body.startsWith('<!-- recipe:a-b -->')).toBe(true);
  });
  it('키 형식과 IP 해시', async () => {
    const h = await hashIp(IP, 'salt', NOW);
    expect(h).toMatch(/^[0-9a-f]{16}$/);
    expect(h).not.toContain(IP);
    expect(await hashIp(IP, 'salt', new Date('2026-11-30T00:00:00Z'))).not.toBe(h);
    expect(keys.hourly(h, NOW)).toBe(`rl:${h}:2026112905`);
    expect(keys.upDedupe(h, 's', NOW)).toBe(`upd:${h}:s:20261129`);
  });
  it('저장소 플레이스홀더는 미설정으로 본다', () => {
    expect(isUsableRepo('OWNER/REPO')).toBe(false);
    expect(isUsableRepo(undefined)).toBe(false);
    expect(isUsableRepo('acme/site')).toBe(true);
  });
});

function fakeKv() {
  const store = new Map<string, string>();
  const ttl = new Map<string, number | undefined>();
  const kv: KVLike = {
    get: async (k) => store.get(k) ?? null,
    put: async (k, v, o) => {
      store.set(k, v);
      ttl.set(k, o?.expirationTtl);
    },
    list: async (o) => ({ keys: [...store.keys()].filter((k) => k.startsWith(o?.prefix ?? '')).map((name) => ({ name })), list_complete: true }),
  };
  return { kv, store, ttl };
}

function setup(extra: Partial<Env> = {}) {
  const { kv, store, ttl } = fakeKv();
  const env: Env = {
    ASSETS: { fetch: async (input) => new Response('x', { status: SLUGS.has(new URL(String(input instanceof Request ? input.url : input)).pathname.split('/').pop()!.replace('.html', '')) ? 200 : 404 }) },
    FEEDBACK_KV: kv,
    GITHUB_REPO: 'acme/site',
    GITHUB_TOKEN: 'TEST_TOKEN_PLACEHOLDER',
    ...extra,
  };
  const ghFetch = vi.fn(async (_u: unknown, _i?: unknown) => new Response('{}', { status: 201 }));
  const deps = { fetch: ghFetch as unknown as typeof fetch, now: () => NOW };
  const call = (body: unknown, init: { origin?: string; ip?: string; raw?: string; method?: string } = {}) =>
    handleRequest(
      new Request('https://site.test/api/feedback', {
        method: init.method ?? 'POST',
        headers: { 'content-type': 'application/json', 'cf-connecting-ip': init.ip ?? IP, ...(init.origin ? { origin: init.origin } : {}) },
        body: init.raw ?? JSON.stringify(body),
      }),
      env,
      deps,
    );
  return { env, store, ttl, ghFetch, call };
}

const slug = 'claude-code-plan-mode-mvp';

describe('Worker /api/feedback', () => {
  it('잘못된 slug → 400', async () => {
    const t = setup();
    expect((await t.call({ slug: 'Bad Slug', kind: 'up' })).status).toBe(400);
  });
  it('존재하지 않는 레시피 → 404', async () => {
    const t = setup();
    expect((await t.call({ slug: 'nope', kind: 'up' })).status).toBe(404);
  });
  it('301자 message → 400, GitHub 호출 없음', async () => {
    const t = setup();
    const res = await t.call({ slug, kind: 'issue', message: 'a'.repeat(301) });
    expect(res.status).toBe(400);
    expect(t.ghFetch).not.toHaveBeenCalled();
  });
  it('다른 Origin 은 403, 같은 Origin 은 통과', async () => {
    const t = setup();
    expect((await t.call({ slug, kind: 'up' }, { origin: 'https://evil.test' })).status).toBe(403);
    expect((await t.call({ slug, kind: 'up' }, { origin: 'https://site.test' })).status).toBe(200);
  });
  it('2KB 초과 본문 → 413', async () => {
    const t = setup();
    expect((await t.call(null, { raw: JSON.stringify({ slug, kind: 'up', pad: 'x'.repeat(3000) }) })).status).toBe(413);
  });
  it('허니팟은 200 이지만 아무것도 하지 않는다', async () => {
    const t = setup();
    const res = await t.call({ slug, kind: 'issue', message: '오류', website: 'http://spam.test' });
    expect(res.status).toBe(200);
    expect(t.ghFetch).not.toHaveBeenCalled();
    expect(t.store.size).toBe(0);
  });
  it('토큰이 없으면 issue → 503', async () => {
    const t = setup({ GITHUB_TOKEN: undefined });
    expect((await t.call({ slug, kind: 'issue', message: '오류' })).status).toBe(503);
  });
  it('issue 는 GitHub 에 등록되고 IP/해시가 본문에 없다', async () => {
    const t = setup();
    const res = await t.call({ slug, kind: 'issue', message: '@someone 명령이 없어요 https://x.example' });
    expect(res.status).toBe(200);
    const [url, init] = t.ghFetch.mock.calls[0] as [string, RequestInit & { headers: Record<string, string> }];
    expect(url).toBe('https://api.github.com/repos/acme/site/issues');
    expect(init.headers['user-agent']).toBeTruthy();
    const payload = JSON.parse(init.body as string) as { title: string; body: string; labels: string[] };
    expect(payload.labels).toEqual(['user-feedback']);
    expect(payload.title).toBe(`[오류 제보] ${slug}`);
    expect(payload.body).toContain(`<!-- recipe:${slug} -->`);
    const h = await hashIp(IP, '', NOW);
    expect(payload.body).not.toContain(IP);
    expect(payload.body).not.toContain(h);
    expect(payload.body).toContain('hxxps://');
  });
  it('시간당 issue 3건 초과 → 429', async () => {
    const t = setup();
    for (let i = 0; i < 3; i++) expect((await t.call({ slug, kind: 'issue', message: `m${i}` })).status).toBe(200);
    expect((await t.call({ slug, kind: 'issue', message: 'm4' })).status).toBe(429);
    expect(t.ghFetch).toHaveBeenCalledTimes(3);
  });
  it('속도 제한 바인딩이 거부하면 429', async () => {
    const t = setup({ FEEDBACK_LIMITER: { limit: async () => ({ success: false }) } });
    expect((await t.call({ slug, kind: 'up' })).status).toBe(429);
  });
  it('시간당 요청 10건 초과 → 429, 카운터 TTL 3600', async () => {
    const t = setup();
    for (let i = 0; i < 10; i++) await t.call({ slug, kind: 'up' });
    expect((await t.call({ slug, kind: 'up' })).status).toBe(429);
    const h = await hashIp(IP, '', NOW);
    expect(t.ttl.get(keys.hourly(h, NOW))).toBe(3600);
  });
  it('👍 는 같은 IP·슬러그·날짜에 한 번만 센다', async () => {
    const t = setup();
    await t.call({ slug, kind: 'up' });
    const second = await t.call({ slug, kind: 'up' });
    expect(await second.json()).toMatchObject({ duplicate: true });
    expect(t.store.get(`up:${slug}`)).toBe('1');
    await t.call({ slug, kind: 'up' }, { ip: '198.51.100.9' });
    expect(t.store.get(`up:${slug}`)).toBe('2');
    const h = await hashIp(IP, '', NOW);
    expect(t.ttl.get(keys.upDedupe(h, slug, NOW))).toBe(86400);
  });
});

describe('Worker 기타 경로', () => {
  it('/api/stats 는 up 집계만 돌려주고 캐시한다', async () => {
    const t = setup();
    t.store.set('up:a', '4');
    t.store.set('up:b', '1');
    t.store.set('upd:xx:a:20261129', '1');
    t.store.set('rl:xx:2026112905', '3');
    const res = await handleRequest(new Request('https://site.test/api/stats'), t.env);
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toContain('max-age=300');
    expect(await res.json()).toEqual({ up: { a: 4, b: 1 } });
  });
  it('알 수 없는 /api/* 는 404 JSON, 잘못된 메서드는 405', async () => {
    const t = setup();
    const res = await handleRequest(new Request('https://site.test/api/other'), t.env);
    expect(res.status).toBe(404);
    expect(res.headers.get('content-type')).toContain('json');
    expect((await handleRequest(new Request('https://site.test/api/feedback'), t.env)).status).toBe(405);
  });
  it('비 API 경로는 ASSETS 로 넘긴다', async () => {
    const t = setup();
    const res = await handleRequest(new Request('https://site.test/'), t.env);
    expect(res.status).toBe(404); // fake ASSETS
  });
});
