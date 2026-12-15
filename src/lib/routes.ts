// 레시피 경로 규칙의 단일 소스. astro.config.mjs(사이트맵·리다이렉트)와 페이지가 함께 쓴다.
import { localePath, type Lang } from '../i18n';

export type Track = 'beginner' | 'dev';

/** 레시피(트랙별) 상세 경로. 입문 = /guides/<slug>(영어 /en/guides/<slug>), 개발자용 = /dev/<slug>(한국어 원문만). */
export function recipePath(slug: string, track: Track, lang: Lang = 'ko'): string {
  return track === 'beginner' ? localePath(lang, `/guides/${slug}`) : `/dev/${slug}`;
}

/** v1 에서 쓰던 옛 주소. */
export function legacyRecipePath(slug: string): string {
  return `/recipes/${slug}`;
}

/** 트랙별 목록 경로. */
export function trackIndexPath(track: Track, lang: Lang = 'ko'): string {
  return localePath(lang, track === 'beginner' ? '/guides' : '/dev');
}

/** 주제 허브 목록 경로. */
export function topicIndexPath(lang: Lang = 'ko'): string {
  return localePath(lang, '/topics');
}

/** 주제 하나의 허브 경로. */
export function topicPath(key: string, lang: Lang = 'ko'): string {
  return localePath(lang, `/topics/${key}`);
}

export interface RedirectItem {
  slug: string;
  track: Track;
}

export interface RedirectRule {
  from: string;
  to: string;
}

/** Cloudflare _redirects 매칭에서 동적(splat·placeholder) 규칙인가. */
function isDynamicRule(from: string): boolean {
  return /[*:]/.test(from);
}

/**
 * Cloudflare Workers Static Assets 의 _redirects 본문(영구 이동 301).
 * 옛 /recipes/<slug> → 새 경로, /recipes → /dev. 형식: "<원본> <대상> <상태>".
 *
 * extra(서치콘솔 404 정리용 옛 경로)·splat 규칙을 함께 넣을 수 있다.
 * _redirects 는 위에서부터 먼저 맞는 규칙이 적용되고, 정적 규칙을 동적 규칙보다 먼저 써야 하므로
 * `정적 extra → /recipes 규칙 → 동적 extra → splat` 순서로 쓴다.
 */
export function buildRedirects(items: RedirectItem[], extra: RedirectRule[] = [], splat: RedirectRule[] = []): string {
  const rule = (r: RedirectRule) => `${r.from} ${r.to} 301`;
  const staticExtra = extra.filter((r) => !isDynamicRule(r.from)).map(rule);
  const dynamicExtra = extra.filter((r) => isDynamicRule(r.from)).map(rule);
  const recipeLines = ['/recipes /dev 301'];
  for (const it of [...items].sort((a, b) => a.slug.localeCompare(b.slug))) {
    recipeLines.push(`${legacyRecipePath(it.slug)} ${recipePath(it.slug, it.track)} 301`);
  }
  const lines = [...staticExtra, ...recipeLines, ...dynamicExtra, ...splat.map(rule)];
  return `${lines.join('\n')}\n`;
}

/** frontmatter 원문에서 track 을 가볍게 읽는다(zod 이전, astro.config.mjs 용). 기본 dev. */
export function trackFromRaw(raw: string): Track {
  const fm = /^﻿?---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
  if (!fm) return 'dev';
  return /^track:[ \t]*(?:"beginner"|'beginner'|beginner)[ \t]*(?:#.*)?$/m.test(fm[1]) ? 'beginner' : 'dev';
}
