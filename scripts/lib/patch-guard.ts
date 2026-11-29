// 자가 치유용 패치 가드. AI 출력은 신뢰하지 않는 입력이다. 하나라도 어기면 그 레시피의 패치 전체를 버린다.
// 순수 함수만 둔다(파일·네트워크 접근 없음).
import { scanContentSafety } from '../../src/lib/content-safety';
import { classifyLines, splitFrontmatter } from './recipe';

export interface Edit {
  find: string;
  replace: string;
  reason?: string;
  evidenceUrl?: string;
}

export const MAX_EDITS = 8;
export const MAX_CHANGE_RATIO = 0.15;
/** 원문에 없던 이 단어들을 새로 들여오면 거부한다 (광고·제휴·할인 유도 방지). */
export const BANNED_NEW_WORDS = /광고|제휴|affiliate|sponsored|쿠폰|할인/i;
const URL_RE = /https?:\/\/[^\s)>\]"'`<]+/gi;

export function hostOf(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}

export function extractUrls(text: string): string[] {
  return Array.from(text.matchAll(URL_RE), (m) => m[0].replace(/[.,;:]+$/, ''));
}

export function hostsOfText(text: string): string[] {
  return extractUrls(text).flatMap((u) => hostOf(u) ?? []);
}

export interface AllowlistSources {
  /** src/data/tools.json 객체 */
  tools: Record<string, { url?: string }>;
  /** src/data/ai-pricing.json 에서 뽑은 sourceUrl 목록 */
  pricingUrls: string[];
  /** 모든 레시피 원문(이미 쓰인 문서 호스트) */
  recipeTexts: string[];
}

export function buildAllowlist(src: AllowlistSources): Set<string> {
  const hosts = new Set<string>();
  for (const t of Object.values(src.tools)) if (t.url) hosts.add(hostOf(t.url) ?? '');
  for (const u of src.pricingUrls) hosts.add(hostOf(u) ?? '');
  for (const text of src.recipeTexts) for (const h of hostsOfText(text)) hosts.add(h);
  hosts.delete('');
  return hosts;
}

/** ai-pricing.json 안에서 `sourceUrl` 값을 모두 모은다(구조에 상관없이 재귀). */
export function collectSourceUrls(node: unknown, out: string[] = []): string[] {
  if (Array.isArray(node)) node.forEach((n) => collectSourceUrls(n, out));
  else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      if (k === 'sourceUrl' && typeof v === 'string') out.push(v);
      else collectSourceUrls(v, out);
    }
  }
  return out;
}

export type GuardResult = { ok: true; text: string; edits: Edit[]; changed: number } | { ok: false; reasons: string[] };

function headingLines(body: string): string[] {
  return classifyLines(body)
    .filter((l) => !l.inFence && /^#{1,3}\s/.test(l.text))
    .map((l) => l.text.trim());
}

function isSubsequence(needle: string[], hay: string[]): boolean {
  let i = 0;
  for (const h of hay) if (i < needle.length && h === needle[i]) i++;
  return i === needle.length;
}

function countOccurrences(text: string, find: string): number {
  let n = 0;
  let i = text.indexOf(find);
  while (i !== -1) {
    n++;
    i = text.indexOf(find, i + find.length);
  }
  return n;
}

/** frontmatter 의 updatedAt 줄만 today 로 바꾼다. 다른 바이트는 건드리지 않는다. */
export function setUpdatedAt(source: string, today: string): string {
  const parts = splitFrontmatter(source);
  if (!parts) return source;
  const headLen = source.length - parts.body.length;
  const head = source.slice(0, headLen).replace(/^(updatedAt:[ \t]*).*?(\r?)$/m, `$1${today}$2`);
  return head + parts.body;
}

export function applyPatch(
  source: string,
  rawEdits: unknown,
  ctx: { allowedHosts: Set<string>; today: string },
): GuardResult {
  const reasons: string[] = [];
  if (!Array.isArray(rawEdits)) return { ok: false, reasons: ['edits 가 배열이 아닙니다'] };
  if (rawEdits.length > MAX_EDITS) return { ok: false, reasons: [`편집이 ${MAX_EDITS}개를 넘습니다 (${rawEdits.length}개)`] };

  const parts = splitFrontmatter(source);
  if (!parts) return { ok: false, reasons: ['프런트매터를 찾을 수 없습니다'] };
  const headLen = source.length - parts.body.length;
  const head = source.slice(0, headLen);
  const originalBody = parts.body;

  const edits: Edit[] = [];
  for (const [i, e] of rawEdits.entries()) {
    const n = i + 1;
    if (!e || typeof e !== 'object') {
      reasons.push(`편집 ${n}: 형식 오류`);
      continue;
    }
    const { find, replace, reason, evidenceUrl } = e as Record<string, unknown>;
    if (typeof find !== 'string' || typeof replace !== 'string' || find.length === 0) {
      reasons.push(`편집 ${n}: find/replace 는 비어 있지 않은 문자열이어야 합니다`);
      continue;
    }
    edits.push({ find, replace, reason: typeof reason === 'string' ? reason : undefined, evidenceUrl: typeof evidenceUrl === 'string' ? evidenceUrl : undefined });
  }
  if (reasons.length) return { ok: false, reasons };

  // 증거 URL 과 새 URL 의 호스트 확인
  for (const [i, e] of edits.entries()) {
    const n = i + 1;
    const evHost = e.evidenceUrl ? hostOf(e.evidenceUrl) : null;
    if (!evHost) reasons.push(`편집 ${n}: evidenceUrl 이 없거나 올바른 URL 이 아닙니다`);
    else if (!ctx.allowedHosts.has(evHost)) reasons.push(`편집 ${n}: evidenceUrl 호스트가 허용 목록에 없습니다 (${evHost})`);
    for (const h of hostsOfText(e.replace)) {
      if (!ctx.allowedHosts.has(h)) reasons.push(`편집 ${n}: 허용되지 않은 URL 호스트를 추가합니다 (${h})`);
    }
    if (/<\s*(script|iframe|object|embed)\b|javascript:|<a\s/i.test(e.replace)) reasons.push(`편집 ${n}: HTML/스크립트성 내용을 추가합니다`);
  }

  // 새로 들어오는 광고성 단어
  for (const [i, e] of edits.entries()) {
    const m = BANNED_NEW_WORDS.exec(e.replace);
    if (m && !source.toLowerCase().includes(m[0].toLowerCase())) reasons.push(`편집 ${i + 1}: 원문에 없던 단어 '${m[0]}' 를 추가합니다`);
  }

  // 순서대로 적용(본문에만)
  let body = originalBody;
  let changed = 0;
  for (const [i, e] of edits.entries()) {
    const n = i + 1;
    const count = countOccurrences(body, e.find);
    if (count !== 1) {
      const inHead = head.includes(e.find);
      reasons.push(inHead && count === 0 ? `편집 ${n}: 프런트매터를 건드리는 편집입니다` : `편집 ${n}: find 가 본문에 정확히 1번 나오지 않습니다 (${count}번)`);
      continue;
    }
    body = body.replace(e.find, () => e.replace);
    changed += Math.max(e.find.length, e.replace.length);
  }
  if (reasons.length) return { ok: false, reasons };

  if (originalBody.length > 0 && changed > originalBody.length * MAX_CHANGE_RATIO) {
    reasons.push(`변경량이 본문의 ${Math.round(MAX_CHANGE_RATIO * 100)}% 를 넘습니다 (${changed}자 / 본문 ${originalBody.length}자)`);
  }
  if (!isSubsequence(headingLines(originalBody), headingLines(body))) reasons.push('제목(#, ##, ###)이 삭제되거나 바뀌었습니다');

  const result = setUpdatedAt(head, ctx.today) + body;
  const hits = scanContentSafety(result);
  if (hits.length) reasons.push(`콘텐츠 안전 검사 실패: ${hits.map((h) => `${h.rule}(${h.hits.slice(0, 3).join(', ')})`).join('; ')}`);

  if (reasons.length) return { ok: false, reasons };
  return { ok: true, text: result, edits, changed };
}
