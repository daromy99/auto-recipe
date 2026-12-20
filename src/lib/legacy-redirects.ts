// 구글 서치콘솔 '색인 생성 → 찾을 수 없음(404)' 에 남은 옛 경로를 가장 가까운 살아 있는 글로 301 한다.
//
// 이 경로들은 화면 링크가 아니라 **본문 코드 블록의 파일 경로**에서 비롯된 것이다
// (예: `layouts/BaseLayout.astro`, `scripts/lib/hash.ts`, `./dist/**/*.html`).
// 크롤러가 이 문자열을 상대 경로로 해석해 /dev/... 아래로 요청하면서 404 가 쌓였고,
// 2026-12-12 서치콘솔 기준 15개가 잡혀 있었다. 현재 페이지에는 이 링크들이 없지만,
// 이미 알려진 주소로 다시 요청이 들어와도 404 대신 관련 글로 보내 크롤 신호를 정리한다.
//
// 규칙 형식은 Cloudflare Workers Static Assets 의 `_redirects` 다(`<원본> <대상> <상태>`).
//  - 정적 규칙 → 동적(placeholder) 규칙 → splat 규칙 순으로 써야 매칭 우선순위가 안전하다.
//  - splat(`*`)은 URL 하나에 하나만 허용되므로 `/dev/dist/**/*.html` 같은 주소는
//    `/dev/dist/*` 규칙 하나로 함께 받는다.
import { recipePath, type Track } from './routes';

export interface LegacyRedirect {
  /** 서치콘솔이 보고한 옛 주소(경로만). */
  from: string;
  /** 가장 가까운 현재 글 경로. */
  to: string;
  /** 왜 이 주소가 생겼고 어디로 보내는지(운영·리뷰용 메모). */
  note: string;
  /** 여러 `*` 때문에 원본 그대로 규칙을 쓸 수 없어 다른 규칙이 대신 받는 경우. */
  coveredBy?: string;
}

/** 서치콘솔 404 → 현재 글로 301. (2026-12-12 확인 15건 + 2026-12-18 /watch 1건 + 2026-12-20 3건) */
export const LEGACY_404_REDIRECTS: LegacyRedirect[] = [
  {
    from: '/dev/lib/prompt',
    to: '/dev/claude-gemini-hybrid-token-saving',
    note: '토큰 절약 레시피의 scripts/lib/prompt.ts 경로에서 생김',
  },
  {
    from: '/dev/ai/gemini',
    to: '/dev/github-actions-gemini-daily-update',
    note: '일일 업데이트 레시피의 scripts/ai/gemini.ts 경로에서 생김',
  },
  {
    from: '/dev//sm:loc',
    to: '/dev/search-console-index-weekly-report',
    note: '색인 리포트 레시피의 XPath `.//sm:loc` 문자열에서 생김(슬래시 중복)',
  },
  {
    from: '/dev/dist',
    to: '/dev/github-actions-broken-link-check',
    note: '깨진 링크 점검 레시피의 빌드 산출물 폴더(dist) 경로에서 생김',
  },
  {
    from: '/dev/lib/grounding',
    to: '/dev/claude-gemini-hybrid-token-saving',
    note: '토큰 절약 레시피의 scripts/lib/grounding.ts 경로에서 생김',
  },
  {
    from: '/dev/src/lib/indexing.ts',
    to: '/dev/adsense-noindex-draft-pages',
    note: '초안 noindex 레시피의 src/lib/indexing.ts 경로에서 생김',
  },
  {
    from: '/dev/dist/**/*.html',
    to: '/dev/github-actions-broken-link-check',
    note: '깨진 링크 점검 레시피의 `./dist/**/*.html` 패턴에서 생김',
    coveredBy: '/dev/dist/*',
  },
  {
    from: '/recipes//sm:loc',
    to: '/dev/search-console-index-weekly-report',
    note: 'v1 주소(/recipes) 아래로 해석된 XPath 문자열(슬래시 중복)',
  },
  {
    from: '/layouts/BaseLayout.astro',
    to: '/dev/astro-cloudflare-workers-static-site',
    note: 'Astro 정적 사이트 레시피의 layouts/BaseLayout.astro 경로에서 생김',
  },
  {
    from: '/components/AdSlot.astro',
    to: '/dev/adsense-noindex-draft-pages',
    note: '초안 noindex 레시피의 components/AdSlot.astro 경로에서 생김',
  },
  {
    from: '/scripts/lib/hash',
    to: '/dev/public-data-api-dedupe-typescript',
    note: '공공데이터 중복 제거 레시피의 scripts/lib/hash.ts 경로에서 생김',
  },
  {
    from: '/scripts/lib/grounding',
    to: '/dev/claude-gemini-hybrid-token-saving',
    note: '토큰 절약 레시피의 scripts/lib/grounding.ts 경로에서 생김',
  },
  {
    from: '/recipes/lib/prompt',
    to: '/dev/claude-gemini-hybrid-token-saving',
    note: 'v1 주소 아래로 해석된 scripts/lib/prompt.ts 경로',
  },
  {
    from: '/recipes/ai/gemini',
    to: '/dev/github-actions-gemini-daily-update',
    note: 'v1 주소 아래로 해석된 scripts/ai/gemini.ts 경로',
  },
  {
    from: '/recipes/src/lib/indexing.ts',
    to: '/dev/adsense-noindex-draft-pages',
    note: 'v1 주소 아래로 해석된 src/lib/indexing.ts 경로',
  },
  {
    from: '/watch',
    to: '/dev/youtube-summary-notion-log',
    note: '유튜브 요약 레시피 코드의 `u.path == "/watch"`·`youtube.com/watch?v=` 문자열이 루트 경로로 해석돼 생김(2026-12-18 추가)',
  },
  {
    from: '/pages',
    to: '/dev/youtube-summary-notion-log',
    note: '유튜브 요약 레시피 코드의 Notion API `"/pages"` 문자열이 루트 경로로 해석돼 생김(2026-12-20 추가)',
  },
  {
    from: "/databases/{need_env('NOTION_DATABASE_ID')}",
    to: '/dev/youtube-summary-notion-log',
    note: '유튜브 요약 레시피 코드의 Notion API `f"/databases/{need_env(...)}"` 문자열에서 생김 — 중괄호·따옴표는 원본 그대로는 규칙이 안 되므로 `/databases/*` splat 규칙이 받는다(2026-12-20 추가)',
    coveredBy: '/databases/*',
  },
  {
    from: '/recipes/lib/grounding',
    to: '/dev/claude-gemini-hybrid-token-saving',
    note: 'v1 주소(/recipes) 아래로 해석된 scripts/lib/grounding.ts 경로(2026-12-20 추가)',
  },
];

/**
 * 슬래시가 겹친 주소는 Cloudflare 가 `//` 를 접고 `:` 를 `%3A` 로 바꾼 형태로 먼저 보낸다.
 * (`/recipes//sm:loc` → 307 → `/recipes/sm%3Aloc`) 그래서 접힌 형태와 인코딩 형태도 함께 받는다.
 */
export const LEGACY_NORMALIZED_REDIRECTS: Array<{ from: string; to: string }> = [
  { from: '/dev/sm:loc', to: '/dev/search-console-index-weekly-report' },
  { from: '/dev/sm%3Aloc', to: '/dev/search-console-index-weekly-report' },
  { from: '/recipes/sm:loc', to: '/dev/search-console-index-weekly-report' },
  { from: '/recipes/sm%3Aloc', to: '/dev/search-console-index-weekly-report' },
];

/** URL 하나에 splat 을 하나만 쓸 수 있어 한 규칙으로 묶어 받는 주소들. */
export const LEGACY_SPLAT_REDIRECTS: Array<{ from: string; to: string }> = [
  { from: '/dev/dist/*', to: '/dev/github-actions-broken-link-check' },
  { from: '/databases/*', to: '/dev/youtube-summary-notion-log' },
];

/** 원본 그대로는 규칙으로 쓸 수 없는(별표 2개 이상) 주소. */
function isEmittedDirectly(r: LegacyRedirect): boolean {
  return !r.coveredBy;
}

/** `_redirects` 에 넣을 규칙 목록. 정적 → 동적 → splat 순서를 지킨다. */
export function buildLegacyRedirectRules(): {
  static: Array<{ from: string; to: string }>;
  dynamic: Array<{ from: string; to: string }>;
  splat: Array<{ from: string; to: string }>;
} {
  const direct = LEGACY_404_REDIRECTS.filter(isEmittedDirectly).map(({ from, to }) => ({ from, to }));
  const withNormalized = [...direct, ...LEGACY_NORMALIZED_REDIRECTS];
  return {
    static: withNormalized.filter((r) => !/[*:]/.test(r.from)),
    dynamic: withNormalized.filter((r) => /:/.test(r.from) && !/\*/.test(r.from)),
    splat: LEGACY_SPLAT_REDIRECTS,
  };
}

/** 301 대상이 실제로 존재하는 페이지인지 검사할 때 쓰는 목록(테스트·문서용). */
export function legacyRedirectTargets(items: Array<{ slug: string; track: Track }>): Set<string> {
  return new Set(['/dev', '/guides', ...items.map((it) => recipePath(it.slug, it.track))]);
}
