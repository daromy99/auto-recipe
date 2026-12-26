// /rss.xml 본문 생성기. astro:content 에 의존하지 않는 순수 함수만 둔다(vitest 대상).
import { recipePath } from './routes';
import { SITE_DESCRIPTION, SITE_NAME } from './site';
import { TOPIC_LABELS, type Topic } from './taxonomy';

/** 한 피드에 넣는 최대 항목 수. */
export const RSS_ITEM_LIMIT = 50;
/** 항목 설명(description) 최대 글자 수. */
const DESCRIPTION_MAX = 300;

export interface RssRecipe {
  id: string;
  data: {
    title: string;
    description: string;
    updatedAt: string;
    reviewStatus: 'draft' | 'verified';
    /** 생략하면 개발자용(/dev) — 스키마 기본값과 같다. */
    track?: 'beginner' | 'dev';
    topics: readonly Topic[];
  };
}

export interface RssInput {
  siteUrl: string;
  recipes: readonly RssRecipe[];
  limit?: number;
}

/** XML 에서 의미가 있는 문자만 바꾸고, XML 1.0 에 넣을 수 없는 제어문자는 지운다. */
export function escapeXml(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** 'YYYY-MM-DD'(KST 날짜) → RFC 822 pubDate. 그날 00:00 UTC(= 09:00 KST)로 고정한다. */
export function rssPubDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toUTCString();
}

function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function shorten(text: string, max = DESCRIPTION_MAX): string {
  const flat = oneLine(text);
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

interface FeedItem {
  title: string;
  link: string;
  description: string;
  date: string;
  category?: string;
}

function byNewest(a: FeedItem, b: FeedItem): number {
  if (a.date !== b.date) return b.date.localeCompare(a.date);
  return a.title.localeCompare(b.title, 'ko') || a.link.localeCompare(b.link);
}

export function buildRssXml(input: RssInput): string {
  const base = input.siteUrl.replace(/\/+$/, '');
  const limit = input.limit ?? RSS_ITEM_LIMIT;

  // 검수 완료(verified) 레시피만 공개한다 — 초안 페이지는 noindex 라 피드에도 넣지 않는다.
  const items: FeedItem[] = input.recipes
    .filter((r) => r.data.reviewStatus === 'verified')
    .map((r) => ({
      title: oneLine(r.data.title),
      link: `${base}${recipePath(r.id, r.data.track ?? 'dev')}`,
      description: shorten(r.data.description),
      date: r.data.updatedAt,
      ...(r.data.topics[0] ? { category: TOPIC_LABELS[r.data.topics[0]] } : {}),
    }))
    .sort(byNewest)
    .slice(0, limit);

  const newest = items[0]?.date ?? new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
  const itemXml = items.map((it) =>
    [
      '    <item>',
      `      <title>${escapeXml(it.title)}</title>`,
      `      <link>${escapeXml(it.link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(it.link)}</guid>`,
      `      <pubDate>${rssPubDate(it.date)}</pubDate>`,
      ...(it.category ? [`      <category>${escapeXml(it.category)}</category>`] : []),
      `      <description>${escapeXml(it.description)}</description>`,
      '    </item>',
    ].join('\n'),
  );

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(SITE_NAME)}</title>`,
    `    <link>${escapeXml(`${base}/`)}</link>`,
    `    <description>${escapeXml(SITE_DESCRIPTION)}</description>`,
    '    <language>ko</language>',
    `    <lastBuildDate>${rssPubDate(newest)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(`${base}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    ...itemXml,
    '  </channel>',
    '</rss>',
    '',
  ];
  return lines.join('\n');
}
