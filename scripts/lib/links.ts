// 외부 링크 추출 + 응답 확인. fetch 는 주입 가능하다.
import { classifyLines } from './recipe';

export type LinkStatus = 'ok' | 'warn' | 'fail';

export interface LinkResult {
  url: string;
  status: LinkStatus;
  code?: number;
  detail?: string;
}

const PLACEHOLDER_HOST = /(^|\.)(example\.(com|org|net)|localhost|invalid)$|\.test$|^127\.|^0\.0\.0\.0$|^\[?::1\]?$/i;
const PLACEHOLDER_TOKEN = /your|placeholder|<|>|\{|\}|\$|%7b|xxx/i;

/** 코드 펜스와 인라인 코드를 지운다(코드 안의 URL 은 템플릿인 경우가 많다). */
function stripCode(md: string): string {
  return classifyLines(md)
    .filter((l) => !l.inFence)
    .map((l) => l.text.replace(/`[^`]*`/g, ' '))
    .join('\n');
}

export function isCheckableUrl(raw: string): boolean {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return false;
  if (PLACEHOLDER_HOST.test(u.hostname)) return false;
  if (PLACEHOLDER_TOKEN.test(raw)) return false;
  if (!u.hostname.includes('.')) return false;
  return true;
}

/** 마크다운 링크 `[t](url)` 과 맨 URL 을 모두 뽑는다(중복 제거, 자리표시자 호스트 제외). */
export function extractLinks(md: string): string[] {
  const text = stripCode(md);
  const found = new Set<string>();
  for (const m of text.matchAll(/https?:\/\/[^\s<>()[\]"'`]+/g)) {
    const url = m[0].replace(/[.,;:!?*_]+$/, '');
    if (isCheckableUrl(url)) found.add(url);
  }
  return [...found];
}

export interface CheckLinksOptions {
  fetch?: typeof fetch;
  timeoutMs?: number;
  concurrency?: number;
}

const FAIL_NET_CODES = ['ENOTFOUND', 'ECONNREFUSED', 'EAI_AGAIN', 'ECONNRESET', 'ENETUNREACH', 'CERT_', 'ERR_TLS', 'UND_ERR_CONNECT'];

function classifyStatus(code: number): LinkStatus {
  if (code >= 200 && code < 400) return 'ok';
  if (code === 404 || code === 410) return 'fail';
  return 'warn'; // 401/403/429/5xx 및 그 밖의 4xx: 봇 차단·일시 장애일 수 있다
}

function errorCodes(e: unknown): string {
  const err = e as { code?: string; name?: string; message?: string; cause?: { code?: string; message?: string } };
  return [err.code, err.cause?.code, err.name, err.cause?.message, err.message].filter(Boolean).join(' ');
}

async function attempt(doFetch: typeof fetch, url: string, method: 'HEAD' | 'GET', timeoutMs: number): Promise<{ code: number } | { error: unknown; timeout: boolean }> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await doFetch(url, { method, redirect: 'follow', signal: ctrl.signal, headers: { 'user-agent': 'auto-recipe-link-check' } });
    // 본문은 읽지 않고 버린다.
    void res.body?.cancel?.().catch(() => {});
    return { code: res.status };
  } catch (error) {
    return { error, timeout: ctrl.signal.aborted };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkLink(url: string, opts: CheckLinksOptions = {}): Promise<LinkResult> {
  const doFetch = opts.fetch ?? fetch;
  const timeoutMs = opts.timeoutMs ?? 10_000;
  let r = await attempt(doFetch, url, 'HEAD', timeoutMs);
  // HEAD 가 막힌 서버가 많아 성공이 아니면 GET 으로 한 번 더 확인한다.
  if (!('code' in r) || classifyStatus(r.code) !== 'ok') r = await attempt(doFetch, url, 'GET', timeoutMs);
  if ('code' in r) {
    const status = classifyStatus(r.code);
    return { url, status, code: r.code, detail: status === 'ok' ? undefined : `HTTP ${r.code}` };
  }
  if (r.timeout) return { url, status: 'warn', detail: `${timeoutMs}ms 시간 초과` };
  const codes = errorCodes(r.error);
  // 응답 헤더가 매우 큰 사이트(예: gemini.google.com)는 Node(undici)의 헤더 크기 한도에 걸려
  // TypeError('fetch failed') + cause.code 'UND_ERR_HEADERS_OVERFLOW' 로 던진다. 사이트가 없는 것이 아니라
  // 헤더를 다 읽지 못한 것이므로 DNS 실패(fail)와 달리 warn 으로 두고 사람이 확인하게 한다.
  if (codes.includes('UND_ERR_HEADERS_OVERFLOW')) {
    return { url, status: 'warn', detail: 'UND_ERR_HEADERS_OVERFLOW (응답 헤더가 커서 확인 못 함)' };
  }
  const isFail = FAIL_NET_CODES.some((c) => codes.includes(c)) || /fetch failed|getaddrinfo|ENOTFOUND/i.test(codes);
  return { url, status: isFail ? 'fail' : 'warn', detail: codes.slice(0, 120) || '연결 실패' };
}

/** 동시 실행 수를 제한해 모든 링크를 확인한다. 입력 순서를 유지한다. */
export async function checkLinks(urls: string[], opts: CheckLinksOptions = {}): Promise<LinkResult[]> {
  const concurrency = opts.concurrency ?? 4;
  const results: LinkResult[] = new Array(urls.length);
  let next = 0;
  async function worker() {
    while (next < urls.length) {
      const i = next++;
      results[i] = await checkLink(urls[i], opts);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, urls.length) }, worker));
  return results;
}
