import { SITE_URL, absoluteUrl, siteName } from './site';
import { LD_LANG, type Lang } from '../i18n';

type Json = Record<string, unknown>;

export function websiteLd(lang: Lang = 'ko'): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName(lang),
    url: lang === 'en' ? absoluteUrl('/en') : SITE_URL,
    inLanguage: LD_LANG[lang],
  };
}

export function organizationLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteName('ko'),
    url: SITE_URL,
    description: 'AI 입문자를 위한 가이드와 개발자용 자동화 레시피, 무료 툴을 제공하는 정보 사이트',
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

export interface CollectionPageLdInput {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; path: string }>;
}

/** 주제 허브용 CollectionPage + ItemList. */
export function collectionPageLd(input: CollectionPageLdInput, lang: Lang = 'ko'): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    inLanguage: LD_LANG[lang],
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: input.items.length,
      itemListElement: input.items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: it.name,
        url: absoluteUrl(it.path),
      })),
    },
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
export function techArticleLd(recipe: RecipeLdInput, path: string, lang: Lang = 'ko'): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: recipe.title,
    description: recipe.description,
    url: absoluteUrl(path),
    inLanguage: LD_LANG[lang],
    datePublished: recipe.publishedAt ?? recipe.updatedAt,
    dateModified: recipe.updatedAt,
    ...(recipe.tools?.length ? { about: recipe.tools.map((name) => ({ '@type': 'Thing', name })) } : {}),
    publisher: { '@type': 'Organization', name: siteName(lang), url: SITE_URL },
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

/**
 * 화면의 자주 묻는 질문을 구조화 데이터로도 알린다. 검색 결과에 붙는 리치 결과는
 * 정책에 따라 달라지지만, 본문과 같은 문답을 기계가 읽을 수 있는 형태로 함께 두는 편이 안전하다.
 */
export function faqLd(items: Array<{ q: string; a: string }>): Json | null {
  if (!items.length) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((it) => ({
      '@type': 'Question',
      name: it.q,
      acceptedAnswer: { '@type': 'Answer', text: it.a },
    })),
  };
}
