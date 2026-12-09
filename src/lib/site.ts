// 사이트 전역 설정. 서버(빌드) 코드에서만 환경변수를 읽는다.
import { DEFAULT_SITE_URL } from './guards';

function env(name: string): string | undefined {
  const fromVite = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.[name];
  const fromProc = typeof process !== 'undefined' ? process.env[name] : undefined;
  const v = fromProc ?? fromVite;
  return v && v.length > 0 ? v : undefined;
}

export const SITE_NAME = env('PUBLIC_SITE_NAME') ?? '오토레시피';
export const SITE_NAME_EN = 'Auto Recipe';
// 사이트 운영 주체(소개·문의·개인정보처리방침·이용약관·푸터에 표기). 법인명·대표자만 둔다. 사업자번호·주소는 확정되면 여기에 추가한다.
export const OPERATOR_NAME = '도도 주식회사';
export const OPERATOR_NAME_EN = 'DODO INC';
export const OPERATOR_REPRESENTATIVE = '이지영';
export const SITE_TAGLINE = 'AI 입문자를 위한 쉬운 AI 활용 가이드';
export const SITE_TAGLINE_EN = 'Easy AI guides for beginners';
export const SITE_DESCRIPTION =
  'AI를 처음 쓰는 분도 복사 버튼 한 번으로 따라 할 수 있는 가이드. 내 화면 꾸미기(바탕화면·위젯), AI 말투·지침 세트, 쉬운 자동화 입문 가이드와 무료 툴, 개발자용 자동화 레시피를 모았습니다.';
export const SITE_DESCRIPTION_EN =
  'Beginner-friendly AI guides you can follow with one copy button: decorate your desktop and widgets, ready-made AI tone and instruction packs, simple automation walkthroughs, free tools, and developer recipes.';
export const SITE_URL = (env('PUBLIC_SITE_URL') ?? DEFAULT_SITE_URL).replace(/\/$/, '');
export const IS_PRODUCTION = env('SITE_ENV') === 'production';
export const ADSENSE_CLIENT = env('PUBLIC_ADSENSE_CLIENT') ?? null;
export const ADSENSE_SLOT_RECIPE = env('PUBLIC_ADSENSE_SLOT_RECIPE') ?? null;
export const ADSENSE_SLOT_LIST = env('PUBLIC_ADSENSE_SLOT_LIST') ?? null;
// Cloudflare Web Analytics 토큰. 페이지 소스에 그대로 노출되는 공개값이다(비밀값 아님).
// 토큰을 교체할 때만 PUBLIC_CF_ANALYTICS_TOKEN 로 덮어쓴다.
export const CF_ANALYTICS_TOKEN = env('PUBLIC_CF_ANALYTICS_TOKEN') ?? 'b753eaf241494d59b0327d649de37433';
// 운영자가 지정한 공식 문의 주소가 기본값이다. 배포 환경에서 PUBLIC_CONTACT_EMAIL 로 덮어쓸 수 있다.
export const CONTACT_EMAIL = env('PUBLIC_CONTACT_EMAIL') ?? 'dodoinc.kr@gmail.com';

/** 언어별 사이트 이름. */
export function siteName(lang: 'ko' | 'en'): string {
  return lang === 'en' ? SITE_NAME_EN : SITE_NAME;
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** 헤더 메뉴. label 은 src/i18n/ui.ts 의 키. href 는 한국어 기준 경로(영어는 localePath 로 변환). */
export const NAV_LINKS = [
  { href: '/decorate', key: 'nav.decorate' },
  { href: '/starter', key: 'nav.starter' },
  { href: '/guides', key: 'nav.guides' },
  { href: '/dev', key: 'nav.dev' },
  { href: '/tools', key: 'nav.tools' },
  { href: '/about', key: 'nav.about' },
] as const;
