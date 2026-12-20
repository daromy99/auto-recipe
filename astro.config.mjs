import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { DEFAULT_SITE_URL, assertProductionSiteUrl, isPlaceholderContactEmail } from './src/lib/guards.ts';
import { readdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isRecipeIndexable, shouldIncludeInSitemap, topicsFromRaw, emptyTopicHubPaths } from './src/lib/indexing.ts';
import { TOPICS } from './src/lib/taxonomy.ts';
import { buildRedirects, recipePath, trackFromRaw } from './src/lib/routes.ts';
import { buildLegacyRedirectRules } from './src/lib/legacy-redirects.ts';
import { satteri } from '@astrojs/markdown-satteri';
import { rehypeTablesPlugin } from './src/lib/rehype-tables.ts';

const site = process.env.PUBLIC_SITE_URL || DEFAULT_SITE_URL;
const isProduction = process.env.SITE_ENV === 'production';

// 검수 완료(verified)가 아닌 레시피·가이드는 사이트맵에서 제외한다 (원문 frontmatter 를 직접 읽어 판정).
// 경로 규칙(track → /guides | /dev, 영어 → /en/guides)은 src/lib/routes.ts 가 단일 소스다.
const recipesDir = join(process.cwd(), 'src/content/recipes');
const recipesEnDir = join(process.cwd(), 'src/content/recipes-en');
const extraExcluded = new Set();
const redirectItems = [];
// 주제 허브 사이트맵 판정용: 레시피가 0편인 주제 허브는 화면을 noindex 로 내므로 사이트맵에서도 뺀다.
const topicCounts = Object.fromEntries(TOPICS.map((t) => [t, 0]));
if (existsSync(recipesDir)) {
  for (const f of readdirSync(recipesDir).filter((x) => x.endsWith('.md'))) {
    const slug = f.replace(/\.md$/, '');
    const raw = readFileSync(join(recipesDir, f), 'utf8');
    const track = trackFromRaw(raw);
    redirectItems.push({ slug, track });
    if (!isRecipeIndexable(raw)) extraExcluded.add(recipePath(slug, track));
    for (const t of topicsFromRaw(raw)) if (t in topicCounts) topicCounts[t] += 1;
  }
}
for (const p of emptyTopicHubPaths(topicCounts)) extraExcluded.add(p);
if (existsSync(recipesEnDir)) {
  for (const f of readdirSync(recipesEnDir).filter((x) => x.endsWith('.md'))) {
    const slug = f.replace(/\.md$/, '');
    if (!isRecipeIndexable(readFileSync(join(recipesEnDir, f), 'utf8'))) extraExcluded.add(recipePath(slug, 'beginner', 'en'));
  }
}

/** 빌드가 끝나면 옛 /recipes/* 주소를 새 주소로 보내는 _redirects(301)를 dist 에 쓴다. */
const legacyRedirects = {
  name: 'legacy-recipes-redirects',
  hooks: {
    'astro:build:done': ({ dir }) => {
      // 서치콘솔 404 로 남은 옛 경로(코드 경로 문자열 등)도 같은 파일에서 301 로 정리한다.
      const legacy = buildLegacyRedirectRules();
      const text = buildRedirects(redirectItems, [...legacy.static, ...legacy.dynamic], legacy.splat);
      writeFileSync(join(fileURLToPath(dir), '_redirects'), text, 'utf8');
    },
  },
};

/** SITE_ENV=production 에서 PUBLIC_SITE_URL 이 미설정/기본값이면 빌드를 중단하는 가드. */
const productionGuard = {
  name: 'production-site-url-guard',
  hooks: {
    'astro:config:setup': () => {
      assertProductionSiteUrl(process.env.SITE_ENV, process.env.PUBLIC_SITE_URL);
      // 빌드는 막지 않고 경고만 한다(애드센스 심사 전에 PUBLIC_CONTACT_EMAIL 을 실제 주소로 주입해야 한다).
      if (process.env.SITE_ENV === 'production' && isPlaceholderContactEmail(process.env.PUBLIC_CONTACT_EMAIL)) {
        console.warn('[production guard] PUBLIC_CONTACT_EMAIL 이 비었거나 example 기본값입니다. 문의 페이지에 실제 이메일이 보이도록 설정하세요.');
      }
    },
  },
};

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  // 마크다운 표: 가로 스크롤 래퍼 + 셀 data-label + 설명형 표 카드형(모바일) 표시용 클래스. 원문 텍스트는 그대로다.
  // Astro 7 기본 처리기(Sätteri)를 그대로 쓰고 hast 플러그인만 더한다(기본 기능 옵션은 바꾸지 않는다).
  markdown: { processor: satteri({ hastPlugins: [rehypeTablesPlugin] }) },
  integrations: [
    productionGuard,
    sitemap({
      filter: (page) => shouldIncludeInSitemap(page, { isProduction, extraExcluded }),
      // 한국어(기본)와 /en 아래 영어 페이지를 서로 hreflang 으로 연결한다.
      i18n: { defaultLocale: 'ko', locales: { ko: 'ko-KR', en: 'en-US' } },
    }),
    legacyRedirects,
  ],
  vite: { plugins: [tailwindcss()] },
});
