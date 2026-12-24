import { GOALS, LEVELS, TOOLS, TOPICS, type Topic } from './taxonomy';

/** 비용 필터 값: 완전 무료 / 무료 한도 안에서 0원 / 유료 필요 (src/lib/access.ts 의 costLevelFor 가 정한다). */
export const COSTS = ['free', 'free-tier', 'paid'] as const;
export type CostLevel = (typeof COSTS)[number];
export const COST_LABELS: Record<CostLevel, string> = {
  free: '완전 무료',
  'free-tier': '무료 한도 안에서 0원',
  paid: '유료 구독·API 필요',
};

/** 필터·검색에 필요한 최소 필드. */
export interface RecipeFilterItem {
  title: string;
  description: string;
  tools: readonly string[];
  level: string;
  goals: readonly string[];
  topics: readonly string[];
  /** 비용 필터를 쓰는 목록에서만 채운다. */
  cost?: string;
}

export interface FilterState {
  q: string;
  topics: string[];
  tools: string[];
  levels: string[];
  goals: string[];
  costs: string[];
}

export type FilterGroup = 'topics' | 'tools' | 'levels' | 'goals' | 'costs';

export const FILTER_GROUPS: readonly FilterGroup[] = ['topics', 'tools', 'levels', 'goals', 'costs'];
export const EMPTY_FILTER: FilterState = { q: '', topics: [], tools: [], levels: [], goals: [], costs: [] };

/** URL 쿼리 키 ↔ 그룹. */
export const QUERY_KEYS: Record<FilterGroup, string> = { topics: 'topic', tools: 'tool', levels: 'level', goals: 'goal', costs: 'cost' };

const ALLOWED: Record<FilterGroup, readonly string[]> = { topics: TOPICS, tools: TOOLS, levels: LEVELS, goals: GOALS, costs: COSTS };

/** 검색용 정규화: NFC, 소문자, 공백·기호 제거. */
export function normalizeText(s: string): string {
  return s.normalize('NFC').toLowerCase().replace(/[^0-9a-z가-힣]/g, '');
}

/** 레시피 한 건의 검색 대상 문자열(title + description, 정규화). */
export function searchHaystack(item: Pick<RecipeFilterItem, 'title' | 'description'>): string {
  return normalizeText(`${item.title} ${item.description}`);
}

function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/** 칩 토글. 그룹 내 OR 이므로 단순 추가/제거. */
export function toggleChip(state: FilterState, group: FilterGroup, value: string): FilterState {
  return { ...state, [group]: toggle(state[group], value) };
}

/** 켜져 있는 칩 수(검색어 제외). */
export function selectedCount(state: FilterState): number {
  return FILTER_GROUPS.reduce((n, g) => n + state[g].length, 0);
}

export function isEmptyFilter(state: FilterState): boolean {
  return !state.q.trim() && selectedCount(state) === 0;
}

export function matchesQuery(haystack: string, q: string): boolean {
  const tokens = q.split(/\s+/).map(normalizeText).filter(Boolean);
  return tokens.every((t) => haystack.includes(t));
}

/** 칩 조건만 본다. 그룹 내 OR, 그룹 간 AND. 브라우저 필터(카드 data-*)와 서버 쪽 함수가 같이 쓴다. */
export function matchesChips(item: Pick<RecipeFilterItem, 'tools' | 'level' | 'goals' | 'topics' | 'cost'>, state: FilterState): boolean {
  if (state.topics.length && !item.topics.some((t) => state.topics.includes(t))) return false;
  if (state.tools.length && !item.tools.some((t) => state.tools.includes(t))) return false;
  if (state.levels.length && !state.levels.includes(item.level)) return false;
  if (state.goals.length && !item.goals.some((g) => state.goals.includes(g))) return false;
  if (state.costs.length && !state.costs.includes(item.cost ?? '')) return false;
  return true;
}

export function matchesFilter(item: RecipeFilterItem, state: FilterState): boolean {
  return matchesChips(item, state) && matchesQuery(searchHaystack(item), state.q);
}

export function filterRecipes<T extends RecipeFilterItem>(items: T[], state: FilterState): T[] {
  return items.filter((it) => matchesFilter(it, state));
}

export interface ChipCounts {
  topics: Record<string, number>;
  tools: Record<string, number>;
  levels: Record<string, number>;
  goals: Record<string, number>;
  costs: Record<string, number>;
}

/** 칩별 레시피 수. 모든 허용 값을 0 으로 초기화하므로 0건 칩도 키가 존재한다. */
export function countByChip(recipes: ReadonlyArray<Pick<RecipeFilterItem, 'tools' | 'level' | 'goals' | 'topics' | 'cost'>>): ChipCounts {
  const counts: ChipCounts = {
    topics: Object.fromEntries(TOPICS.map((t) => [t, 0])),
    tools: Object.fromEntries(TOOLS.map((t) => [t, 0])),
    levels: Object.fromEntries(LEVELS.map((l) => [l, 0])),
    goals: Object.fromEntries(GOALS.map((g) => [g, 0])),
    costs: Object.fromEntries(COSTS.map((c) => [c, 0])),
  };
  for (const r of recipes) {
    for (const p of new Set(r.topics)) if (p in counts.topics) counts.topics[p]++;
    for (const t of new Set(r.tools)) if (t in counts.tools) counts.tools[t]++;
    if (r.level in counts.levels) counts.levels[r.level]++;
    for (const g of new Set(r.goals)) if (g in counts.goals) counts.goals[g]++;
    if (r.cost && r.cost in counts.costs) counts.costs[r.cost]++;
  }
  return counts;
}

/** 홈 타일용 주제별 편수. 0편 주제도 키가 존재한다. */
export function countByTopic(recipes: ReadonlyArray<Pick<RecipeFilterItem, 'topics'>>): Record<string, number> {
  const counts: Record<string, number> = Object.fromEntries(TOPICS.map((t) => [t, 0]));
  for (const r of recipes) for (const p of new Set(r.topics)) if (p in counts) counts[p]++;
  return counts;
}

/**
 * 글이 1편 이상 있는 주제만 TOPICS 순서대로 돌려준다.
 * 홈 타일처럼 방문자를 허브로 보내는 곳은 이걸 써서 빈 허브(0편, noindex)로 보내지 않는다.
 * 글이 생기면 자동으로 다시 나타나므로 따로 목록을 고칠 필요가 없다.
 */
export function topicsWithRecipes(counts: Readonly<Record<string, number>>): Topic[] {
  return TOPICS.filter((t) => (counts[t] ?? 0) > 0);
}

// ---------- URL 쿼리 동기화 (?tool=a,b&level=x&goal=y&cost=z&q=...) ----------

function pick(raw: string | null, allowed: readonly string[]): string[] {
  if (!raw) return [];
  const out: string[] = [];
  for (const v of raw.split(',')) if (allowed.includes(v) && !out.includes(v)) out.push(v);
  return out;
}

export function parseQuery(search: string): FilterState {
  const p = new URLSearchParams(search);
  return {
    q: (p.get('q') ?? '').slice(0, 100),
    topics: pick(p.get(QUERY_KEYS.topics), ALLOWED.topics),
    tools: pick(p.get(QUERY_KEYS.tools), ALLOWED.tools),
    levels: pick(p.get(QUERY_KEYS.levels), ALLOWED.levels),
    goals: pick(p.get(QUERY_KEYS.goals), ALLOWED.goals),
    costs: pick(p.get(QUERY_KEYS.costs), ALLOWED.costs),
  };
}

export function serializeQuery(state: FilterState): string {
  const p = new URLSearchParams();
  if (state.topics.length) p.set(QUERY_KEYS.topics, state.topics.join(','));
  if (state.tools.length) p.set(QUERY_KEYS.tools, state.tools.join(','));
  if (state.levels.length) p.set(QUERY_KEYS.levels, state.levels.join(','));
  if (state.goals.length) p.set(QUERY_KEYS.goals, state.goals.join(','));
  if (state.costs.length) p.set(QUERY_KEYS.costs, state.costs.join(','));
  if (state.q.trim()) p.set('q', state.q.trim());
  const s = p.toString();
  return s ? `?${s}` : '';
}
