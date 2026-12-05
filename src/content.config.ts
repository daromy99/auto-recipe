import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { RecipeSchema } from './lib/schema';

// 한국어 레시피·가이드. track: beginner → /guides, dev → /dev.
const recipes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/recipes' }),
  schema: RecipeSchema,
});

// 영어 입문 가이드. 파일 이름(slug)은 한국어 가이드와 같다 → /en/guides/<slug>.
const recipesEn = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/recipes-en' }),
  schema: RecipeSchema,
});

export const collections = { recipes, recipesEn };
