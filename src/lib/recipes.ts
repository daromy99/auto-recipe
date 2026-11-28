// 레시피 컬렉션 로더 (Astro 빌드 안에서만 사용).
import { getCollection, type CollectionEntry } from 'astro:content';

export type RecipeEntry = CollectionEntry<'recipes'>;

/** 최신 수정일 → 제목 순. */
export function sortRecipes(list: RecipeEntry[]): RecipeEntry[] {
  return [...list].sort(
    (a, b) => b.data.updatedAt.localeCompare(a.data.updatedAt) || a.data.title.localeCompare(b.data.title, 'ko'),
  );
}

export async function loadRecipes(): Promise<RecipeEntry[]> {
  return sortRecipes(await getCollection('recipes'));
}

/** featured:true 먼저, 부족하면 최신순으로 채워 최대 n개. */
export function pickFeatured(list: RecipeEntry[], n = 6): RecipeEntry[] {
  const sorted = sortRecipes(list);
  const featured = sorted.filter((r) => r.data.featured);
  const rest = sorted.filter((r) => !r.data.featured);
  return [...featured, ...rest].slice(0, n);
}

/** 같은 도구 태그를 하나라도 공유하는 다른 레시피 (공유 도구 많은 순). */
export function relatedRecipes(list: RecipeEntry[], self: RecipeEntry, n = 3): RecipeEntry[] {
  const score = (r: RecipeEntry) => r.data.tools.filter((t) => self.data.tools.includes(t)).length;
  return sortRecipes(list)
    .filter((r) => r.id !== self.id && score(r) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, n);
}
