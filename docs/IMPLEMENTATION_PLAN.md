# 오토레시피 구현 계획

> 원본 기획서는 [PRD.md](./PRD.md)(수정 금지)이고, 이 문서는 기획서에서 바뀌거나 구체화된 구현 결정을 담는다.
> 1호기(혜택레이더)의 구조와 운영 교훈을 계승한 2호기 계획이다.

## 0. 배경과 확정 결정

2호기는 한국 환경용 AI 자동화 **레시피 디렉터리**와 **무료 미니 툴 2종**(AI 비용 계산기, KST→UTC Cron 변환기)을 제공하는 정적 사이트다. 1호기와 같이 Astro 7 정적 빌드, Tailwind v4, Cloudflare Workers Static Assets, 미검수 페이지 noindex, 정책 4페이지, 단일 배포 워크플로, `-preview` Worker를 쓴다.

| 결정 | 내용 |
|---|---|
| 사이트명 | **오토레시피** |
| 자동 초안 PR 파이프라인 | **Phase 2**로 미룬다 |
| 씨앗 레시피 7개 | AI 초안 + `reviewStatus: draft`(noindex)로 작성하고, 운영자가 검수 후 `verified`로 전환 |
| Phase 1 범위 | 사이트 골격, 레시피 디렉터리, 무료 툴 2종, 정책 페이지, 워크플로, 문서 |
| 이번 단계에서 하지 않는 것 | GitHub 원격 생성·push, Cloudflare 배포 (운영자 확인 후 진행) |

## 1. 1호기 대비 바뀐 점

- **`isSample` 없음.** 샘플 데이터 개념과 `SampleBanner`를 제거했다. 대신 "초안(draft)" 레시피가 있다.
- **draft 레시피는 noindex + 광고 없음.** `reviewStatus !== 'verified'`이면 `noindex, follow`, 사이트맵 제외, **AdSlot 미렌더**, 상단 "초안" 배지를 적용한다. 디렉터리 목록에는 배지를 달고 노출한다.
- **프로덕션 URL 가드.** `SITE_ENV=production`인데 `PUBLIC_SITE_URL`이 미설정이거나 example 기본값이면 빌드를 실패시킨다(`src/lib/guards.ts`, `astro.config.mjs`의 integration). 1호기의 "샘플이 있으면 빌드 실패" 가드를 대체한다.
- **프리뷰 빌드**(`SITE_ENV=preview`)는 전 페이지 `noindex, nofollow`다.
- **slug는 파일명(고정 ASCII).** 제목이 바뀌어도 URL이 유지된다.
- **deploy 워크플로에 수집 단계가 없다.** 수집·초안 생성은 Phase 2의 별도 워크플로이고, PR을 통해서만 `main`에 들어온다.
- **Actions는 최신 메이저**(checkout v7, setup-node v7, wrangler-action v4)로 시작한다.

## 2. Phase 1 구성

### 2.1 골격
- `package.json`: astro ^7.4, @astrojs/sitemap, @astrojs/check, tailwindcss + @tailwindcss/vite ^4.3, typescript ^6, vitest, wrangler, tsx, sharp. 스크립트 `dev/build/preview/test/check/deploy/og/content:report`, `engines.node >=22`.
- `astro.config.mjs`: `site = PUBLIC_SITE_URL`, `output: 'static'`, `trailingSlash: 'never'`, `build.format: 'file'`, 사이트맵 filter(draft 레시피 제외).
- `wrangler.jsonc`: `name: auto-recipe`, `assets.directory: ./dist`, `not_found_handling: 404-page`.
- `.gitattributes`(LF 고정), `.gitignore`, `.env.example`, `.node-version`(22).

### 2.2 공통 lib / 레이아웃
- `src/lib/site.ts`: 환경변수 읽기, `SITE_URL`, `IS_PRODUCTION`, `absoluteUrl()`, `NAV_LINKS`. `PUBLIC_SITE_URL`이 단일 소스다.
- `src/lib/guards.ts`: 프로덕션 URL 가드.
- `src/lib/date.ts`: KST 유틸. `src/lib/jsonld.ts`: website/organization/breadcrumb, `techArticleLd`(HowTo 리치결과 폐지로 TechArticle 사용), `webAppLd`.
- `BaseLayout`: robots는 `noindex || !IS_PRODUCTION`이면 noindex. 페이지 단위는 `noindex, follow`, 프리뷰는 `noindex, nofollow`.
- 컴포넌트: Header, Footer(정책 4페이지 + AI 초안 고지), Breadcrumbs, AdSlot(min-height 확보, Auto ads 미사용), AffiliateBox(링크가 비면 렌더 안 함, `rel="sponsored nofollow noopener"`), RecipeCard, FilterBar, ReviewBadge.

### 2.3 레시피 콘텐츠 모델
- `src/content.config.ts`: `recipes = glob('*.md', base: './src/content/recipes')`.
- `src/lib/schema.ts`: title, description(160자 이하), tools, level, goals, reviewStatus(`draft|verified`), verifiedAt(verified면 필수), updatedAt, estimatedMinutes, prerequisites, affiliates, featured.
- `src/lib/taxonomy.ts`: tools(`claude-code`, `gemini`, `obsidian`, `github-actions`, `cloudflare`, `public-data`), level(`copy10`, `setup`, `pipeline`), goals(`website`, `docs-notes`, `collect-summarize`, `zero-cost`). **잠정**이며 `npm run content:report` 집계 후 확정한다.
- 본문 고정 섹션: ① 한눈에 요약 ② 준비물 ③ 폴더 구조 ④ 복붙 설정 파일 ⑤ 단계 ⑥ 자주 나는 에러·해결 ⑦ 비용.

### 2.4 페이지
`/`, `/recipes`(필터 디렉터리), `/recipes/[slug]`, `/tools`, `/tools/ai-cost-calculator`, `/tools/cron-kst`, `/about`, `/contact`, `/privacy`, `/terms`, `/404`, `/robots.txt`.

`/recipes` 필터는 그룹 내 OR, 그룹 간 AND다. URL은 `?tool=…&level=…&goal=…&q=…` 형식이며 화이트리스트로 검증한다. 전체 카드를 서버에서 렌더하고 `data-*` 속성으로 `hidden`을 토글하므로 JS가 없어도 전체 목록이 보인다.

### 2.5 무료 미니 툴
- **AI 비용 계산기**: `src/lib/cost.ts` + `src/data/ai-pricing.json`. 모든 가격은 `sourceUrl`과 `verifiedAt`을 가지며, 공식 페이지에서 확인하지 못한 모델은 넣지 않는다. 환율은 사용자 입력(기본 1,400원), 외부 API 호출 없음.
- **Cron 변환기**: `src/lib/cron.ts`. KST→UTC 변환, 날짜 넘어감 시 요일 이동, monthly+날짜 넘어감은 경고와 대안 제시, 역방향 설명(`explainUtcCron`), 다음 실행 5회 미리보기.
- 두 툴 모두 입력값을 브라우저 밖으로 보내지 않고, 사용법·FAQ·관련 레시피 링크를 본문에 둔다.

### 2.6 콘텐츠 안전 장치
`tests/content-safety.test.ts`가 모든 레시피를 스캔한다(이메일, 전화번호, API 키 패턴, 1호기 식별자, 개인 경로, `src/data/forbidden-words.json`). 실패하면 `npm test`가 깨지고 deploy 워크플로도 멈춘다. 체크리스트는 [CONTENT_CHECKLIST.md](./CONTENT_CHECKLIST.md).

### 2.7 GitHub Actions
- `deploy.yml`: push main + 수동. `npm ci → npm test → npm run check → build(SITE_ENV=production) → wrangler deploy`. Cloudflare 키가 없으면 배포만 건너뛰고 안내를 요약에 남긴다(`HAS_CF_TOKEN`). 설정값은 `vars.X || secrets.X`.
- `deploy-preview.yml`: 수동 전용. `SITE_ENV=preview`로 빌드하고 `deploy --name auto-recipe-preview`. 키가 없으면 초기에 실패시킨다.

### 2.8 검증
- `npm test`: filter, cron, cost, content-safety, indexing, site 가드.
- `npm run check`: 타입 오류 0.
- 프로덕션 빌드 점검(`SITE_ENV=production PUBLIC_SITE_URL=https://auto-recipe.test npm run build`): draft HTML에 `noindex, follow`와 광고 `ins` 없음, 사이트맵에 draft 없음, canonical·og:url·robots.txt가 같은 도메인.
- 기본 URL로 프로덕션 빌드 시 실패, `SITE_ENV=preview`는 전체 `noindex, nofollow`.
- 브라우저: 필터 OR/AND와 URL 복원, 비용 계산 수기 대조, `06:00 KST → 0 21 * * *`, 모바일 375px, 콘솔 에러 0.

## 3. Phase 2 개요: 자동 초안 PR 파이프라인

**목표**: 주 2회 해외 릴리즈·오픈소스 소식을 수집해 한국어 레시피 초안을 만들고, PR로 올려 운영자가 검수·merge한다.

- **구성**: GitHub Actions 스케줄(주 2회, 정각 회피) + Gemini. 흐름은 해외 릴리즈/오픈소스 수집 → 한국어 초안 생성 → PR 생성(`peter-evans/create-pull-request` 등).
- **배포 연결**: 봇이 `GITHUB_TOKEN`으로 `main`에 push하면 다른 워크플로가 트리거되지 않는다. 그래서 PR로만 올리고, 운영자가 merge하면 사용자 push가 되어 `deploy.yml`이 정상 트리거된다. 수집·생성 워크플로는 `deploy.yml`과 분리한다.
- **원칙 4 (Gemini 클라이언트)**: 1호기 `scripts/ai/gemini.ts`를 이식한다. 호출 스로틀, 재시도(백오프), **429 연속 3회면 중단**, 실행 시간 예산(time budget)을 둔다. 중단 사유는 실행 리포트에 남긴다.
- **원칙 8 (변경 감지 해시)**: 해시는 **원천(raw source) 필드만**으로 계산한다. 분류 규칙이나 프롬프트를 바꿔도 해시가 변하지 않아야 불필요한 AI 재가공이 생기지 않는다.
- **원칙 3 (grounding 검사)**: AI는 서술만 맡고, 숫자·버전·가격·URL은 원천 필드에서 가져온다. 초안에 원문에 없는 숫자가 나오면 해당 초안을 제외하거나 PR 생성을 차단한다.
- **초안 상태**: 자동 생성물은 항상 `reviewStatus: draft`다. `verified` 전환은 운영자만 한다. 콘텐츠 안전 테스트는 PR에서도 돈다.
- **분류 확정**: 씨앗 7개 + 자동 초안이 쌓이면 `npm run content:report`로 태그 분포를 집계해 taxonomy를 확정한다. 빈 칩은 정리한다.
- **운영 주의**: 스케줄은 60일 무활동이면 꺼지므로 heartbeat가 필요하다. 비공개 저장소의 Actions 무료 시간을 고려해 실행 시간 예산을 둔다.

## 4. Phase 3 개요: 수익화

- **유료 스타터 키트 배너**: 검수된 레시피의 설정 파일 묶음을 유료 키트로 판매하는 배너를 레시피 하단·툴 페이지에 둔다. 광고와 겹치지 않게 배치한다.
- **제휴 링크 채우기**: `src/data/affiliates.json`의 빈 링크를 실제 제휴 링크로 채운다. 링크가 채워진 항목만 `AffiliateBox`가 렌더되며 "제휴 링크 포함" 고지와 `rel="sponsored nofollow noopener"`를 유지한다.
- 애드센스 승인 후 `PUBLIC_ADSENSE_CLIENT`와 슬롯 ID를 등록하고 `public/ads.txt`를 교체한다. 광고는 verified 페이지에만 노출한다.

## 5. 운영 절차 요약

1. 운영자가 GitHub private 저장소를 만들고 push한다.
2. Secrets/Variables를 등록한다(README 참고).
3. 씨앗 레시피를 검수해 `verified`로 전환한다.
4. 도메인을 연결하고 `PUBLIC_SITE_URL`을 실제 도메인으로 설정한다.
