// 인기 레시피 TOP N. 👍 집계(src/data/popularity.json)와 레시피 목록만으로 계산하는 순수 함수.

export interface Popularity {
  up: Record<string, number>;
}

/** 외부(Worker /api/stats)에서 받은 값이 {up: {slug: 양의 정수}} 형태인지 확인하고 정리한다. */
export function parsePopularity(raw: unknown): Popularity | null {
  if (!raw || typeof raw !== 'object') return null;
  const up = (raw as { up?: unknown }).up;
  if (!up || typeof up !== 'object' || Array.isArray(up)) return null;
  const clean: Record<string, number> = {};
  for (const [slug, n] of Object.entries(up)) {
    if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 0) return null;
    if (n > 0) clean[slug] = n;
  }
  return { up: clean };
}

interface RecipeLike {
  id: string;
  data: { title: string; reviewStatus: string };
}

/** verified 레시피만, 👍 많은 순 → 제목 순. minUp 미만은 제외한다. */
export function topRecipes<T extends RecipeLike>(recipes: T[], popularity: Popularity, n = 5, minUp = 3): T[] {
  return recipes
    .filter((r) => r.data.reviewStatus === 'verified' && (popularity.up[r.id] ?? 0) >= minUp)
    .sort((a, b) => (popularity.up[b.id] ?? 0) - (popularity.up[a.id] ?? 0) || a.data.title.localeCompare(b.data.title, 'ko'))
    .slice(0, n);
}
