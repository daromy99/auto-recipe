# CLAUDE.md — 오토레시피 (auto-recipe)

Astro 7 정적 사이트(Cloudflare Workers Static Assets). 한국 환경용 AI 자동화 레시피 + 무료 툴 2종. 원본 기획서는 `docs/PRD.md`(수정 금지), 구현 결정은 `docs/IMPLEMENTATION_PLAN.md`.

## 절대 원칙 (콘텐츠 안전)
- 레시피·페이지·코드·문서에 **개인·투자·가족 정보**, 실제 도메인·계정 ID·API 키·이메일·전화번호·개인 경로(`C:\Users\<이름>`)를 넣지 않는다. 예시는 플레이스홀더만 쓴다.
- 이 규칙은 `tests/content-safety.test.ts`와 `src/data/forbidden-words.json`이 강제한다. 테스트를 약화하거나 우회하지 않는다.
- 검수 체크리스트: `docs/CONTENT_CHECKLIST.md`.

## noindex / 광고 규칙
- `reviewStatus !== 'verified'`인 레시피는 `noindex, follow`, 사이트맵 제외, **AdSlot 렌더 금지**, "초안" 배지.
- `SITE_ENV !== 'production'`이면 전 페이지 `noindex, nofollow`.
- `verified`에는 `verifiedAt: YYYY-MM-DD`가 필수다. AI가 `verified`로 바꾸지 않는다(운영자 검수 후에만).
- 광고는 Auto ads를 쓰지 않고 `AdSlot`만 쓴다(CLS 방지 min-height).

## 사이트 URL
- `PUBLIC_SITE_URL`이 **단일 소스**다(`src/lib/site.ts`의 `SITE_URL`, `absoluteUrl()`). 도메인 하드코딩 금지.
- `SITE_ENV=production`에서 미설정/example이면 빌드가 실패한다(`src/lib/guards.ts`). 이 가드를 제거하지 않는다.
- 이메일은 `PUBLIC_CONTACT_EMAIL`로만 주입한다.

## 가격·숫자 원천 원칙
- 가격·버전·수치는 기억으로 쓰지 않는다. `src/data/ai-pricing.json`의 모든 항목은 `sourceUrl` + `verifiedAt`을 가진다. 공식 페이지로 확인하지 못한 모델은 넣지 않는다.
- 제목·description에 근거 없는 수치를 쓰지 않는다. 본문 숫자는 출처와 기준일을 병기한다.
- 가격 변경 예정은 `priceChanges`에 기록한다(예: Gemini 3.8 Flash 2027-01-01).

## 레시피 frontmatter 규칙
- 위치 `src/content/recipes/<slug>.md`. **slug = 파일명 = ASCII 고정**(제목이 바뀌어도 URL 유지).
- frontmatter는 **flat YAML**(중첩 객체 없음): title, description(≤160자), tools[], level, goals[], reviewStatus, verifiedAt?, updatedAt, estimatedMinutes?, prerequisites[], affiliates[], featured.
- taxonomy 값은 `src/lib/taxonomy.ts`의 enum만 사용(tools: claude-code, gemini, obsidian, github-actions, cloudflare, public-data / level: copy10, setup, pipeline / goals: website, docs-notes, collect-summarize, zero-cost). 잠정이며 `npm run content:report` 집계 후 확정.
- 본문 고정 섹션: ① 한눈에 요약 ② 준비물 ③ 폴더 구조 ④ 복붙 설정 파일 ⑤ 단계 ⑥ 자주 나는 에러·해결 ⑦ 비용.
- 제휴 링크는 `affiliates` 키로만 참조(`src/data/affiliates.json`), 비어 있으면 렌더하지 않는다.

## 명령
- `npm run dev` / `npm test` / `npm run check` / `npm run build` / `npm run preview` / `npm run content:report` / `npm run og`
- `build.format: 'file'`이므로 preview에서는 `.html` 주소로 접근한다(`/recipes.html`).
- 변경 후에는 `npm test`와 `npm run check`를 통과시킨다. 프로덕션 점검: `SITE_ENV=production PUBLIC_SITE_URL=https://auto-recipe.test npm run build`.

## Windows 팁
- PowerShell 출력에서 한글이 깨져 보여도 파일이 깨진 것이 아닐 수 있다. 한글 내용은 Read 도구로 확인한다.
- `.gitattributes`로 LF를 고정한다(`* text=auto eol=lf`). CRLF를 섞지 않는다.
- 파일은 UTF-8로 저장한다.

## 참고 폴더와 작업 방식
- 1호기 `C:\Project\benefit-radar`는 **읽기 전용 참고**다. 수정하지 않는다.
- 계획·검증은 상위 모델이, 구현은 Sonnet 서브에이전트가 맡는다. 위임 후에는 반드시 직접 `npm test`, `npm run check`, 빌드, 브라우저로 검증한다.
- 파일 소유 범위를 나눠 병렬 작업 시 서로의 영역(`src/` vs `docs/`·`.github/`)을 건드리지 않는다.
- GitHub 원격 생성·push·Cloudflare 배포는 운영자 확인 후에만 한다.
- Phase 2(자동 초안 PR, Gemini)는 PR로만 올리고 초안은 항상 `draft`다.
