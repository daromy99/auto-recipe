import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { DEFAULT_SITE_URL, assertProductionSiteUrl } from './src/lib/guards.ts';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { isRecipeIndexable, shouldIncludeInSitemap } from './src/lib/indexing.ts';

const site = process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL;
const isProduction = process.env.SITE_ENV === 'production';

// 검수 완료(verified)가 아닌 레시피는 사이트맵에서 제외한다 (원문 frontmatter 를 직접 읽어 판정).
const recipesDir = join(process.cwd(), 'src/content/recipes');
const extraExcluded = new Set();
if (existsSync(recipesDir)) {
  for (const f of readdirSync(recipesDir).filter((x) => x.endsWith('.md'))) {
    if (!isRecipeIndexable(readFileSync(join(recipesDir, f), 'utf8'))) extraExcluded.add(`/recipes/${f.replace(/\.md$/, '')}`);
  }
}

/** SITE_ENV=production 에서 PUBLIC_SITE_URL 이 미설정/기본값이면 빌드를 중단하는 가드. */
const productionGuard = {
  name: 'production-site-url-guard',
  hooks: {
    'astro:config:setup': () => {
      assertProductionSiteUrl(process.env.SITE_ENV, process.env.PUBLIC_SITE_URL);
    },
  },
};

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    productionGuard,
    sitemap({
      filter: (page) => shouldIncludeInSitemap(page, { isProduction, extraExcluded }),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
});
