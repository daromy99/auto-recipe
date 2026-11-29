import type { APIRoute } from 'astro';
import { loadRecipes } from '../lib/recipes';
import { buildLlmsTxt } from '../lib/llms';
import { FREE_TOOLS } from '../data/free-tools';
import { LEVEL_LABELS, TOOL_LABELS } from '../lib/taxonomy';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from '../lib/site';

/** 검수 완료(verified) 레시피만 담은 llms.txt. 주소는 PUBLIC_SITE_URL 기준. */
export const GET: APIRoute = async () => {
  const recipes = (await loadRecipes()).filter((r) => r.data.reviewStatus === 'verified');
  const body = buildLlmsTxt({
    siteName: SITE_NAME,
    tagline: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    siteUrl: SITE_URL,
    recipes: recipes.map((r) => ({
      title: r.data.title,
      description: r.data.description,
      path: `/recipes/${r.id}`,
      level: LEVEL_LABELS[r.data.level],
      tools: r.data.tools.map((t) => TOOL_LABELS[t]),
    })),
    tools: FREE_TOOLS,
  });
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
