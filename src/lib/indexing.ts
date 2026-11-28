// 사이트맵 포함 여부 판정. astro.config.mjs 의 sitemap filter 와 테스트가 함께 사용한다.

/** 항상 사이트맵에서 제외하는 경로. */
export const ALWAYS_EXCLUDED = ['/404'] as const;

/** URL 또는 경로 → 끝 슬래시·.html 을 제거한 pathname. */
export function normalizePath(pageOrPath: string): string {
  let pathname: string;
  try {
    pathname = new URL(pageOrPath).pathname;
  } catch {
    pathname = pageOrPath;
  }
  const p = pathname.replace(/\.html$/, '').replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

/**
 * 사이트맵에 넣을지 결정한다.
 * - production 이 아니면 전부 제외
 * - /404 와 extraExcluded(예: Step 2 의 draft 레시피 경로)는 제외
 */
export function shouldIncludeInSitemap(
  page: string,
  opts: { isProduction: boolean; extraExcluded?: Iterable<string> },
): boolean {
  if (!opts.isProduction) return false;
  const path = normalizePath(page);
  if ((ALWAYS_EXCLUDED as readonly string[]).includes(path)) return false;
  if (opts.extraExcluded) {
    for (const ex of opts.extraExcluded) if (normalizePath(ex) === path) return false;
  }
  return true;
}

/**
 * 레시피 마크다운 원문(frontmatter 포함)에서 reviewStatus 가 verified 인지 판정한다.
 * zod 검증 전 astro.config.mjs 에서 쓰는 가벼운 정규식 판정이다.
 * frontmatter 블록 안의 `reviewStatus: verified` / `"verified"` / `'verified'` 만 인정한다.
 */
export function isRecipeIndexable(rawMarkdown: string): boolean {
  const fm = /^﻿?---\r?\n([\s\S]*?)\r?\n---/.exec(rawMarkdown);
  if (!fm) return false;
  return /^reviewStatus:[ \t]*(?:"verified"|'verified'|verified)[ \t]*(?:#.*)?$/m.test(fm[1]);
}
