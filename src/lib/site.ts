// 사이트 전역 설정. 서버(빌드) 코드에서만 환경변수를 읽는다.
import { DEFAULT_SITE_URL } from './guards';

function env(name: string): string | undefined {
  const fromVite = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[name];
  const fromProc = typeof process !== 'undefined' ? process.env[name] : undefined;
  const v = fromProc ?? fromVite;
  return v && v.length > 0 ? v : undefined;
}

export const SITE_NAME = env('PUBLIC_SITE_NAME') ?? '오토레시피';
export const SITE_TAGLINE = '실전 AI 자동화 레시피와 무료 툴';
export const SITE_DESCRIPTION =
  '복붙으로 끝내는 AI 자동화 레시피. Claude Code·Gemini·GitHub Actions·Cloudflare 설정을 내 AI 코딩 툴(Claude Code, Cursor)에 붙여넣어 바로 실행하세요. 무료 툴 4종(AI 비용 계산기, Cron 변환기, 토큰 계산기, robots.txt 생성기)도 제공합니다.';
export const SITE_URL = (env('PUBLIC_SITE_URL') ?? DEFAULT_SITE_URL).replace(/\/$/, '');
export const IS_PRODUCTION = env('SITE_ENV') === 'production';
export const ADSENSE_CLIENT = env('PUBLIC_ADSENSE_CLIENT') ?? null;
export const ADSENSE_SLOT_RECIPE = env('PUBLIC_ADSENSE_SLOT_RECIPE') ?? null;
export const ADSENSE_SLOT_LIST = env('PUBLIC_ADSENSE_SLOT_LIST') ?? null;
// Cloudflare Web Analytics 토큰. 페이지 소스에 그대로 노출되는 공개값이다(비밀값 아님).
// 토큰을 교체할 때만 PUBLIC_CF_ANALYTICS_TOKEN 로 덮어쓴다.
export const CF_ANALYTICS_TOKEN = env('PUBLIC_CF_ANALYTICS_TOKEN') ?? 'b753eaf241494d59b0327d649de37433';
export const CONTACT_EMAIL = env('PUBLIC_CONTACT_EMAIL') ?? 'contact@example.com';

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export const NAV_LINKS = [
  { href: '/recipes', label: '레시피' },
  { href: '/tools', label: '무료 툴' },
  { href: '/about', label: '소개' },
] as const;
