// 사이트 전역 설정. 서버(빌드) 코드에서만 환경변수를 읽는다.
import { DEFAULT_SITE_URL } from './guards';

function env(name: string): string | undefined {
  const fromVite = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[name];
  const fromProc = typeof process !== 'undefined' ? process.env[name] : undefined;
  const v = fromProc ?? fromVite;
  return v && v.length > 0 ? v : undefined;
}

export const SITE_NAME = env('PUBLIC_SITE_NAME') ?? '오토레시피';
export const SITE_TAGLINE = '한국형 AI 자동화 레시피와 무료 툴';
export const SITE_DESCRIPTION =
  'Claude Code·Gemini·GitHub Actions·Cloudflare 같은 도구로 한국 환경에서 바로 돌릴 수 있는 AI 자동화 레시피와, 비용 계산기·Cron 변환기 같은 무료 툴을 모았습니다.';
export const SITE_URL = (env('PUBLIC_SITE_URL') ?? DEFAULT_SITE_URL).replace(/\/$/, '');
export const IS_PRODUCTION = env('SITE_ENV') === 'production';
export const ADSENSE_CLIENT = env('PUBLIC_ADSENSE_CLIENT') ?? null;
export const ADSENSE_SLOT_RECIPE = env('PUBLIC_ADSENSE_SLOT_RECIPE') ?? null;
export const ADSENSE_SLOT_LIST = env('PUBLIC_ADSENSE_SLOT_LIST') ?? null;
export const CONTACT_EMAIL = env('PUBLIC_CONTACT_EMAIL') ?? 'contact@example.com';

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export const NAV_LINKS = [
  { href: '/recipes', label: '레시피' },
  { href: '/tools', label: '무료 툴' },
  { href: '/about', label: '소개' },
] as const;
