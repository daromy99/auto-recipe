import { describe, expect, it } from 'vitest';
import { absoluteUrl, SITE_URL } from '../src/lib/site';
import { assertProductionSiteUrl, isPlaceholderSiteUrl, isPlaceholderContactEmail, DEFAULT_SITE_URL } from '../src/lib/guards';
import { normalizePath, shouldIncludeInSitemap } from '../src/lib/indexing';

describe('absoluteUrl', () => {
  it('붙이는 경로에 슬래시가 있든 없든 SITE_URL 기준 절대 URL을 만든다', () => {
    expect(absoluteUrl('/about')).toBe(`${SITE_URL}/about`);
    expect(absoluteUrl('about')).toBe(`${SITE_URL}/about`);
    expect(absoluteUrl('/')).toBe(`${SITE_URL}/`);
  });

  it('SITE_URL 끝에는 슬래시가 없다', () => {
    expect(SITE_URL.endsWith('/')).toBe(false);
  });
});

describe('production URL guard', () => {
  it('production 이 아니면 URL 이 없어도 통과한다', () => {
    expect(() => assertProductionSiteUrl('development', undefined)).not.toThrow();
    expect(() => assertProductionSiteUrl('preview', DEFAULT_SITE_URL)).not.toThrow();
    expect(() => assertProductionSiteUrl(undefined, undefined)).not.toThrow();
  });

  it('production + URL 미설정이면 실패한다', () => {
    expect(() => assertProductionSiteUrl('production', undefined)).toThrow(/PUBLIC_SITE_URL/);
    expect(() => assertProductionSiteUrl('production', '')).toThrow();
  });

  it('production + 예시 기본값이면 실패한다', () => {
    expect(() => assertProductionSiteUrl('production', DEFAULT_SITE_URL)).toThrow();
    expect(() => assertProductionSiteUrl('production', 'https://foo.example.com')).toThrow();
  });

  it('production + 실제 도메인이면 통과한다', () => {
    expect(() => assertProductionSiteUrl('production', 'https://auto-recipe.test')).not.toThrow();
    expect(() => assertProductionSiteUrl('production', 'https://recipes.dev')).not.toThrow();
  });

  it('isPlaceholderSiteUrl 판정', () => {
    expect(isPlaceholderSiteUrl('not a url')).toBe(true);
    expect(isPlaceholderSiteUrl('https://auto-recipe.test')).toBe(false);
  });
});

describe('sitemap 포함 판정', () => {
  const prod = { isProduction: true };

  it('production 이 아니면 전부 제외한다', () => {
    expect(shouldIncludeInSitemap('https://x.test/about', { isProduction: false })).toBe(false);
  });

  it('/404 는 제외하고 일반 페이지는 포함한다', () => {
    expect(shouldIncludeInSitemap('https://x.test/404', prod)).toBe(false);
    expect(shouldIncludeInSitemap('https://x.test/404.html', prod)).toBe(false);
    expect(shouldIncludeInSitemap('https://x.test/tools', prod)).toBe(true);
    expect(shouldIncludeInSitemap('https://x.test/', prod)).toBe(true);
  });

  it('extraExcluded 경로(초안 레시피 등)는 제외한다', () => {
    const extraExcluded = ['/recipes/draft-one'];
    expect(shouldIncludeInSitemap('https://x.test/recipes/draft-one', { ...prod, extraExcluded })).toBe(false);
    expect(shouldIncludeInSitemap('https://x.test/recipes/draft-one/', { ...prod, extraExcluded })).toBe(false);
    expect(shouldIncludeInSitemap('https://x.test/recipes/ok', { ...prod, extraExcluded })).toBe(true);
  });

  it('normalizePath', () => {
    expect(normalizePath('https://x.test/a/b/')).toBe('/a/b');
    expect(normalizePath('https://x.test/')).toBe('/');
    expect(normalizePath('/a.html')).toBe('/a');
  });
});

describe('문의 이메일 플레이스홀더 판정', () => {
  it('미설정·example 도메인은 플레이스홀더', () => {
    expect(isPlaceholderContactEmail(undefined)).toBe(true);
    expect(isPlaceholderContactEmail('')).toBe(true);
    expect(isPlaceholderContactEmail('contact@example.com')).toBe(true);
  });
  it('실제 도메인은 플레이스홀더가 아니다', () => {
    expect(isPlaceholderContactEmail('hello@mail.test')).toBe(false);
  });
});
