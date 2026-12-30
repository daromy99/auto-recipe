import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { DISPLAY_TITLES } from '../src/data/display-titles';
import { DISPLAY_TITLE_MAX, displayTitle, stripAiLineup, supportsAllAi } from '../src/lib/display-title';
import { parseFrontmatter } from '../src/lib/frontmatter';
import type { Tool } from '../src/lib/taxonomy';

const docs = (dir: string) =>
  readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const fm = parseFrontmatter(readFileSync(`${dir}/${f}`, 'utf8'));
      return { slug: f.replace(/\.md$/, ''), title: String(fm.title), tools: fm.tools as Tool[] };
    });
const ko = docs('src/content/recipes');
const en = docs('src/content/recipes-en');

describe('화면 표시용 제목', () => {
  it('끝의 AI 앱 나열 괄호만 뗀다', () => {
    expect(stripAiLineup('주간 계획표 (Claude 앱·ChatGPT·Gemini·모두의 AI)')).toBe('주간 계획표');
    expect(stripAiLineup('Weekly planner (Claude app, ChatGPT, Gemini, Modu AI)')).toBe('Weekly planner');
    for (const s of ['RSS 요약 (Python + Gemini)', '기업공개(IPO) 확인표', 'Sync notes (Android + PC)', '중복 제거 (TypeScript)']) {
      expect(stripAiLineup(s)).toBe(s);
    }
  });

  it('목록에 없는 새 글은 자동으로 줄인다', () => {
    const tail = '(Claude 앱·ChatGPT·Gemini·모두의 AI)';
    expect(displayTitle('new-post', `새 비교 체크표｜조건을 공식 안내로 나란히 놓고 한 번에 보기 ${tail}`)).toBe('새 비교 체크표');
    expect(displayTitle('new-post', `짧은 표｜바로 쓰기 ${tail}`)).toBe('짧은 표｜바로 쓰기');
  });

  it('짧은 제목 목록은 실제 글만 가리키고 28자 이하다', () => {
    const slugs = new Set(ko.map((d) => d.slug));
    for (const [slug, title] of Object.entries(DISPLAY_TITLES)) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(title.length, title).toBeLessThanOrEqual(DISPLAY_TITLE_MAX);
    }
  });

  it('AI 앱 나열을 뗀 글에는 모두 모든 AI 지원 표시가 붙고, 표시 제목은 겹치지 않는다', () => {
    for (const [lang, list] of [['ko', ko], ['en', en]] as const) {
      const shown = list.map((d) => displayTitle(d.slug, d.title, lang));
      expect(new Set(shown).size).toBe(shown.length);
      for (const [i, d] of list.entries()) {
        expect(shown[i], d.slug).not.toMatch(/ChatGPT[·,]|｜/);
        if (stripAiLineup(d.title) !== d.title) expect(supportsAllAi(d.tools), d.slug).toBe(true);
      }
    }
  });

  it('검색용 제목(<title>·JSON-LD·RSS)과 복사 지시문은 원문 제목을 쓴다', () => {
    const view = readFileSync('src/views/RecipeView.astro', 'utf8');
    expect(view).toMatch(/<BaseLayout\s+title=\{r\.title\}/);
    expect(view).toContain('techArticleLd({ title: r.title,');
    expect(view).toContain('{ name: r.title, path }');
    expect(view).toContain('short={r.track === \'beginner\' ? { title: r.title,');
    expect(readFileSync('src/views/TopicHubView.astro', 'utf8')).toContain('name: r.data.title');
    expect(readFileSync('src/lib/rss.ts', 'utf8')).not.toContain('displayTitle');
  });
});
