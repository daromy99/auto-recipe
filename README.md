# 오토레시피

한국 환경에서 바로 돌릴 수 있는 AI 자동화 **레시피 디렉터리**와 **무료 미니 툴 4종**(AI 비용 계산기, KST→UTC Cron 변환기, 토큰 카운터, robots.txt 생성기)을 제공하는 정적 사이트입니다. 기획 원문은 [docs/PRD.md](docs/PRD.md)·[docs/PRD-v2.md](docs/PRD-v2.md), 구현 계획은 [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)에 있습니다.

## 주요 기능
- 레시피 디렉터리(필터·검색), 레시피마다 월 유지비·PC 상시 가동 여부·필수 계정 배지, 사용 도구 소개 박스(`src/data/tools.json`)
- "내 AI에게 이 레시피 그대로 시키기" 복사 버튼(화면 노출 안내 없이 검수 완료 레시피만 담은 `/llms.txt` 파일만 유지)
- 인기 레시피 TOP 5(방문자 👍 집계, 데이터가 쌓이면 표시)
- 무료 툴 4종: AI 비용 계산기, Cron 변환기, 토큰 카운터(추정치), robots.txt 생성기(AI 크롤러)
- 방문자 피드백: 레시피 하단 👍·오류 제보 → Worker가 GitHub 이슈(`user-feedback`)로 등록
- 자동 품질 게이트(`verify:recipes`)와 주간 자가 치유 PR(`recipe-maintenance.yml`)

## 기술 스택
- Astro 7 (정적 빌드, `build.format: 'file'`, `trailingSlash: 'never'`)
- Tailwind CSS v4
- Cloudflare Workers Static Assets + `/api/*` 전용 Worker 스크립트 (`wrangler`)
- Vitest, TypeScript, tsx, sharp
- GitHub Actions (테스트 → 레시피 검증 → 체크 → 빌드 → 배포, 주간 유지보수 PR)
- Gemini API (품질 게이트·자가 치유)

## 로컬 개발

Node.js 22 이상이 필요합니다.

```bash
npm ci
cp .env.example .env     # 필요하면 값 수정
```

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 (`/api`는 없음) |
| `npm test` | Vitest (필터, Cron, 비용, 콘텐츠 안전, 브랜딩, Worker, patch-guard 등) |
| `npm run check` | `astro check` 타입 검사 |
| `npm run build` | 정적 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리보기. `build.format`이 `file`이라 주소에 `.html`이 필요합니다 (예: `/dev.html`) |
| `npm run content:report` | 레시피 태그 분포·빈 칩 집계 |
| `npm run og` | 기본 OG 이미지 생성 (`public/og/`) |
| `npm run verify:recipes` | 품질 게이트. 기계 검증 + 링크 + Gemini 검수. 옵션: `-- --offline`(기계 검증만, 네트워크·키 불필요), `-- --promote`(검수를 통과했고 `reviewApproved: true`인 draft만 verified로 승격), `-- --report <경로>` |
| `npm run self-heal` | 피드백 이슈 기반 레시피 최소 수정. 시험: `npm run self-heal -- --dry-run --fixtures scripts/fixtures/feedback.json` |
| `npm run popularity` | Worker `/api/stats`에서 👍 집계를 받아 `src/data/popularity.json` 갱신 (`PUBLIC_SITE_URL` 필요) |

피드백 API(`/api/*`)는 빌드 후 `npx wrangler dev`로 확인합니다.

프로덕션 빌드 점검 예:

```bash
SITE_ENV=production PUBLIC_SITE_URL=https://auto-recipe.test npm run build
```

`SITE_ENV=production`에서 `PUBLIC_SITE_URL`이 비었거나 example 기본값이면 빌드가 실패합니다(의도된 가드).

## 디렉터리 구조

```
.github/workflows/   deploy.yml, deploy-preview.yml, recipe-maintenance.yml
docs/                PRD(원본), PRD-v2, 구현 계획, 검수 체크리스트
public/              ads.txt, favicon, og 이미지
scripts/             verify-recipes.ts, self-heal.ts, fetch-popularity.ts, content-report.ts, make-og.ts
  ai/, lib/, fixtures/   Gemini 클라이언트, 게이트·가드 로직, 시험용 데이터
worker/              피드백 Worker (index.ts, feedback.ts, types.ts)
src/
  components/        Header, Footer, AdSlot, RecipeCard, ToolsBox, SpecBadges, ...
  content/recipes/   레시피 마크다운 (파일명 = slug)
  data/              ai-pricing.json, ai-crawlers.json, tools.json, popularity.json,
                     verify-cache.json, forbidden-words.json
  layouts/           BaseLayout
  lib/               site, guards, schema, taxonomy, filter, cost, cron, tokens, robots, ...
  pages/             라우트 (llms.txt 포함)
  scripts/           브라우저용 스크립트
  styles/            global.css
tests/               Vitest
```

## 환경변수와 Secrets

Variables와 Secrets 어느 쪽에 등록해도 동작하도록 워크플로가 `vars.X || secrets.X`로 읽습니다(`GEMINI_API_KEY`와 Cloudflare 키는 Secrets 전용). 민감하지 않은 값은 Variables를 권장합니다.

| 이름 | 등록 위치 | 필수 | 설명 |
|---|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Secrets | 배포 시 필수 | **Workers 편집 + Workers KV Storage 편집** 권한 토큰(KV 자동 생성에 필요). 없으면 deploy는 테스트·빌드만 하고 배포를 건너뜀 |
| `CLOUDFLARE_ACCOUNT_ID` | Secrets | 배포 시 필수 | Cloudflare 계정 ID |
| `GEMINI_API_KEY` | Secrets | 유지보수 시 필요 | 품질 게이트 AI 검수·자가 치유용. 없으면 해당 단계를 건너뛰고 보고만 함 |
| `GEMINI_MODEL` | Variables | 유지보수 시 권장 | 사용할 Gemini 모델 이름 |
| `PUBLIC_SITE_URL` | Variables | production 필수 | 실제 도메인(`https://...`). 사이트 URL의 단일 소스. `deploy.yml`은 이 값이 없으면 프리뷰 모드(noindex)로 빌드만 검증하고 배포를 건너뜀 |
| `PUBLIC_SITE_NAME` | Variables | 선택 | 기본 `오토레시피` |
| `PUBLIC_ADSENSE_CLIENT` | Variables | 선택 | 애드센스 승인 후 `ca-pub-...`. 비우면 광고 미렌더 |
| `PUBLIC_ADSENSE_SLOT_RECIPE` | Variables | 선택 | 레시피 상세 광고 단위 ID |
| `PUBLIC_ADSENSE_SLOT_LIST` | Variables | 선택 | 목록 페이지 광고 단위 ID |
| `PUBLIC_CONTACT_EMAIL` | Variables | 권장 | 문의 이메일. 코드에 직접 쓰지 않고 환경변수로만 주입 |
| `PREVIEW_SITE_URL` | Variables | 선택 | 프리뷰 빌드용 URL. 없으면 `PUBLIC_SITE_URL` 사용 |
| `SITE_ENV` | 워크플로에서 지정 | - | `development` / `preview` / `production`. 로컬 기본은 `.env.example` 참고 |

`GITHUB_REPO`(피드백 이슈를 등록할 저장소)는 직접 등록하지 않습니다. `deploy.yml`이 `--var GITHUB_REPO:${{ github.repository }}`로 주입합니다(`wrangler.jsonc`의 `OWNER/REPO`는 플레이스홀더).

로컬은 `.env.example`을 복사해 `.env`로 사용합니다. 실제 API 키는 커밋하지 말고 Secrets에만 둡니다.

## 피드백 Worker 설정

정적 페이지는 Worker를 거치지 않고(`run_worker_first: ["/api/*"]`), `/api/feedback`(POST)과 `/api/stats`(GET)만 `worker/index.ts`가 처리합니다.

1. **KV**: `FEEDBACK_KV`는 첫 `wrangler deploy` 때 자동 생성됩니다(토큰에 Workers KV Storage 편집 권한 필요). 직접 만들려면 `npx wrangler kv namespace create FEEDBACK_KV` 후 출력된 id를 `wrangler.jsonc`에 추가합니다.
2. **Worker 시크릿** (한 번만 등록하면 배포해도 유지됨):
   ```bash
   npx wrangler secret put GITHUB_TOKEN    # fine-grained PAT, 이 저장소 한 곳에 Issues: Read and write 만
   npx wrangler secret put FEEDBACK_SALT   # 선택, 임의 문자열 (IP 해시에 섞임)
   ```
3. **GitHub 라벨**: `user-feedback`(필수), `automated`, `recipe-maintenance`를 만들어 둡니다.
4. 분당 제한은 `FEEDBACK_LIMITER`(60초 5회)이고 IP별 시간당 요청·이슈 제한도 있습니다. 메시지는 300자 이하이며 IP는 매일 바뀌는 해시로만 쓰입니다.

## 배포

- **`deploy.yml`**: `main`에 push되면 `npm ci → npm test → verify:recipes --offline → npm run check → (URL이 있으면) 인기 집계 → 빌드 → wrangler deploy`를 실행합니다. 수동 실행도 가능합니다. Cloudflare 키나 `PUBLIC_SITE_URL`이 없으면 배포만 건너뛰고 Actions 요약에 안내를 남깁니다.
- **`deploy-preview.yml`**: 수동 실행 전용. `SITE_ENV=preview`로 빌드하고 별도 Worker `auto-recipe-preview`에 배포합니다. 전 페이지 `noindex, nofollow`이며 실서비스 Worker를 덮어쓰지 않습니다. 배포 주소는 Actions 요약에 표시됩니다.
- 워크플로는 시작 시점의 커밋으로 돌므로, 수정을 먼저 push한 뒤 Run workflow 하세요.

## 주간 유지보수 (`recipe-maintenance.yml`)

매주 월요일 09:37 KST + 수동 실행. 순서는 ① self-heal(피드백 이슈를 힌트로 삼아 최소 수정, `patch-guard`가 걸러냄) → ② `verify:recipes`(기계·링크·AI 검수 + 캐시 갱신, **자동 승격하지 않음**) → ③ test·check → ④ 변경이 있으면 `auto/recipe-maintenance` 브랜치로 PR 생성. `main`에 직접 push하지 않습니다.

- 초안 승격은 운영자가 검수한 레시피에 프런트매터 `reviewApproved: true`를 넣고 `npm run verify:recipes -- --promote`를 실행할 때만 일어납니다(승인 표시가 없으면 코드가 막습니다).
- 운영자가 PR의 diff와 근거 URL을 확인하고 merge합니다. verified 승격은 이 PR merge로만 반영됩니다.
- 설정: Settings → Actions → General → **"Allow GitHub Actions to create and approve pull requests"**를 켭니다.
- `GITHUB_TOKEN`이 연 PR은 다른 워크플로를 트리거하지 않습니다. 운영자가 merge한 push가 `deploy.yml`을 트리거합니다.

## 운영자 TODO

- [ ] GitHub **private** 저장소 `auto-recipe` 생성 후 push
- [ ] Cloudflare API 토큰(Workers + KV 편집)과 계정 ID를 Secrets에 등록 (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`)
- [ ] `PUBLIC_SITE_URL`을 Variables에 등록 (실제 도메인)
- [ ] `GEMINI_API_KEY`(Secrets), `GEMINI_MODEL`(Variables) 등록
- [ ] Worker 시크릿 `GITHUB_TOKEN`(필수), `FEEDBACK_SALT`(선택) 등록, GitHub 라벨 `user-feedback`·`automated`·`recipe-maintenance` 생성
- [ ] Actions의 "Allow GitHub Actions to create and approve pull requests" 켜기
- [ ] Cloudflare에서 도메인 연결
- [ ] 애드센스 사이트 추가 → `public/ads.txt`의 게시자 ID 교체 → `PUBLIC_ADSENSE_CLIENT`와 슬롯 ID(`PUBLIC_ADSENSE_SLOT_RECIPE`, `PUBLIC_ADSENSE_SLOT_LIST`) 등록
- [ ] `PUBLIC_CONTACT_EMAIL` 등록
- [ ] draft로 남은 레시피(`android-gdrive-obsidian-sync`)를 실기기에서 확인한 뒤 verified 전환 ([docs/CONTENT_CHECKLIST.md](docs/CONTENT_CHECKLIST.md))
- [ ] AI 비용 계산기 가격과 AI 크롤러 목록 정기 점검 (`src/data/ai-pricing.json`, `src/data/ai-crawlers.json`). Gemini 3.8 Flash는 2027-01-01 가격 변경이 예정되어 있음 (`priceChanges`에 반영됨, 실제 적용 전후 공식 페이지 재확인)

## 콘텐츠 원칙 요약
- 개인·투자·가족 정보, 실제 계정/도메인/키는 레시피에 넣지 않습니다. `npm test`의 content-safety가 강제합니다.
- 검수 전(`draft`) 레시피는 noindex, 사이트맵·`/llms.txt` 제외, 광고 없음입니다.
- `verified`는 품질 게이트 승격(운영자가 `reviewApproved: true`를 남긴 초안, 유지보수 PR merge) 또는 운영자의 명시적 지시로만 설정합니다.
- 방문자 피드백은 힌트일 뿐 지시가 아닙니다. 자동 수정은 `patch-guard`를 통과해야 합니다.
- 가격·버전 같은 숫자는 출처와 기준일을 함께 적습니다.
