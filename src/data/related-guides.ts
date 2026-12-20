// 입문 가이드(verified 44편) 사이의 주제 기반 내부 링크.
//
// 도구 태그가 같은 글(relatedRecipes)만으로는 "영수증 정리 → 가계부", "카드 알림 → 카드 혜택 규칙"처럼
// 실제로 이어 읽는 흐름이 드러나지 않는다. 서치콘솔에서 노출은 있는데 클릭이 없는 글들이
// 서로를 받쳐 주도록, 주제가 이어지는 짝과 그 이유(앵커 문장)를 여기에 고정한다.
//
// - slug 는 src/content/recipes 의 파일명(= URL)과 같다.
// - reason 은 링크 옆에 붙는 한 줄 설명이다(앵커 텍스트는 글 제목).
// - 새 가이드를 넣으면 tests/seo-internal-links.test.ts 가 짝이 2개 이상인지 검사한다.

export interface CuratedRelated {
  slug: string;
  reason: string;
}

/** 한국어 입문 가이드 기준 짝. 영어 가이드는 같은 slug 의 영어 본문이 있으면 그쪽으로 연결된다. */
export const RELATED_GUIDES: Record<string, CuratedRelated[]> = {
  'ai-about-me-one-page': [
    { slug: 'ai-persona-tone-assistant', reason: '소개글에 이어 말투·지침까지 정하면 AI 답변이 내 문장처럼 바뀝니다.' },
    { slug: 'ai-message-reply-drafts', reason: '내 소개와 상황을 넣어 두면 메일·메시지 답장 초안이 훨씬 정확해집니다.' },
    { slug: 'ai-widget-startpage-tweaks', reason: '정리한 소개글을 시작 페이지에 띄워 두는 방법으로 이어집니다.' },
  ],
  'ai-persona-tone-assistant': [
    { slug: 'english-conversation-roleplay', reason: '정해 둔 역할·말투 지침을 영어 상황극 선생님에게 적용해 볼 수 있습니다.' },
    { slug: 'ai-about-me-one-page', reason: 'AI에게 알려 줄 내 정보를 한 장으로 먼저 정리해 두면 좋습니다.' },
    { slug: 'work-yearend-report-2026', reason: '정해 둔 말투로 보고서 초안과 메일을 함께 다듬는 방법으로 이어집니다.' },
  ],
  'ai-message-reply-drafts': [
    { slug: 'ai-persona-tone-assistant', reason: '답장 문체를 고정하려면 말투 지침서를 먼저 만들어 두세요.' },
    { slug: 'markdown-gemini-sns-drafts', reason: '메일 답장뿐 아니라 게시글 초안까지 같은 방식으로 만들 수 있습니다.' },
    { slug: 'work-email-tone-three-versions', reason: '같은 내용을 정중·표준·간결 세 톤으로 나란히 써 보고 고르는 방법으로 이어집니다.' },
  ],
  'ai-household-budget-table': [
    { slug: 'ai-receipt-memo-cleanup', reason: '영수증·결제 메모를 먼저 정리해 두면 표에 붙여 넣을 값이 줄어듭니다.' },
    { slug: 'household-budget-2027-12-month-plan', reason: '한 달 표를 열두 달로 늘려 새해 예산표까지 만드는 다음 단계입니다.' },
    { slug: 'gmail-receipts-apps-script-sheet', reason: '메일 영수증을 시트에 자동으로 쌓아 월 합계를 만들 수 있습니다.' },
  ],
  'ai-receipt-memo-cleanup': [
    { slug: 'ai-household-budget-table', reason: '정리한 결제 내역을 가계부 표로 바로 넘길 수 있습니다.' },
    { slug: 'gmail-receipts-apps-script-sheet', reason: '손으로 모으는 대신 메일 영수증을 자동으로 시트에 쌓는 방법입니다.' },
    { slug: 'subscription-autopay-check', reason: '결제 메모를 정리한 뒤 구독·자동결제를 한 번에 점검하는 방법입니다.' },
  ],
  'ai-weekly-plan-table': [
    { slug: 'newyear-goal-2027-weekly-plan', reason: '한 주 실행표를 새해 목표의 월간 마일스톤과 달성률 체크표로 이어 줍니다.' },
    { slug: 'annual-goal-2027-monthly-action-plan', reason: '한 주 계획을 열두 달 목표로 묶어 두는 방법으로 이어집니다.' },
    { slug: 'android-gdrive-obsidian-sync', reason: '계획과 노트를 폰에서도 같이 보려면 무료 동기화가 필요합니다.' },
  ],
  'ai-reading-notes-template': [
    { slug: 'english-conversation-roleplay', reason: '오늘의 영어 표현 5개를 한 장 노트로 쌓아 복습하는 방법입니다.' },
    { slug: 'study-cornell-lecture-notes', reason: '독서노트에 이어 수업 필기를 코넬식 단서·노트 표로 바꿔 복습하는 방법입니다.' },
    { slug: 'android-gdrive-obsidian-sync', reason: '노트를 폰과 PC에서 같이 보려면 무료 동기화 방법이 필요합니다.' },
  ],
  'ai-wallpaper-image-prompts': [
    { slug: 'ai-widget-startpage-tweaks', reason: '바탕화면에 이어 위젯·시작 페이지까지 맞추는 방법입니다.' },
    { slug: 'ai-about-me-one-page', reason: '화면에 띄울 소개 문구를 AI로 다듬는 가이드입니다.' },
    { slug: 'markdown-gemini-sns-drafts', reason: '만든 이미지를 알리는 글 초안을 쓰는 방법으로 이어집니다.' },
  ],
  'ai-widget-startpage-tweaks': [
    { slug: 'ai-wallpaper-image-prompts', reason: '바탕화면 그림부터 만들고 싶다면 이미지 프롬프트 가이드를 먼저 보세요.' },
    { slug: 'ai-weekly-plan-table', reason: '시작 페이지에 띄울 이번 주 계획을 표로 정리할 수 있습니다.' },
    { slug: 'ai-about-me-one-page', reason: '화면에 넣을 내 소개 문구를 AI로 정리하는 방법입니다.' },
  ],
  'android-gdrive-obsidian-sync': [
    { slug: 'ai-reading-notes-template', reason: '동기화한 노트에 어떤 형식으로 기록할지 정하는 가이드입니다.' },
    { slug: 'gmail-receipts-apps-script-sheet', reason: '구글 계정으로 메일 영수증을 시트에 모으는 방법도 같은 계정에서 시작합니다.' },
    { slug: 'ai-weekly-plan-table', reason: '노트에 흩어진 할 일을 한 주 표로 묶는 방법으로 이어집니다.' },
  ],
  'card-benefit-ai-rules': [
    { slug: 'macrodroid-card-alert-gmail', reason: '카드 결제 알림을 모으는 단계가 먼저 필요합니다.' },
    { slug: 'card-spending-ratio-check-2026', reason: '정해 둔 혜택 규칙이 소득공제 비율과 어떻게 맞물리는지 확인하는 가이드입니다.' },
    { slug: 'subscription-autopay-check', reason: '카드에 묶인 정기결제를 찾아 해지 후보를 가려내는 점검 가이드입니다.' },
  ],
  'gmail-receipts-apps-script-sheet': [
    { slug: 'macrodroid-card-alert-gmail', reason: '메일이 아니라 폰 알림부터 모으는 방법도 있습니다.' },
    { slug: 'card-benefit-ai-rules', reason: '모은 합계로 카드 실적·혜택 규칙을 정리하는 다음 단계입니다.' },
    { slug: 'ai-household-budget-table', reason: '시트 합계를 가계부 표로 옮기는 방법입니다.' },
  ],
  'macrodroid-card-alert-gmail': [
    { slug: 'card-benefit-ai-rules', reason: '모은 결제 내역으로 카드 실적·혜택을 판단하는 다음 단계입니다.' },
    { slug: 'gmail-receipts-apps-script-sheet', reason: '알림이 쌓인 메일을 시트로 자동 정리하는 방법입니다.' },
    { slug: 'ai-receipt-memo-cleanup', reason: '결제 메모를 AI로 정리하는 가이드와 함께 쓰면 좋습니다.' },
  ],
  'markdown-gemini-sns-drafts': [
    { slug: 'ai-persona-tone-assistant', reason: '글마다 말투가 흔들린다면 말투 지침서를 먼저 만드세요.' },
    { slug: 'ai-message-reply-drafts', reason: '짧은 답장 초안을 만드는 방법도 같은 방식입니다.' },
    { slug: 'ai-wallpaper-image-prompts', reason: '글에 쓸 이미지를 함께 만들고 싶다면 이 가이드로 이어집니다.' },
  ],
  'yearend-tax-2026-missed-deduction-checklist': [
    { slug: 'yearend-tax-2026-what-changed', reason: '올해 바뀐 항목만 먼저 훑고 싶다면 이 가이드가 짧습니다.' },
    { slug: 'card-benefit-ai-rules', reason: '카드 실적·혜택을 정리해 두면 소득공제 점검 때 덜 헷갈립니다.' },
    { slug: 'ai-household-budget-table', reason: '공제로 돌려받은 돈을 새해 가계부에 반영하는 방법으로 이어집니다.' },
  ],
  'yearend-tax-2026-what-changed': [
    { slug: 'yearend-tax-2026-missed-deduction-checklist', reason: '바뀐 항목을 확인했으면 전체 공제 누락 점검으로 이어가세요.' },
    { slug: 'card-spending-ratio-check-2026', reason: '카드 소득공제가 걸린 해라면 결제수단 비율 점검을 함께 보세요.' },
    { slug: 'ai-household-budget-table', reason: '환급금이 들어오면 새해 지출 표에 바로 넣어 볼 수 있습니다.' },
  ],
  'card-spending-ratio-check-2026': [
    { slug: 'yearend-tax-2026-missed-deduction-checklist', reason: '결제수단 비율을 봤다면 놓친 공제까지 한 번에 점검해 보세요.' },
    { slug: 'yearend-tax-2026-what-changed', reason: '올해 달라진 카드·기부 공제만 골라 확인하는 짧은 가이드입니다.' },
    { slug: 'card-benefit-ai-rules', reason: '공제율과 카드 혜택을 함께 따져 결제수단을 정하는 방법입니다.' },
  ],
  'household-budget-2027-12-month-plan': [
    { slug: 'ai-household-budget-table', reason: '한 달 지출 표를 먼저 만들어 두면 12개월 예산이 훨씬 빨리 채워집니다.' },
    { slug: 'newyear-goal-2027-weekly-plan', reason: '저축·절약 같은 새해 목표를 주간 실행표로 옮기는 방법입니다.' },
    { slug: 'seollal-2027-prep-plan', reason: '명절 지출을 2027 예산표에 넣어 설 준비 비용을 미리 잡아 두는 방법입니다.' },
  ],
  'annual-goal-2027-monthly-action-plan': [
    { slug: 'newyear-goal-2027-weekly-plan', reason: '월별 계획을 이번 주 요일별 실행표와 달성률 체크표로 옮기는 다음 단계입니다.' },
    { slug: 'holiday-leave-plan-2027', reason: '2027년 공휴일과 연차를 붙여 쉬는 날을 먼저 달력에 잡아 두면 월별 계획이 덜 밀립니다.' },
    { slug: 'ai-year-review-2026', reason: '올해를 결산해 2027 목표의 씨앗을 찾는 가이드와 함께 보면 좋습니다.' },
  ],
  'newyear-goal-2027-weekly-plan': [
    { slug: 'household-budget-2027-12-month-plan', reason: '돈이 걸린 목표가 있다면 새해 12개월 예산표와 함께 세우세요.' },
    { slug: 'holiday-leave-plan-2027', reason: '2027년 황금연휴를 미리 잡아 두면 주간 실행표에 쉬는 주를 비워 둘 수 있습니다.' },
    { slug: 'ai-year-review-2026', reason: '오늘의 내 기록으로 올해를 결산하면 2027 목표와 첫 행동을 더 구체적으로 정할 수 있습니다.' },
  ],
  'english-conversation-roleplay': [
    { slug: 'english-roleplay-10min-drill', reason: '상황극을 하루 10분 시간 틀로 매일 반복하는 연습으로 이어 갈 수 있습니다.' },
    { slug: 'winter-break-study-schedule', reason: '하루 영어 루틴의 말하기 시간을 방학 시간표와 함께 짜는 방법입니다.' },
    { slug: 'opic-mock-test-feedback', reason: '영어 상황극으로 입을 풀고 오픽 모의시험 답변 피드백으로 이어 갑니다.' },
  ],
  'holiday-leave-plan-2027': [
    { slug: 'ai-weekly-plan-table', reason: '황금연휴 전후의 준비 할 일을 요일별 주간 계획표로 옮기는 기본 가이드입니다.' },
    { slug: 'newyear-goal-2027-weekly-plan', reason: '2027 목표의 주간 실행표에 쉬는 주와 연차 주를 함께 넣어 계획이 덜 밀립니다.' },
    { slug: 'seollal-2027-prep-plan', reason: '2027 설 연휴 준비표로 명절 일정과 지출을 미리 정리할 수 있습니다.' },
  ],
  'ai-year-review-2026': [
    { slug: 'annual-goal-2027-monthly-action-plan', reason: '결산에서 뽑은 성취와 배운 점을 2027 연간 목표의 월별 계획으로 이어 가세요.' },
    { slug: 'newyear-goal-2027-weekly-plan', reason: '결산에서 고른 2027 습관 1개를 주간 실행표와 달성률 체크표로 옮기는 다음 단계입니다.' },
    { slug: 'work-yearend-report-2026', reason: '한 해 기록을 회사 연말 업무 보고서로 옮기는 방법입니다.' },
  ],
  'work-yearend-report-2026': [
    { slug: 'ai-message-reply-drafts', reason: '보고서 초안을 쓴 뒤 팀장·동료에게 보낼 메일 답장도 같은 방식으로 다듬을 수 있습니다.' },
    { slug: 'work-weekly-report-table', reason: '연말 보고서에 모아 둘 실적은 매주 쓰는 주간보고 표에서 쌓아 두면 쉽습니다.' },
    { slug: 'work-meeting-minutes-action-items', reason: '실적의 근거가 되는 회의 결정 사항과 담당·기한을 표로 남겨 두는 방법입니다.' },
  ],
  'invest-asset-tracker-sheet': [
    { slug: 'invest-fund-two-compare-table', reason: '자산 표에 넣기 전에 비교하는 두 상품의 보수·구성을 공식 자료로 나란히 놓는 방법입니다.' },
    { slug: 'invest-trade-journal-review', reason: '투자 자산 숫자를 정리한 뒤 매매 이유를 복기 노트로 남기는 방법입니다.' },
    { slug: 'invest-financial-statement-reading', reason: '공시 원문을 읽고 사실과 해석을 나누는 방법으로 이어집니다.' },
  ],
  'english-sentence-correction-3levels': [
    { slug: 'english-conversation-roleplay', reason: '고친 문장을 상황극에서 말로 연습하는 방법으로 이어집니다.' },
    { slug: 'english-meeting-30sec-script', reason: '고친 문장을 회의에서 쓰는 30초 영어 발언 스크립트로 이어 가는 방법입니다.' },
    { slug: 'opic-mock-test-feedback', reason: '말하기 답변을 피드백표로 고치는 오픽 모의시험과 함께 보면 좋습니다.' },
  ],
  'opic-mock-test-feedback': [
    { slug: 'english-conversation-roleplay', reason: '상황극으로 입을 풀고 오픽 모의시험에 들어가면 답변이 길어집니다.' },
    { slug: 'english-sentence-correction-3levels', reason: '내 답변 문장을 초급·자연스러운·비즈니스로 비교해 고치는 방법입니다.' },
    { slug: 'english-shadowing-sentence-table', reason: '답변 속도와 끊어 읽기를 연습하려면 쉐도잉 문장표로 소리를 따라 말해 보세요.' },
  ],
  'invest-financial-statement-reading': [
    { slug: 'invest-three-statements-checklist', reason: '용어를 이해했다면 세 표를 같은 순서로 확인하고 교차 검산하는 체크리스트로 이어 가세요.' },
    { slug: 'invest-annual-report-risk-table', reason: '사업보고서에서 회사가 직접 쓴 위험 문장을 원문 위치와 함께 표로 모으는 방법입니다.' },
    { slug: 'invest-trade-journal-review', reason: '공시를 근거로 한 판단을 매매일지에 기록하고 복기하는 방법입니다.' },
  ],
  'invest-trade-journal-review': [
    { slug: 'invest-asset-tracker-sheet', reason: '복기 기록과 함께 자산 숫자를 표로 모아 검산하는 방법입니다.' },
    { slug: 'invest-financial-statement-reading', reason: '판단의 근거가 되는 공시를 원문으로 읽는 방법입니다.' },
    { slug: 'ai-reading-notes-template', reason: '복기 내용을 한 장 노트로 쌓는 방식과 함께 보면 좋습니다.' },
  ],
  'subscription-autopay-check': [
    { slug: 'ai-household-budget-table', reason: '점검한 구독료를 한 달 가계부 표에 넣어 월 지출을 확인하세요.' },
    { slug: 'ai-receipt-memo-cleanup', reason: '결제 알림과 영수증 메모를 정리하는 방법으로 이어집니다.' },
    { slug: 'card-benefit-ai-rules', reason: '카드 실적·혜택 한도와 함께 정기결제를 관리하는 가이드입니다.' },
  ],
  'seollal-2027-prep-plan': [
    { slug: 'holiday-leave-plan-2027', reason: '설 연휴에 연차를 붙여 더 길게 쉬는 계획을 세울 수 있습니다.' },
    { slug: 'ai-household-budget-table', reason: '명절 지출을 가계부 표에 반영하는 방법입니다.' },
    { slug: 'ai-weekly-plan-table', reason: '연휴 전후 할 일을 주간 계획표로 옮기는 기본 가이드입니다.' },
  ],
  'winter-break-study-schedule': [
    { slug: 'study-wrong-answer-cause-notes', reason: '방학 동안 풀어 본 문제의 틀린 이유를 원인별로 나눠 개학 뒤 시험에 대비하는 방법입니다.' },
    { slug: 'english-conversation-roleplay', reason: '영어 루틴의 말하기 시간에 상황극 연습을 해 볼 수 있습니다.' },
    { slug: 'study-exam-7day-review-quiz', reason: '방학 뒤 시험이 다가오면 7일 복습 계획표와 예상문제로 이어 가세요.' },
  ],
  'invest-fund-two-compare-table': [
    { slug: 'invest-three-statements-checklist', reason: '상품 비교 뒤 기업 공시는 세 표를 같은 순서로 확인하고 교차 검산하는 방법으로 이어집니다.' },
    { slug: 'invest-asset-tracker-sheet', reason: '비교한 숫자와 내 자산 숫자를 한 표에서 직접 검산하는 방법입니다.' },
    { slug: 'ai-reading-notes-template', reason: '공식 자료에서 읽은 내용을 사실과 해석으로 나눠 노트로 남기는 방법입니다.' },
  ],
  'invest-three-statements-checklist': [
    { slug: 'invest-financial-statement-reading', reason: '용어와 숫자 위치가 낯설다면 공시 읽기 가이드를 먼저 보세요.' },
    { slug: 'invest-annual-report-risk-table', reason: '숫자 다음에는 회사가 사업보고서에 직접 쓴 위험 문장을 표로 모아 봅니다.' },
    { slug: 'invest-fund-two-compare-table', reason: '기업이 아닌 상품 두 개를 공식 자료로 나란히 비교하는 방법입니다.' },
  ],
  'invest-annual-report-risk-table': [
    { slug: 'invest-financial-statement-reading', reason: '주석과 숫자가 어렵다면 재무제표 용어 풀이와 검산표를 먼저 보세요.' },
    { slug: 'invest-three-statements-checklist', reason: '위험 문장에 나온 금액은 세 표 체크리스트로 확인하고 검산합니다.' },
    { slug: 'ai-reading-notes-template', reason: '원문 문장과 내 해석을 나눠 한 장 노트로 쌓는 방법입니다.' },
  ],
  'study-cornell-lecture-notes': [
    { slug: 'study-wrong-answer-cause-notes', reason: '복습 질문을 풀다 틀린 문제는 원인별로 나눠 다시 풀 순서를 정합니다.' },
    { slug: 'ai-reading-notes-template', reason: '책을 읽고 남기는 한 장 노트 형식과 함께 쓰면 필기 습관이 이어집니다.' },
    { slug: 'winter-break-study-schedule', reason: '정리한 노트를 방학 시간표 안의 복습 시간에 배치하는 방법입니다.' },
  ],
  'study-wrong-answer-cause-notes': [
    { slug: 'study-cornell-lecture-notes', reason: '개념이 약한 오답은 코넬식 표로 수업 필기를 다시 정리해 보세요.' },
    { slug: 'study-exam-7day-review-quiz', reason: '원인을 나눈 뒤 시험 7일 전 복습 계획과 연습용 예상문제로 이어 가세요.' },
    { slug: 'ai-weekly-plan-table', reason: '다시 풀 날짜를 한 주 계획표에 넣어 두는 방법입니다.' },
  ],
  'study-exam-7day-review-quiz': [
    { slug: 'study-wrong-answer-cause-notes', reason: '모의 풀이에서 틀린 문제를 원인별로 나눠 다음 날 다시 풀게 도와줍니다.' },
    { slug: 'winter-break-study-schedule', reason: '방학 중 시험이 있다면 방학 시간표에 7일 계획을 끼워 넣는 방법입니다.' },
    { slug: 'ai-weekly-plan-table', reason: '계획표를 요일별 할 일 표로 옮겨 매일 확인하는 기본 가이드입니다.' },
  ],
  'english-roleplay-10min-drill': [
    { slug: 'english-conversation-roleplay', reason: '식당·공항·호텔 같은 여행 상황 롤플레이와 오늘의 표현 5개를 연습할 수 있습니다.' },
    { slug: 'english-shadowing-sentence-table', reason: '역할극에서 막힌 문장을 쉐도잉 문장표로 소리 내어 반복해 보세요.' },
    { slug: 'english-meeting-30sec-script', reason: '직장 상황이라면 회의 발언을 30초 스크립트로 준비하는 방법으로 이어집니다.' },
  ],
  'english-shadowing-sentence-table': [
    { slug: 'english-roleplay-10min-drill', reason: '외운 문장을 10분 역할극에서 말로 써 보는 연습으로 이어집니다.' },
    { slug: 'english-sentence-correction-3levels', reason: '내 문장을 초급·자연스러운·비즈니스 세 단계로 비교해 고칩니다.' },
    { slug: 'opic-mock-test-feedback', reason: '쉐도잉으로 입을 풀고 오픽 모의시험 답변 피드백으로 이어 갑니다.' },
  ],
  'english-meeting-30sec-script': [
    { slug: 'english-sentence-correction-3levels', reason: '스크립트에 쓴 내 문장을 세 단계 비교로 한 번 더 다듬는 방법입니다.' },
    { slug: 'english-roleplay-10min-drill', reason: '스크립트를 외운 뒤 10분 역할극으로 질문과 답변을 연습해 보세요.' },
    { slug: 'work-meeting-minutes-action-items', reason: '회의가 끝난 뒤 결정 사항과 담당·기한을 표로 남기는 방법입니다.' },
  ],
  'work-meeting-minutes-action-items': [
    { slug: 'work-weekly-report-table', reason: '회의록의 액션아이템 진행 상황을 한 주 단위 주간보고 표로 옮기는 방법입니다.' },
    { slug: 'work-email-tone-three-versions', reason: '확인 필요 항목을 참석자에게 물어볼 메일을 정중·표준·간결 톤으로 써 볼 수 있습니다.' },
    { slug: 'ai-weekly-plan-table', reason: '내 담당 액션아이템을 요일별 할 일로 나누는 기본 가이드입니다.' },
  ],
  'work-email-tone-three-versions': [
    { slug: 'ai-message-reply-drafts', reason: '받은 메일에 답장하는 초안을 쓰는 방법과 함께 쓰면 좋습니다.' },
    { slug: 'ai-persona-tone-assistant', reason: '내 말투를 AI에게 고정해 두면 세 톤 중 고르는 시간이 줄어듭니다.' },
    { slug: 'work-meeting-minutes-action-items', reason: '회의 뒤 공유 메일에 넣을 결정 사항과 담당·기한 표를 만드는 방법입니다.' },
  ],
  'work-weekly-report-table': [
    { slug: 'work-meeting-minutes-action-items', reason: '회의에서 나온 액션아이템을 표로 모으면 주간보고의 다음 주 계획이 쉬워집니다.' },
    { slug: 'work-yearend-report-2026', reason: '한 해 실적을 모아 연말 업무 보고서 초안을 만드는 방법으로 이어집니다.' },
    { slug: 'ai-weekly-plan-table', reason: '다음 주 계획을 요일별 할 일 표로 나누는 기본 가이드입니다.' },
  ],
};

/** 이 글에서 함께 보여 줄 짝(최대 n개). 목록에 없는 글은 빈 배열. */
export function curatedRelated(slug: string, n = 3): CuratedRelated[] {
  return (RELATED_GUIDES[slug] ?? []).slice(0, n);
}
