import { describe, expect, it } from 'vitest';
import {
  EMPTY_FILTER,
  countByChip,
  countByTopic,
  filterRecipes,
  isEmptyFilter,
  normalizeText,
  parseQuery,
  serializeQuery,
  toggleChip,
  topicsWithRecipes,
  type FilterState,
  type RecipeFilterItem,
} from '../src/lib/filter';
import { TOPICS } from '../src/lib/taxonomy';

const R: RecipeFilterItem[] = [
  { title: 'Gemini 일일 요약', description: 'GitHub Actions 로 매일 요약', tools: ['gemini', 'github-actions'], level: 'pipeline', goals: ['collect-summarize'], topics: ['news'] },
  { title: 'Astro 배포', description: 'Cloudflare 정적 배포', tools: ['cloudflare'], level: 'setup', goals: ['website', 'zero-cost'], topics: ['ai'] },
  { title: 'Claude Code 플랜 모드', description: '작은 MVP 만들기', tools: ['claude-code'], level: 'copy10', goals: ['website'], topics: ['ai', 'work'] },
];
const f = (patch: Partial<FilterState>): FilterState => ({ ...EMPTY_FILTER, ...patch });

describe('filterRecipes', () => {
  it('빈 필터는 전부 통과', () => expect(filterRecipes(R, EMPTY_FILTER)).toHaveLength(3));
  it('그룹 내 OR', () => {
    expect(filterRecipes(R, f({ tools: ['gemini', 'cloudflare'] }))).toHaveLength(2);
  });
  it('그룹 간 AND', () => {
    const out = filterRecipes(R, f({ tools: ['cloudflare', 'claude-code'], goals: ['zero-cost'] }));
    expect(out.map((r) => r.title)).toEqual(['Astro 배포']);
  });
  it('level 다중 선택 OR', () => {
    expect(filterRecipes(R, f({ levels: ['copy10', 'setup'] }))).toHaveLength(2);
  });
  it('텍스트 검색은 제목·설명, 공백/대소문자 무시, 토큰 AND', () => {
    expect(filterRecipes(R, f({ q: 'github actions' }))).toHaveLength(1);
    expect(filterRecipes(R, f({ q: '정적 배포' })).map((r) => r.title)).toEqual(['Astro 배포']);
    expect(filterRecipes(R, f({ q: 'ASTRO cloudflare' }))).toHaveLength(1);
    expect(filterRecipes(R, f({ q: '없는단어' }))).toHaveLength(0);
  });
  it('topics 매칭: 그룹 내 OR, 다른 그룹과 AND', () => {
    expect(filterRecipes(R, f({ topics: ['news'] })).map((r) => r.title)).toEqual(['Gemini 일일 요약']);
    expect(filterRecipes(R, f({ topics: ['news', 'work'] }))).toHaveLength(2);
    expect(filterRecipes(R, f({ topics: ['ai'], levels: ['setup'] })).map((r) => r.title)).toEqual(['Astro 배포']);
    expect(filterRecipes(R, f({ topics: ['money'] }))).toHaveLength(0);
  });
  it('필터+검색 조합', () => {
    expect(filterRecipes(R, f({ goals: ['website'], q: 'mvp' }))).toHaveLength(1);
  });
});

describe('toggleChip / isEmptyFilter / normalizeText', () => {
  it('토글', () => {
    const a = toggleChip(EMPTY_FILTER, 'tools', 'gemini');
    expect(a.tools).toEqual(['gemini']);
    expect(toggleChip(a, 'tools', 'gemini').tools).toEqual([]);
    expect(isEmptyFilter(a)).toBe(false);
    expect(isEmptyFilter(EMPTY_FILTER)).toBe(true);
  });
  it('정규화', () => expect(normalizeText(' Git-Hub  액션! ')).toBe('github액션'));
});

describe('countByChip', () => {
  it('칩별 개수와 0건 칩', () => {
    const c = countByChip(R);
    expect(c.tools.gemini).toBe(1);
    expect(c.tools.obsidian).toBe(0);
    expect(c.levels.setup).toBe(1);
    expect(c.goals.website).toBe(2);
    expect(c.goals['docs-notes']).toBe(0);
    expect(c.topics.ai).toBe(2);
    expect(c.topics.money).toBe(0);
  });
  it('countByTopic: 0편 주제도 전 키가 있다', () => {
    const c = countByTopic(R);
    expect(Object.keys(c)).toEqual([...TOPICS]);
    expect(c.ai).toBe(2);
    expect(c.news).toBe(1);
    expect(c.work).toBe(1);
    expect(c.english).toBe(0);
    expect(c.invest).toBe(0);
  });
  it('topicsWithRecipes: 0편 주제는 빼고 TOPICS 순서를 지킨다', () => {
    expect(topicsWithRecipes(countByTopic(R))).toEqual(['work', 'news', 'ai']);
    expect(topicsWithRecipes(countByTopic([]))).toEqual([]);
  });
  it('빈 목록이면 전부 0', () => {
    expect(Object.values(countByChip([]).tools).every((n) => n === 0)).toBe(true);
  });
});

describe('parseQuery / serializeQuery', () => {
  it('왕복', () => {
    const s = f({ topics: ['money', 'ai'], tools: ['gemini', 'cloudflare'], levels: ['setup'], goals: ['website'], q: '배포 자동화' });
    const qs = serializeQuery(s);
    expect(qs.startsWith('?')).toBe(true);
    expect(qs).toContain('topic=money%2Cai');
    expect(parseQuery(qs)).toEqual(s);
  });
  it('빈 상태는 빈 문자열', () => expect(serializeQuery(EMPTY_FILTER)).toBe(''));
  it('화이트리스트 밖 값·중복은 버린다', () => {
    expect(parseQuery('?topic=money,evil,money,ai').topics).toEqual(['money', 'ai']);
    const s = parseQuery('?tool=gemini,evil,gemini&level=nope&goal=website&q=x');
    expect(s.tools).toEqual(['gemini']);
    expect(s.levels).toEqual([]);
    expect(s.goals).toEqual(['website']);
  });
  it('q 는 100자로 제한', () => expect(parseQuery(`?q=${'a'.repeat(300)}`).q).toHaveLength(100));
});
