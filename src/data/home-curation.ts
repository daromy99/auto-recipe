// 홈 '이번 주 추천' 편집 목록(한국어 slug). 도구 세팅 글이 1번에 오지 않게 사람이 고른다.
// 영어 홈은 이 중 영어 가이드가 있는 것만 쓴다(지금은 2·3·4번 = 3편).
// 2026-12-18: 연말정산 시즌(2027년 1~2월 정산)이라 누락 공제 점검표를 1번에 올렸다.
//   영어판이 없는 ai-message-reply-drafts 자리를 바꿔 영어 홈 3편은 그대로다. 시즌이 끝나면 되돌린다.
export const HOME_PICKS = [
  'yearend-tax-2026-missed-deduction-checklist',
  'ai-household-budget-table',
  'ai-weekly-plan-table',
  'ai-reading-notes-template',
] as const;
