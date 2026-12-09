// 빌드 가드. astro.config.mjs 와 테스트에서 공용으로 쓰므로 외부 의존성 없이 순수하게 유지한다.

export const DEFAULT_SITE_URL = 'https://auto-recipe.example.com';

/** URL 이 미설정이거나 예시(example) 기본값이면 true. */
export function isPlaceholderSiteUrl(url: string | undefined | null): boolean {
  if (!url || url.trim() === '') return true;
  try {
    const host = new URL(url).hostname;
    return host === 'example.com' || host.endsWith('.example.com') || host === 'localhost';
  } catch {
    return true;
  }
}

/** 문의 이메일이 미설정이거나 example.* 기본값이면 true. 애드센스 심사는 실제 연락처가 보이는 문의 페이지를 본다. */
export function isPlaceholderContactEmail(email: string | undefined | null): boolean {
  if (!email || email.trim() === '') return true;
  const domain = email.split('@')[1]?.toLowerCase() ?? '';
  return domain === '' || domain === 'example.com' || domain.endsWith('.example.com') || domain === 'example.org';
}

/** SITE_ENV=production 인데 PUBLIC_SITE_URL 이 비었거나 기본값이면 예외를 던진다. */
export function assertProductionSiteUrl(siteEnv: string | undefined, siteUrl: string | undefined): void {
  if (siteEnv !== 'production') return;
  if (isPlaceholderSiteUrl(siteUrl)) {
    throw new Error(
      `[production guard] SITE_ENV=production 이지만 PUBLIC_SITE_URL 이 설정되지 않았거나 예시 기본값입니다 (현재: ${siteUrl ?? '(unset)'}). 실제 도메인을 지정하세요.`,
    );
  }
}
