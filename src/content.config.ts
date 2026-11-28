import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { RecipeSchema } from './lib/schema';

const recipes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/recipes' }),
  schema: RecipeSchema,
});

export const collections = { recipes };
