import { describe, expect, it } from 'vitest';
import { AI_CRAWLERS, buildRobotsTxt, normalizePaths, presetBots, validateSitemapUrl } from '../src/lib/robots';

describe('presets', () => {
  it('모두 허용: 차단 없음', () => {
    expect(Object.values(presetBots('allow-all')).every((v) => v === 'allow')).toBe(true);
    expect(buildRobotsTxt({ allowSearchEngines: true, bots: presetBots('allow-all'), disallowPaths: [] })).toBe('User-agent: *\nAllow: /\n');
  });

  it('학습용 AI만 차단: training 카테고리만 block', () => {
    const bots = presetBots('block-training');
    for (const c of AI_CRAWLERS) expect(bots[c.id]).toBe(c.category === 'training' ? 'block' : 'allow');
    const txt = buildRobotsTxt({ allowSearchEngines: true, bots, disallowPaths: [] });
    expect(txt).toContain('User-agent: GPTBot\nDisallow: /');
    expect(txt).not.toContain('User-agent: OAI-SearchBot');
  });

  it('AI 전부 차단: 모든 봇 block', () => {
    const bots = presetBots('block-all-ai');
    expect(Object.values(bots).every((v) => v === 'block')).toBe(true);
    const txt = buildRobotsTxt({ allowSearchEngines: true, bots, disallowPaths: [] });
    for (const c of AI_CRAWLERS) expect(txt).toContain(`User-agent: ${c.userAgent}\nDisallow: /`);
  });

  it('blockAllAi 옵션은 bots 설정보다 우선한다', () => {
    const txt = buildRobotsTxt({ allowSearchEngines: true, blockAllAi: true, bots: {}, disallowPaths: [] });
    for (const c of AI_CRAWLERS) expect(txt).toContain(`User-agent: ${c.userAgent}`);
  });
});

describe('buildRobotsTxt 순서와 형식', () => {
  it('* 블록 → 차단 봇(목록 순서) → Sitemap 순이고 결과가 항상 같다', () => {
    const opts = {
      allowSearchEngines: true,
      bots: { ccbot: 'block', gptbot: 'block' } as const,
      disallowPaths: ['/admin/', 'private'],
      sitemapUrl: 'https://example.com/sitemap-index.xml',
    };
    const a = buildRobotsTxt(opts);
    expect(a).toBe(
      'User-agent: *\nDisallow: /admin/\nDisallow: /private\n\nUser-agent: GPTBot\nDisallow: /\n\nUser-agent: CCBot\nDisallow: /\n\nSitemap: https://example.com/sitemap-index.xml\n',
    );
    expect(buildRobotsTxt({ ...opts, bots: { gptbot: 'block', ccbot: 'block' } })).toBe(a);
  });

  it('검색엔진 차단이면 * 블록이 Disallow: /', () => {
    expect(buildRobotsTxt({ allowSearchEngines: false, bots: {}, disallowPaths: ['/x'] })).toBe('User-agent: *\nDisallow: /\n');
  });

  it('경로 정리: 빈 줄·중복 제거, 슬래시 보정', () => {
    expect(normalizePaths([' /a ', '', 'a', '/a', 'b c', '/#x'])).toEqual(['/a']);
  });
});

describe('sitemap 검증', () => {
  it('절대 http(s) URL 만 허용, 빈 값은 허용', () => {
    expect(validateSitemapUrl('')).toBeNull();
    expect(validateSitemapUrl(undefined)).toBeNull();
    expect(validateSitemapUrl('https://example.com/sitemap-index.xml')).toBeNull();
    expect(validateSitemapUrl('http://example.com/s.xml')).toBeNull();
    expect(validateSitemapUrl('/sitemap.xml')).not.toBeNull();
    expect(validateSitemapUrl('ftp://example.com/s.xml')).not.toBeNull();
    expect(validateSitemapUrl('example.com/s.xml')).not.toBeNull();
    expect(validateSitemapUrl('https://example.com/a b.xml')).not.toBeNull();
  });

  it('잘못된 사이트맵이면 buildRobotsTxt 가 Error 를 던진다', () => {
    expect(() => buildRobotsTxt({ allowSearchEngines: true, bots: {}, disallowPaths: [], sitemapUrl: 'nope' })).toThrow();
  });
});

describe('ai-crawlers.json', () => {
  it('모든 항목이 https sourceUrl, YYYY-MM-DD verifiedAt 를 갖는다', () => {
    expect(AI_CRAWLERS.length).toBeGreaterThan(0);
    for (const c of AI_CRAWLERS) {
      expect(c.sourceUrl, c.id).toMatch(/^https:\/\//);
      expect(c.verifiedAt, c.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(['training', 'search', 'user'], c.id).toContain(c.category);
      expect(c.userAgent.length, c.id).toBeGreaterThan(0);
      expect(c.purpose.length, c.id).toBeGreaterThan(0);
    }
  });

  it('id 와 userAgent 는 중복이 없다', () => {
    expect(new Set(AI_CRAWLERS.map((c) => c.id)).size).toBe(AI_CRAWLERS.length);
    expect(new Set(AI_CRAWLERS.map((c) => c.userAgent.toLowerCase())).size).toBe(AI_CRAWLERS.length);
  });
});
