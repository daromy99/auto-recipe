// AI 검수 결과 캐시 (설계 원칙 8: 원천 필드 해시). 본문/의미 있는 프런트매터가 같으면 Gemini 를 다시 부르지 않는다.
// 검수 규칙 버전(REVIEW_PROMPT_VERSION)과 모델도 키에 넣어, 프롬프트·파서를 고친 뒤에는 이전 판정을 쓰지 않는다.
import { createHash } from 'node:crypto';
import type { ReviewIssue } from './ai-review';

export interface CacheEntry {
  hash: string;
  aiPass: boolean;
  issues: ReviewIssue[];
  model: string;
  checkedAt: string;
  /** 판정을 매긴 검수 규칙 버전. 없는 항목은 규칙 버전 도입 전의 판정이라 쓰지 않는다. */
  reviewerVersion?: string;
  /** 통과했지만 참고할 사항(무시한 지적 등). */
  detail?: string;
}

export type VerifyCache = Record<string, CacheEntry>;

/** 이 캐시 항목을 지금 검수에 써도 되는지 판단하는 기준. */
export interface CacheSelector {
  /** REVIEW_PROMPT_VERSION */
  version: string;
  /** 지금 검수에 쓰는 모델 이름. 다르면 판정이 달라질 수 있어 다시 본다. */
  model?: string;
}

/**
 * 검수 결과와 무관한 필드. 승격(promote)이 이 필드들만 바꾸므로 해시에서 뺀다.
 * topics·series 는 본문 품질과 무관한 분류 필드라, 분류만 바꿔도 Gemini 재검수가 돌지 않게 뺀다.
 */
export const HASH_IGNORED_KEYS = ['reviewStatus', 'verifiedAt', 'updatedAt', 'topics', 'series'] as const;

function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (v && typeof v === 'object') {
    return Object.fromEntries(
      Object.entries(v as Record<string, unknown>)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, val]) => [k, sortKeys(val)]),
    );
  }
  return v;
}

export function contentHash(frontmatter: Record<string, unknown>, body: string): string {
  const fm = { ...frontmatter };
  for (const k of HASH_IGNORED_KEYS) delete fm[k];
  const normalizedBody = body.replace(/\r\n/g, '\n').trim();
  return createHash('sha256')
    .update(JSON.stringify(sortKeys(fm)))
    .update('\n---\n')
    .update(normalizedBody)
    .digest('hex');
}

/** 해시가 같고 규칙 버전·모델도 같은 항목만 돌려준다. */
export function lookupCache(cache: VerifyCache, slug: string, hash: string, selector: CacheSelector): CacheEntry | undefined {
  const e = cache[slug];
  if (!e || e.hash !== hash) return undefined;
  if (e.reviewerVersion !== selector.version) return undefined;
  if (selector.model && e.model !== selector.model) return undefined;
  return e;
}

export function parseCache(json: string): VerifyCache {
  const data = JSON.parse(json || '{}');
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('verify-cache.json 형식이 올바르지 않습니다');
  return data as VerifyCache;
}

export function serializeCache(cache: VerifyCache): string {
  const sorted = Object.fromEntries(Object.entries(cache).sort(([a], [b]) => (a < b ? -1 : 1)));
  return `${JSON.stringify(sorted, null, 2)}\n`;
}
