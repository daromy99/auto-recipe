import type { APIRoute } from 'astro';
import { loadRecipes, loadGuidesEn } from '../lib/recipes';
import { buildLlmsTxt } from '../lib/llms';
import { recipePath } from '../lib/routes';
import { FREE_TOOLS } from '../data/free-tools';
import { LEVEL_LABELS, TOOL_LABELS } from '../lib/taxonomy';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from '../lib/site';

/** 검수 완료(verified) 가이드·레시피만 담은 llms.txt. 주소는 PUBLIC_SITE_URL 기준. */
export const GET: APIRoute = async () => {
  const verified = (await loadRecipes()).filter((r) => r.data.reviewStatus === 'verified');
  const toItem = (r: (typeof verified)[number]) => ({
    title: r.data.title,
    description: r.data.description,
    path: recipePath(r.id, r.data.track),
    level: LEVEL_LABELS[r.data.level],
    tools: r.data.tools.map((t) => TOOL_LABELS[t]),
  });
  const guidesEn = (await loadGuidesEn()).filter((r) => r.data.reviewStatus === 'verified');
  const body = buildLlmsTxt({
    siteName: SITE_NAME,
    tagline: SITE_TAGLINE,
    description: SITE_DESCRIPTION,
    siteUrl: SITE_URL,
    start: [
      { name: 'AI로 내 화면 꾸미기', desc: '바탕화면·오늘 위젯·시작 페이지 완성 파일과, 내 AI(Claude·ChatGPT·Gemini)에 붙여넣는 적용 프롬프트', href: '/decorate' },
      { name: 'AI 말투·지침·스킬 세트', desc: '친절한 길잡이·간결한 요약가·꼼꼼한 검수자 세 가지를 비교하고 ZIP 또는 지시문으로 적용', href: '/starter' },
    ],
    guides: verified.filter((r) => r.data.track === 'beginner').map(toItem),
    recipes: verified.filter((r) => r.data.track === 'dev').map(toItem),
    tools: FREE_TOOLS,
    english: [
      { name: 'Home (English)', desc: 'Easy AI guides for beginners', href: '/en' },
      { name: 'Decorate your screen with AI', desc: 'Wallpapers, a Today widget and a start page, plus apply prompts for Claude, ChatGPT and Gemini', href: '/en/decorate' },
      { name: 'AI tone, instruction and skill packs', desc: 'Compare three packs and apply them with a ZIP or a copied prompt', href: '/en/starter' },
      ...guidesEn.map((r) => ({ name: r.data.title, desc: r.data.description, href: recipePath(r.id, r.data.track, 'en') })),
    ],
  });
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
