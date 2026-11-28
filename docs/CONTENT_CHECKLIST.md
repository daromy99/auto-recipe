# 레시피 검수 체크리스트

레시피를 `reviewStatus: verified`로 바꾸기 전에 모든 항목을 확인한다. AI 초안은 사람이 읽고 실행해 보기 전까지 draft다.

## 1. 절대 원칙 (기획서)
- [ ] **개인·투자·가족 정보가 없다.** 투자 종목·수익률·자산, 가족 관련 서술, 운영자 개인 사정이 본문·예시·설명에 없다.
- [ ] 실제 도메인, 계정 ID, 저장소 이름, 이메일, 전화번호가 없다. 예시는 `example.com`, `your-account`, `YOUR_API_KEY` 같은 플레이스홀더만 쓴다.
- [ ] API 키·토큰이 없다(`AIza`, `sk-ant-`, `ghp_`, `github_pat_`, Cloudflare 토큰 형태 포함).
- [ ] 개인 경로(`C:\Users\<이름>` 등)가 없다. 필요하면 `C:\Users\<사용자>`처럼 플레이스홀더로 쓴다.
- [ ] 1호기(혜택레이더)의 실제 도메인·계정 식별자를 노출하지 않는다.

## 2. 정확성
- [ ] 본문의 **코드·설정 파일을 실제로 실행해 확인했다.** 확인하지 못한 부분은 "검증 필요"로 표시했거나 삭제했다.
- [ ] 숫자·버전·가격에는 **출처 링크와 기준일**이 있다(예: "2026-11 기준, 공식 가격 페이지").
- [ ] 기억이나 추정에 의존한 수치가 없다.
- [ ] **제목과 description에 근거 없는 수치**(예: "토큰 80% 절약")가 없다.
- [ ] 고정 섹션 7개(① 한눈에 요약 ~ ⑦ 비용)가 모두 있고 내용이 비어 있지 않다.
- [ ] `description`이 160자 이하이고 `updatedAt`이 최신이다.
- [ ] 제휴 링크가 있으면 `affiliates` 키로만 참조하고 "제휴 링크 포함" 고지가 노출된다.

## 3. 자동 검사 (`npm test`)
- 금지어 목록은 `src/data/forbidden-words.json`에 있다(`words`는 부분 문자열, `asciiWords`는 단어 경계, `allow`는 오탐 방지 허용 구절).
- `tests/content-safety.test.ts`(content-safety)가 모든 `src/content/recipes/*.md`를 스캔한다. 금지 패턴이 하나라도 있으면 `npm test`가 실패하고, 이는 `deploy.yml`의 배포 차단으로 이어진다.
- 오탐이면 본문을 고치거나 `allow`에 구절을 추가한다. 테스트를 우회하지 않는다.

## 4. verified 전환 절차
1. 위 체크리스트를 모두 통과시킨다.
2. frontmatter를 수정한다.

   ```yaml
   reviewStatus: verified
   verifiedAt: 2026-12-01   # YYYY-MM-DD, 검수한 날짜
   ```

   `verified`인데 `verifiedAt`이 없으면 스키마 검증에서 실패한다.
3. `npm test`와 `npm run check`를 통과시킨다.
4. push한다(`main`에 push되면 `deploy.yml`이 배포).
5. 배포 후 확인한다.
   - [ ] 해당 페이지가 `sitemap-*.xml`에 포함된다.
   - [ ] 페이지에 `noindex`가 없다.
   - [ ] 광고 슬롯이 노출된다(애드센스 설정 후).
   - [ ] 상단 배지가 "검수 완료 · YYYY.MM.DD"로 표시된다.
6. 분류(tools/level/goals)가 바뀌면 `npm run content:report`로 칩 집계를 확인한다.

## 5. 정기 점검
- 가격·버전·API 변경이 잦은 레시피는 분기마다 다시 확인하고 `updatedAt`과 `verifiedAt`을 갱신한다.
- `src/data/ai-pricing.json`의 모든 항목은 `sourceUrl`과 `verifiedAt`을 유지한다.
