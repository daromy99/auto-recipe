import type { APIRoute } from 'astro';
import { loadRecipes } from '../lib/recipes';
import { buildRssXml } from '../lib/rss';
import { SITE_URL } from '../lib/site';

/** 표준 RSS 2.0 피드 (/rss.xml). 빌드 때 정적 파일로 생성된다. */
export const GET: APIRoute = async () => {
  const recipes = await loadRecipes(); // updatedAt 최신순 (검수 완료만 lib/rss.ts 가 거른다)
  const xml = buildRssXml({ siteUrl: SITE_URL, recipes });
  return new Response(xml, {
    headers: {
      'content-type': 'application/rss+xml; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};
