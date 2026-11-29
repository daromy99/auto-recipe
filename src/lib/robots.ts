// robots.txt 생성 (순수 함수). 크롤러 목록은 src/data/ai-crawlers.json 에서 온다.
import crawlerData from '../data/ai-crawlers.json';

export type CrawlerCategory = 'training' | 'search' | 'user';
export type BotAction = 'allow' | 'block';

export interface AiCrawler {
  id: string;
  userAgent: string;
  operator: string;
  purpose: string;
  category: CrawlerCategory;
  sourceUrl: string;
  verifiedAt: string;
}

export const AI_CRAWLERS = crawlerData as unknown as AiCrawler[];

export const CATEGORY_LABEL: Record<CrawlerCategory, string> = {
  training: '학습용 수집',
  search: '검색 결과 노출',
  user: '사용자 요청 시 접속',
};
export const CATEGORY_ORDER: CrawlerCategory[] = ['training', 'search', 'user'];

export type PresetId = 'allow-all' | 'block-training' | 'block-all-ai';

export const PRESETS: Array<{ id: PresetId; label: string }> = [
  { id: 'allow-all', label: '모두 허용' },
  { id: 'block-training', label: '학습용 AI만 차단' },
  { id: 'block-all-ai', label: 'AI 전부 차단' },
];

/** 프리셋에 해당하는 봇별 설정. */
export function presetBots(preset: PresetId, crawlers: AiCrawler[] = AI_CRAWLERS): Record<string, BotAction> {
  const out: Record<string, BotAction> = {};
  for (const c of crawlers) {
    const block = preset === 'block-all-ai' || (preset === 'block-training' && c.category === 'training');
    out[c.id] = block ? 'block' : 'allow';
  }
  return out;
}

export interface RobotsOptions {
  /** false 이면 `User-agent: *` 를 `Disallow: /` 로 막는다(검색엔진 포함 전체 차단). */
  allowSearchEngines: boolean;
  /** true 이면 목록의 모든 AI 크롤러를 차단(bots 설정보다 우선). */
  blockAllAi?: boolean;
  /** 봇 id → 'allow' | 'block'. 없는 id 는 허용으로 본다. */
  bots: Record<string, BotAction>;
  disallowPaths: string[];
  sitemapUrl?: string;
}

/** 입력 줄들을 '/'로 시작하는 경로로 정리한다(공백·빈 줄 제거, 중복 제거, 공백·# 포함 값 제외). */
export function normalizePaths(paths: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of paths) {
    const p = raw.trim();
    if (!p || /[\s#]/.test(p)) continue;
    const withSlash = p.startsWith('/') || p.startsWith('*') ? p : `/${p}`;
    if (!seen.has(withSlash)) {
      seen.add(withSlash);
      out.push(withSlash);
    }
  }
  return out;
}

export function parsePathsText(text: string): string[] {
  return normalizePaths(text.split(/\r?\n/));
}

/** 절대 http(s) URL 이면 null, 아니면 오류 메시지. 빈 값은 허용(null). */
export function validateSitemapUrl(value: string | undefined): string | null {
  const v = (value ?? '').trim();
  if (!v) return null;
  if (/\s/.test(v)) return '사이트맵 주소에 공백이 들어 있어요.';
  try {
    const u = new URL(v);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return '사이트맵 주소는 http:// 또는 https:// 로 시작해야 해요.';
    if (!u.hostname) return '사이트맵 주소의 도메인을 확인해 주세요.';
    return null;
  } catch {
    return '사이트맵은 https://example.com/sitemap-index.xml 처럼 전체 주소로 입력해 주세요.';
  }
}

/**
 * robots.txt 문자열을 만든다. 출력 순서는 항상 같다.
 * 1) `User-agent: *` 블록 2) 차단한 AI 봇을 크롤러 목록 순서대로 봇마다 한 블록(`Disallow: /`)
 * 3) `Sitemap:`. 허용으로 둔 봇은 `User-agent: *` 규칙을 따르므로 **생략**한다(별도 `Allow: /` 블록을 쓰지 않음).
 * 사이트맵 주소가 잘못되면 Error 를 던진다.
 */
export function buildRobotsTxt(opts: RobotsOptions, crawlers: AiCrawler[] = AI_CRAWLERS): string {
  const sitemapError = validateSitemapUrl(opts.sitemapUrl);
  if (sitemapError) throw new Error(sitemapError);

  const blocks: string[] = [];
  const star = ['User-agent: *'];
  const paths = normalizePaths(opts.disallowPaths);
  if (!opts.allowSearchEngines) {
    star.push('Disallow: /');
  } else if (paths.length === 0) {
    star.push('Allow: /');
  } else {
    for (const p of paths) star.push(`Disallow: ${p}`);
  }
  blocks.push(star.join('\n'));

  for (const c of crawlers) {
    if (opts.blockAllAi || opts.bots[c.id] === 'block') {
      blocks.push(`User-agent: ${c.userAgent}\nDisallow: /`);
    }
  }

  const sitemap = (opts.sitemapUrl ?? '').trim();
  if (sitemap) blocks.push(`Sitemap: ${sitemap}`);
  return `${blocks.join('\n\n')}\n`;
}
