// 레시피 컬렉션 로더 (Astro 빌드 안에서만 사용).
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Track } from './routes';

export type RecipeEntry = CollectionEntry<'recipes'>;
export type RecipeEnEntry = CollectionEntry<'recipesEn'>;
type AnyEntry = RecipeEntry | RecipeEnEntry;

/** 최신 수정일 → 제목 순. */
export function sortRecipes<T extends AnyEntry>(list: T[]): T[] {
  return [...list].sort(
    (a, b) => b.data.updatedAt.localeCompare(a.data.updatedAt) || a.data.title.localeCompare(b.data.title, 'ko'),
  );
}

/** 한국어 레시피 전체. track 을 주면 그 트랙만. */
export async function loadRecipes(track?: Track): Promise<RecipeEntry[]> {
  const all = await getCollection('recipes');
  return sortRecipes(track ? all.filter((r) => r.data.track === track) : all);
}

/** 영어 입문 가이드 전체. */
export async function loadGuidesEn(): Promise<RecipeEnEntry[]> {
  return sortRecipes(await getCollection('recipesEn'));
}

/** featured:true 먼저, 부족하면 최신순으로 채워 최대 n개. */
export function pickFeatured<T extends AnyEntry>(list: T[], n = 6): T[] {
  const sorted = sortRecipes(list);
  const featured = sorted.filter((r) => r.data.featured);
  const rest = sorted.filter((r) => !r.data.featured);
  return [...featured, ...rest].slice(0, n);
}

/** 같은 도구 태그를 하나라도 공유하는 다른 레시피 (공유 도구 많은 순). */
export function relatedRecipes<T extends AnyEntry>(list: T[], self: T, n = 3): T[] {
  const score = (r: T) => r.data.tools.filter((t) => self.data.tools.includes(t)).length;
  return sortRecipes(list)
    .filter((r) => r.id !== self.id && score(r) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, n);
}
