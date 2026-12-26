import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildRssXml, escapeXml, rssPubDate, RSS_ITEM_LIMIT, type RssRecipe } from '../src/lib/rss';

const SITE = 'https://example.test';

function recipe(id: string, over: Partial<RssRecipe['data']> = {}): RssRecipe {
  return {
    id,
    data: {
      title: `레시피 ${id}`,
      description: `레시피 설명 ${id}`,
      updatedAt: '2026-12-20',
      reviewStatus: 'verified',
      track: 'dev',
      topics: ['ai'],
      ...over,
    },
  };
}

interface ParsedItem {
  title: string;
  link: string;
  guid: string;
  pubDate: string;
  category: string | null;
  description: string;
}

function itemsOf(xml: string): ParsedItem[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
    const body = m[1]!;
    const pick = (tag: string) => new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`).exec(body)?.[1] ?? '';
    return {
      title: pick('title'),
      link: pick('link'),
      guid: pick('guid'),
      pubDate: pick('pubDate'),
      category: body.includes('<category>') ? pick('category') : null,
      description: pick('description'),
    };
  });
}

describe('/rss.xml — RSS 2.0 문서', () => {
  it('채널 정보와 항목을 표준 RSS 2.0 골격으로 만든다', () => {
    const xml = buildRssXml({
      siteUrl: `${SITE}/`,
      recipes: [
        recipe('budget-table', { title: '가계부 표 만들기', updatedAt: '2026-12-15', track: 'beginner', topics: ['money'] }),
        recipe('cron-tool', { title: 'cron 도구 만들기', updatedAt: '2026-12-21', topics: ['ai'] }),
      ],
    });

    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">');
    expect(xml).toContain('<title>오토레시피</title>');
    expect(xml).toContain(`<link>${SITE}/</link>`);
    expect(xml).toContain('<language>ko</language>');
    expect(xml).toContain(`<atom:link href="${SITE}/rss.xml" rel="self" type="application/rss+xml" />`);
    expect(xml.trimEnd().endsWith('</rss>')).toBe(true);

    const items = itemsOf(xml);
    expect(items.map((i) => i.title)).toEqual(['cron 도구 만들기', '가계부 표 만들기']);
    // 개발자용은 /dev, 입문 가이드는 /guides 경로
    expect(items[0]!.link).toBe(`${SITE}/dev/cron-tool`);
    expect(items[1]!.link).toBe(`${SITE}/guides/budget-table`);
    expect(items[0]!.guid).toBe(`${SITE}/dev/cron-tool`);
    expect(items[0]!.category).toBe('AI 다루기');
    expect(items[1]!.category).toBe('돈·가계');
    expect(items[0]!.description).toBe('레시피 설명 cron-tool');
    expect(xml).toContain(`<lastBuildDate>${rssPubDate('2026-12-21')}</lastBuildDate>`);
  });

  it('pubDate 는 RFC 822 형식 GMT 로, 날짜는 KST 그날 00:00 UTC 로 고정한다', () => {
    expect(rssPubDate('2026-12-20')).toBe('Sun, 20 Dec 2026 00:00:00 GMT');
    const xml = buildRssXml({ siteUrl: SITE, recipes: [recipe('a', { updatedAt: '2026-12-10' })] });
    expect(itemsOf(xml)[0]!.pubDate).toBe('Thu, 10 Dec 2026 00:00:00 GMT');
  });

  it('트랙을 생략한 레시피는 개발자용(/dev)으로 연결한다', () => {
    const r = recipe('no-track');
    delete r.data.track;
    const xml = buildRssXml({ siteUrl: SITE, recipes: [r] });
    expect(itemsOf(xml)[0]!.link).toBe(`${SITE}/dev/no-track`);
  });

  it('항목이 없어도 유효한 채널을 만든다', () => {
    const xml = buildRssXml({ siteUrl: SITE, recipes: [] });
    expect(itemsOf(xml)).toHaveLength(0);
    expect(xml).toContain('<channel>');
    expect(xml).toMatch(/<lastBuildDate>[^<]+<\/lastBuildDate>/);
  });
});

describe('/rss.xml — 공개 항목 선별', () => {
  it('초안(draft) 레시피는 넣지 않는다', () => {
    const xml = buildRssXml({
      siteUrl: SITE,
      recipes: [recipe('ok'), recipe('draft', { reviewStatus: 'draft', title: '초안 레시피' })],
    });
    const titles = itemsOf(xml).map((i) => i.title);
    expect(titles).toEqual(['레시피 ok']);
    expect(xml).not.toContain('초안 레시피');
  });

  it('최신 수정일(updatedAt) 내림차순으로 정렬하고, 같으면 제목 순으로 둔다', () => {
    const xml = buildRssXml({
      siteUrl: SITE,
      recipes: [
        recipe('a', { updatedAt: '2026-12-01', title: '가' }),
        recipe('b', { updatedAt: '2026-12-20', title: '다' }),
        recipe('c', { updatedAt: '2026-12-20', title: '나' }),
        recipe('d', { updatedAt: '2026-12-10', title: '라' }),
      ],
    });
    expect(itemsOf(xml).map((i) => i.title)).toEqual(['나', '다', '라', '가']);
  });

  it(`총 ${RSS_ITEM_LIMIT}건을 넘지 않고 최신 항목만 남긴다`, () => {
    const recipes = Array.from({ length: 60 }, (_, i) => {
      const date = new Date(Date.UTC(2026, 11, 26) - i * 86400000).toISOString().slice(0, 10);
      return recipe(`r-${i}`, { updatedAt: date, title: `레시피 ${i}` });
    });
    const items = itemsOf(buildRssXml({ siteUrl: SITE, recipes }));
    expect(items).toHaveLength(RSS_ITEM_LIMIT);
    expect(items[0]!.title).toBe('레시피 0');
    expect(items.some((i) => i.title === `레시피 ${RSS_ITEM_LIMIT - 1}`)).toBe(true);
    expect(items.some((i) => i.title === `레시피 ${RSS_ITEM_LIMIT}`)).toBe(false);
    const times = items.map((i) => Date.parse(i.pubDate));
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it('limit 로 항목 수를 줄일 수 있다', () => {
    const xml = buildRssXml({
      siteUrl: SITE,
      limit: 2,
      recipes: [recipe('a', { updatedAt: '2026-12-01' }), recipe('b', { updatedAt: '2026-12-03' }), recipe('c', { updatedAt: '2026-12-02' })],
    });
    expect(itemsOf(xml).map((i) => i.link)).toEqual([`${SITE}/dev/b`, `${SITE}/dev/c`]);
  });

  it('설명은 공백을 정리하고 300자에서 자른다', () => {
    const xml = buildRssXml({ siteUrl: SITE, recipes: [recipe('long', { description: `${'가 '.repeat(200)}끝` })] });
    const desc = itemsOf(xml)[0]!.description;
    expect(desc.length).toBeLessThanOrEqual(300);
    expect(desc.endsWith('…')).toBe(true);
  });
});

describe('/rss.xml — XML 이스케이프', () => {
  it('& < > " \' 를 엔티티로 바꾸고 제어문자는 지운다', () => {
    expect(escapeXml(`A & B <tag> "q" 'x'`)).toBe('A &amp; B &lt;tag&gt; &quot;q&quot; &apos;x&apos;');
    expect(escapeXml('a\u0007b\u0000c')).toBe('abc');
    expect(escapeXml('줄\n바꿈\t탭')).toBe('줄\n바꿈\t탭');
  });

  it('제목·설명에 특수문자가 있어도 엔티티 밖의 & 가 없다', () => {
    const xml = buildRssXml({
      siteUrl: SITE,
      recipes: [recipe('a&b', { title: `A & B <script> "따옴표" '홑'`, description: 'x < y & z > w\u0007' })],
    });
    expect(xml).not.toMatch(/&(?!(amp|lt|gt|quot|apos);)/);
    expect(xml).toContain('A &amp; B &lt;script&gt; &quot;따옴표&quot; &apos;홑&apos;');
    expect(xml).toContain(`<link>${SITE}/dev/a&amp;b</link>`);
    expect(xml).not.toContain('\u0007');
  });
});

describe('/rss.xml — 연결(링크 태그·헤더)', () => {
  it('<head> 에 RSS alternate 링크가 있다', () => {
    const layout = readFileSync('src/layouts/BaseLayout.astro', 'utf8');
    expect(layout).toContain('<link rel="alternate" type="application/rss+xml"');
    expect(layout).toContain("absoluteUrl('/rss.xml')");
  });

  it('public/_headers 가 /rss.xml 을 application/rss+xml 로 내보낸다', () => {
    const headers = new Map<string, string[]>();
    let pattern: string | null = null;
    for (const raw of readFileSync('public/_headers', 'utf8').split('\n')) {
      if (!raw.trim() || raw.trimStart().startsWith('#')) continue;
      if (/^\s/.test(raw)) {
        if (pattern) headers.get(pattern)?.push(raw.trim());
      } else {
        pattern = raw.trim();
        headers.set(pattern, []);
      }
    }
    expect(headers.get('/rss.xml')).toContain('Content-Type: application/rss+xml; charset=utf-8');
  });
});
