// 사이트 언어(ko/en) 공통 도구. 한국어(ko)가 기본이라 접두사가 없고, 영어(en)는 /en 아래에 둔다.
export const LANGS = ['ko', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'ko';

export const HTML_LANG: Record<Lang, string> = { ko: 'ko', en: 'en' };
export const OG_LOCALE: Record<Lang, string> = { ko: 'ko_KR', en: 'en_US' };
export const LD_LANG: Record<Lang, string> = { ko: 'ko-KR', en: 'en-US' };

export function isLang(v: unknown): v is Lang {
  return typeof v === 'string' && (LANGS as readonly string[]).includes(v);
}

export function otherLang(lang: Lang): Lang {
  return lang === 'ko' ? 'en' : 'ko';
}

/** 경로에서 .html·끝 슬래시를 정리한다. */
function clean(path: string): string {
  const p = path.replace(/\.html$/, '').replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

/** '/en' 또는 '/en/...' 이면 en, 아니면 ko. */
export function langFromPath(path: string): Lang {
  const p = clean(path);
  return p === '/en' || p.startsWith('/en/') ? 'en' : 'ko';
}

/** 언어 접두사를 뗀 경로. '/en/guides/x' → '/guides/x', '/en' → '/'. */
export function stripLang(path: string): string {
  const p = clean(path);
  if (p === '/en') return '/';
  return p.startsWith('/en/') ? p.slice(3) : p;
}

/** 언어에 맞는 경로. localePath('en', '/guides/x') → '/en/guides/x', localePath('en', '/') → '/en'. */
export function localePath(lang: Lang, path: string): string {
  const base = stripLang(path);
  if (lang === 'ko') return base;
  return base === '/' ? '/en' : `/en${base}`;
}

/** { ko, en } 중 현재 언어 값을 고른다. */
export function pick<T>(lang: Lang, v: { ko: T; en: T }): T {
  return v[lang];
}
