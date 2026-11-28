import { SITE_NAME, SITE_URL, absoluteUrl } from './site';

type Json = Record<string, unknown>;

export function websiteLd(): Json {
  return { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE_URL, inLanguage: 'ko-KR' };
}

export function organizationLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
    description: '한국 환경에서 바로 쓸 수 있는 AI 자동화 레시피와 무료 툴을 제공하는 정보 사이트',
  };
}

export function breadcrumbLd(items: Array<{ name: string; path: string }>): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

export interface RecipeLdInput {
  title: string;
  description: string;
  /** YYYY-MM-DD */
  updatedAt: string;
  /** YYYY-MM-DD (없으면 updatedAt) */
  publishedAt?: string;
  /** 도구 라벨 (예: 'Claude Code') */
  tools?: string[];
}

/** HowTo 리치결과는 폐지되었으므로 TechArticle 을 쓴다. */
export function techArticleLd(recipe: RecipeLdInput, path: string): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: recipe.title,
    description: recipe.description,
    url: absoluteUrl(path),
    inLanguage: 'ko-KR',
    datePublished: recipe.publishedAt ?? recipe.updatedAt,
    dateModified: recipe.updatedAt,
    ...(recipe.tools?.length ? { about: recipe.tools.map((name) => ({ '@type': 'Thing', name })) } : {}),
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  };
}

export interface WebAppLdInput {
  name: string;
  description: string;
}

export function webAppLd(tool: WebAppLdInput, path: string): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.name,
    description: tool.description,
    url: absoluteUrl(path),
    inLanguage: 'ko-KR',
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Any (브라우저)',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW' },
  };
}
