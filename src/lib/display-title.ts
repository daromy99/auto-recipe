// 화면 표시용 제목. 검색용 원문(frontmatter title)은 그대로 두고 카드·홈·목록·상세 h1 에서만 쓴다.
// <title>·OG·JSON-LD·RSS·복사용 지시문에는 쓰지 않는다.
import { DISPLAY_TITLES } from '../data/display-titles';
import type { Lang } from '../i18n';
import type { Tool } from './taxonomy';

/** 이 길이를 넘는 '앞｜뒤' 제목은 앞부분만 보여 준다. */
export const DISPLAY_TITLE_MAX = 28;
const MIN_HEAD = 8;

const AI_APP = /^(claude( 앱| app)?|chatgpt|gemini|모두의 ai|modu ai)$/i;

/** 끝 괄호가 AI 앱 나열(3개 이상)일 때만 뗀다. (Python + Gemini)·(Gemini·Claude) 같은 도구 표기는 남긴다. */
export function stripAiLineup(title: string): string {
  const m = title.match(/^(.*\S)\s*[(（]([^()（）]*)[)）]\s*$/);
  if (!m) return title.trim();
  const names = m[2].split(/[·,]/).map((s) => s.trim());
  return names.length >= 3 && names.every((n) => AI_APP.test(n)) ? m[1] : title.trim();
}

export function displayTitle(slug: string, title: string, lang: Lang = 'ko'): string {
  if (lang === 'ko' && Object.hasOwn(DISPLAY_TITLES, slug)) return DISPLAY_TITLES[slug];
  const base = stripAiLineup(title);
  const head = base.split('｜')[0].trim();
  return base.length > DISPLAY_TITLE_MAX && head.length >= MIN_HEAD ? head : base;
}

const ALL_AI: Tool[] = ['claude-app', 'chatgpt', 'gemini-app', 'allai'];
/** 제목에서 뗀 앱 나열 대신 '모든 AI 지원' 표시를 붙일 글인가 */
export const supportsAllAi = (tools: readonly Tool[]) => ALL_AI.every((t) => tools.includes(t));
