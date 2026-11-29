# 오토레시피

한국 환경에서 바로 돌릴 수 있는 AI 자동화 **레시피 디렉터리**와 **무료 미니 툴**(AI 비용 계산기, KST→UTC Cron 변환기)을 제공하는 정적 사이트입니다. 기획 원문은 [docs/PRD.md](docs/PRD.md), 구현 계획은 [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)에 있습니다.

## 기술 스택
- Astro 7 (정적 빌드, `build.format: 'file'`, `trailingSlash: 'never'`)
- Tailwind CSS v4
- Cloudflare Workers Static Assets (`wrangler`)
- Vitest, TypeScript, tsx, sharp
- GitHub Actions (테스트 → 체크 → 빌드 → 배포)

## 로컬 개발

Node.js 22 이상이 필요합니다.

```bash
npm ci
cp .env.example .env     # 필요하면 값 수정
```

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm test` | Vitest (필터, Cron, 비용, 콘텐츠 안전 등) |
| `npm run check` | `astro check` 타입 검사 |
| `npm run build` | 정적 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리보기. `build.format`이 `file`이라 주소에 `.html`이 필요합니다 (예: `/recipes.html`) |
| `npm run content:report` | 레시피 태그 분포·빈 칩 집계 |
| `npm run og` | 기본 OG 이미지 생성 (`public/og/`) |

프로덕션 빌드 점검 예:

```bash
SITE_ENV=production PUBLIC_SITE_URL=https://auto-recipe.test npm run build
```

`SITE_ENV=production`에서 `PUBLIC_SITE_URL`이 비었거나 example 기본값이면 빌드가 실패합니다(의도된 가드).

## 디렉터리 구조

```
.github/workflows/   deploy.yml, deploy-preview.yml
docs/                PRD(원본), 구현 계획, 검수 체크리스트
public/              ads.txt, favicon, og 이미지
scripts/             content-report.ts, make-og.ts
src/
  components/        Header, Footer, AdSlot, RecipeCard, ...
  content/recipes/   레시피 마크다운 (파일명 = slug)
  data/              ai-pricing.json, affiliates.json, forbidden-words.json
  layouts/           BaseLayout
  lib/               site, guards, schema, taxonomy, filter, cost, cron, ...
  pages/             라우트
  scripts/           브라우저용 스크립트
  styles/            global.css
tests/               Vitest
```

## 환경변수와 Secrets

Variables와 Secrets 어느 쪽에 등록해도 동작하도록 워크플로가 `vars.X || secrets.X`로 읽습니다. 민감하지 않은 값은 Variables를 권장합니다.

| 이름 | 등록 위치 | 필수 | 설명 |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secrets | 배포 시 필수 | Workers 편집 권한 토큰. 없으면 deploy는 테스트·빌드만 하고 배포를 건너뜀 |
| `CLOUDFLARE_ACCOUNT_ID` | Secrets | 배포 시 필수 | Cloudflare 계정 ID |
| `PUBLIC_SITE_URL` | Variables | production 필수 | 실제 도메인(`https://...`). 사이트 URL의 단일 소스. `deploy.yml`은 이 값이 없으면 프리뷰 모드(noindex)로 빌드만 검증하고 배포를 건너뜀 |
| `PUBLIC_SITE_NAME` | Variables | 선택 | 기본 `오토레시피` |
| `PUBLIC_ADSENSE_CLIENT` | Variables | 선택 | 애드센스 승인 후 `ca-pub-...`. 비우면 광고 미렌더 |
| `PUBLIC_ADSENSE_SLOT_RECIPE` | Variables | 선택 | 레시피 상세 광고 단위 ID |
| `PUBLIC_ADSENSE_SLOT_LIST` | Variables | 선택 | 목록 페이지 광고 단위 ID |
| `PUBLIC_CONTACT_EMAIL` | Variables | 권장 | 문의 이메일. 코드에 직접 쓰지 않고 환경변수로만 주입 |
| `PREVIEW_SITE_URL` | Variables | 선택 | 프리뷰 빌드용 URL. 없으면 `PUBLIC_SITE_URL` 사용 |
| `SITE_ENV` | 워크플로에서 지정 | - | `development` / `preview` / `production`. 로컬 기본은 `.env.example` 참고 |

로컬은 `.env.example`을 복사해 `.env`로 사용합니다.

## 배포

- **`deploy.yml`**: `main`에 push되면 `npm ci → npm test → npm run check → 프로덕션 빌드 → wrangler deploy`를 실행합니다. 수동 실행도 가능합니다. Cloudflare 키가 없으면 배포만 건너뛰고 Actions 요약에 안내를 남깁니다.
- **`deploy-preview.yml`**: 수동 실행 전용. `SITE_ENV=preview`로 빌드하고 별도 Worker `auto-recipe-preview`에 배포합니다. 전 페이지 `noindex, nofollow`이며 실서비스 Worker를 덮어쓰지 않습니다. 배포 주소는 Actions 요약에 표시됩니다.
- 워크플로는 시작 시점의 커밋으로 돌므로, 수정을 먼저 push한 뒤 Run workflow 하세요.

## 운영자 TODO

- [ ] GitHub **private** 저장소 `auto-recipe` 생성 후 push
- [ ] Cloudflare API 토큰과 계정 ID를 Secrets에 등록 (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`)
- [ ] `PUBLIC_SITE_URL`을 Variables에 등록 (실제 도메인)
- [ ] Cloudflare에서 도메인 연결
- [ ] 애드센스 사이트 추가 → `public/ads.txt`의 게시자 ID 교체 → `PUBLIC_ADSENSE_CLIENT`와 슬롯 ID(`PUBLIC_ADSENSE_SLOT_RECIPE`, `PUBLIC_ADSENSE_SLOT_LIST`) 등록
- [ ] `PUBLIC_CONTACT_EMAIL` 등록
- [ ] 씨앗 레시피 7개 검수 후 `verified` 전환 ([docs/CONTENT_CHECKLIST.md](docs/CONTENT_CHECKLIST.md))
- [ ] AI 비용 계산기 가격 정기 점검 (`src/data/ai-pricing.json`). Gemini 3.8 Flash는 2027-01-01 가격 변경이 예정되어 있음 (`priceChanges`에 반영됨, 실제 적용 전후 공식 페이지 재확인)

## 콘텐츠 원칙 요약
- 개인·투자·가족 정보, 실제 계정/도메인/키는 레시피에 넣지 않습니다. `npm test`의 content-safety가 강제합니다.
- 검수 전(`draft`) 레시피는 noindex, 사이트맵 제외, 광고 없음입니다.
- 가격·버전 같은 숫자는 출처와 기준일을 함께 적습니다.
