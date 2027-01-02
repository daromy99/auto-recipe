// 입문 가이드(verified 97편, 2027-01-02 영어 2편 포함) 사이의 주제 기반 내부 링크.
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
    { slug: 'ai-assistant-work-comparison', reason: 'AI에게 알려 둔 내 규칙이 어느 앱에서 잘 지켜지는지 같은 입력으로 비교해 보는 방법입니다.' },
    { slug: 'ai-widget-startpage-tweaks', reason: '정리한 소개글을 시작 페이지에 띄워 두는 방법으로 이어집니다.' },
  ],
  'ai-persona-tone-assistant': [
    { slug: 'english-conversation-roleplay', reason: '정해 둔 역할·말투 지침을 영어 상황극 선생님에게 적용해 볼 수 있습니다.' },
    { slug: 'ai-about-me-one-page', reason: 'AI에게 알려 줄 내 정보를 한 장으로 먼저 정리해 두면 좋습니다.' },
    { slug: 'work-yearend-report-2026', reason: '정해 둔 말투로 보고서 초안과 메일을 함께 다듬는 방법으로 이어집니다.' },
  ],
  'ai-message-reply-drafts': [
    { slug: 'moveout-restoration-deposit-checklist', reason: '집주인에게 보낼 원상복구·보증금 반환 문구는 체크표로 근거 사진과 함께 정리한 뒤 메시지 초안으로 다듬어 보세요.' },
    { slug: 'markdown-gemini-sns-drafts', reason: '메일 답장뿐 아니라 게시글 초안까지 같은 방식으로 만들 수 있습니다.' },
    { slug: 'ai-prompt-fail-7-reasons', reason: '답장 초안이 마음에 안 들 때 빠진 칸(목표·형식·금지·검증)을 점검표로 고치는 방법입니다.' },
  ],
  'ai-household-budget-table': [
    { slug: 'ai-household-budget-receipt-errors', reason: '가계부 표를 만든 뒤 합계 불일치·중복 집계·분류 착각을 원본 행 수와 계산기로 검산하는 방법입니다.' },
    { slug: 'household-budget-2027-12-month-plan', reason: '한 달 표를 열두 달로 늘려 새해 예산표까지 만드는 다음 단계입니다.' },
    { slug: 'fridge-pantry-7day-meal-plan', reason: '장보기 지출이 새지 않도록 냉장고 재고로 7일 식단과 장보기 목록을 먼저 짜 두는 방법입니다.' },
  ],
  'ai-receipt-memo-cleanup': [
    { slug: 'secondhand-trade-scam-checklist', reason: '결제 메모를 정리하다 중고거래가 시작됐다면, 플랫폼 밖 링크·계좌 송금을 피하는 확인 체크리스트를 함께 보세요.' },
    { slug: 'indemnity-insurance-claim-docs-checklist', reason: '병원·약국 영수증과 메모를 실손보험 청구 서류 점검표로 이어서 정리하는 방법입니다.' },
    { slug: 'subscription-autopay-check', reason: '결제 메모를 정리한 뒤 구독·자동결제를 한 번에 점검하는 방법입니다.' },
  ],
  'ai-weekly-plan-table': [
    { slug: 'ai-prompt-fail-7-reasons', reason: '주간 계획표가 마음에 안 들 때 빠진 조건·형식을 점검표로 고쳐 다시 시키는 방법입니다.' },
    { slug: 'work-handover-checklist', reason: '인수인계 체크리스트의 업무·마감 일정을 요일별 주간 계획표로 옮겨 남은 날짜에 하나씩 확인합니다.' },
    { slug: 'android-gdrive-obsidian-sync', reason: '계획과 노트를 폰에서도 같이 보려면 무료 동기화가 필요합니다.' },
  ],
  'ai-reading-notes-template': [
    { slug: 'study-long-text-3layer-summary', reason: '긴 글을 읽을 때는 한 줄 결론·핵심·근거 3단 요약표로 원문 위치까지 남겨 보세요.' },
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
    { slug: 'windows-pc-slow-storage-check', reason: 'PC 시작 페이지·위젯을 정리하기 전에 느려짐과 저장공간을 먼저 점검하는 가이드입니다.' },
    { slug: 'ai-about-me-one-page', reason: '화면에 넣을 내 소개 문구를 AI로 정리하는 방법입니다.' },
  ],
  'android-gdrive-obsidian-sync': [
    { slug: 'ai-reading-notes-template', reason: '동기화한 노트에 어떤 형식으로 기록할지 정하는 가이드입니다.' },
    { slug: 'gmail-receipts-apps-script-sheet', reason: '구글 계정으로 메일 영수증을 시트에 모으는 방법도 같은 계정에서 시작합니다.' },
    { slug: 'windows-pc-slow-storage-check', reason: 'PC와 폰 동기화가 느려질 때 작업 관리자와 저장공간을 점검하는 가이드입니다.' },
  ],
  'card-benefit-ai-rules': [
    { slug: 'macrodroid-card-alert-gmail', reason: '카드 결제 알림을 모으는 단계가 먼저 필요합니다.' },
    { slug: 'card-spending-ratio-check-2026', reason: '정해 둔 혜택 규칙이 소득공제 비율과 어떻게 맞물리는지 확인하는 가이드입니다.' },
    { slug: 'ai-tax-legal-calculation-safety', reason: '혜택·공제 계산에 AI를 쓸 때 세율·한도를 국세청·홈택스 공식 안내와 대조하는 루틴입니다.' },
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
    { slug: 'indemnity-insurance-claim-docs-checklist', reason: '병원비 영수증은 실손보험 청구 서류 점검표로 먼저 정리해 두면 의료비 공제 준비도 쉬워집니다.' },
    { slug: 'ai-tax-legal-calculation-safety', reason: '공제 항목을 AI로 정리한 뒤 세율·한도·기한을 국세청·홈택스 공식 안내와 교차 검증하는 루틴입니다.' },
  ],
  'yearend-tax-2026-what-changed': [
    { slug: 'yearend-tax-2026-missed-deduction-checklist', reason: '바뀐 항목을 확인했으면 전체 공제 누락 점검으로 이어가세요.' },
    { slug: 'card-spending-ratio-check-2026', reason: '카드 소득공제가 걸린 해라면 결제수단 비율 점검을 함께 보세요.' },
    { slug: 'invest-pension-isa-account-compare', reason: '공제 대상 연금 계좌의 한도·세제를 공식 안내로 나란히 놓고 가상 금액으로 검산하는 방법입니다.' },
  ],
  'card-spending-ratio-check-2026': [
    { slug: 'yearend-tax-2026-missed-deduction-checklist', reason: '결제수단 비율을 봤다면 놓친 공제까지 한 번에 점검해 보세요.' },
    { slug: 'yearend-tax-2026-what-changed', reason: '올해 달라진 카드·기부 공제만 골라 확인하는 짧은 가이드입니다.' },
    { slug: 'card-benefit-ai-rules', reason: '공제율과 카드 혜택을 함께 따져 결제수단을 정하는 방법입니다.' },
  ],
  'household-budget-2027-12-month-plan': [
    { slug: 'car-tax-annual-prepay-table', reason: '1월에 나가는 자동차세를 연납할지 정기납부할지 비교해 12개월 예산표의 1월 지출에 반영해 보세요.' },
    { slug: 'jeonse-contract-registry-check', reason: '전세 보증금·월세 부담을 예산표에 넣기 전에 계약 전 확인 항목을 점검하는 가이드입니다.' },
    { slug: 'seollal-2027-prep-plan', reason: '명절 지출을 2027 예산표에 넣어 설 준비 비용을 미리 잡아 두는 방법입니다.' },
  ],
  'annual-goal-2027-monthly-action-plan': [
    { slug: 'newyear-goal-2027-weekly-plan', reason: '월별 계획을 이번 주 요일별 실행표와 달성률 체크표로 옮기는 다음 단계입니다.' },
    { slug: 'holiday-leave-plan-2027', reason: '2027년 공휴일과 연차를 붙여 쉬는 날을 먼저 달력에 잡아 두면 월별 계획이 덜 밀립니다.' },
    { slug: 'ai-year-review-2026', reason: '올해를 결산해 2027 목표의 씨앗을 찾는 가이드와 함께 보면 좋습니다.' },
  ],
  'newyear-goal-2027-weekly-plan': [
    { slug: 'household-budget-2027-12-month-plan', reason: '돈이 걸린 목표가 있다면 새해 12개월 예산표와 함께 세우세요.' },
    { slug: 'ai-household-budget-receipt-errors', reason: '목표에 넣은 생활비 숫자가 맞도록 가계부 표를 전수 검산하는 방법입니다.' },
    { slug: 'ai-year-review-2026', reason: '오늘의 내 기록으로 올해를 결산하면 2027 목표와 첫 행동을 더 구체적으로 정할 수 있습니다.' },
  ],
  'english-conversation-roleplay': [
    { slug: 'english-roleplay-10min-drill', reason: '상황극을 하루 10분 시간 틀로 매일 반복하는 연습으로 이어 갈 수 있습니다.' },
    { slug: 'english-us-uk-immigration-qa-cards', reason: '공항 체크인 상황극에 이어 미국·영국 입국심사 예상 질문과 답변 카드로 연습하는 방법입니다.' },
    { slug: 'english-business-email-ai-translation', reason: '상황극으로 익힌 표현을 실제 비즈니스 메일에서 어색하게 번역되는 6가지 표현과 고치는 공식으로 이어 가세요.' },
  ],
  'holiday-leave-plan-2027': [
    { slug: 'travel-money-exchange-roaming-compare', reason: '연차로 잡은 황금연휴 여행의 환전·카드 수수료·로밍을 비교하는 준비 가이드입니다.' },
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
    { slug: 'english-resume-achievement-bullets', reason: '연말 보고서에 모은 성과 숫자를 영문 이력서 성과 문장으로 옮기는 다음 단계입니다.' },
    { slug: 'work-team-kpi-quarterly-plan-2027', reason: '연말 실적과 미달 원인을 바탕으로 2027년 팀 업무계획을 분기별 KPI 실행표로 쪼개는 다음 단계입니다.' },
  ],
  'invest-asset-tracker-sheet': [
    { slug: 'invest-cash-dividend-disclosure-checklist', reason: '자산 관리표에 배당 입금을 적기 전에 공시에서 배당기준일·지급 예정일을 확인하는 방법입니다.' },
    { slug: 'invest-trade-journal-review', reason: '투자 자산 숫자를 정리한 뒤 매매 이유를 복기 노트로 남기는 방법입니다.' },
    { slug: 'invest-overseas-capital-gains-tax-summary', reason: '자산 표에 담긴 해외 거래 손익은 양도소득세 신고 전에 거래내역·원화 환산표로 한 번 더 정리해 보세요.' },
  ],
  'english-sentence-correction-3levels': [
    { slug: 'english-conversation-roleplay', reason: '고친 문장을 상황극에서 말로 연습하는 방법으로 이어집니다.' },
    { slug: 'english-meeting-30sec-script', reason: '고친 문장을 회의에서 쓰는 30초 영어 발언 스크립트로 이어 가는 방법입니다.' },
    { slug: 'opic-mock-test-feedback', reason: '말하기 답변을 피드백표로 고치는 오픽 모의시험과 함께 보면 좋습니다.' },
  ],
  'opic-mock-test-feedback': [
    { slug: 'english-opic-surprise-1min-skeleton', reason: '처음 보는 주제가 나와도 도입·설명·경험·마무리 4칸으로 1분 답변을 짜는 방법입니다.' },
    { slug: 'english-interview-self-intro-followup', reason: '말하기 답변을 고친 뒤 영어 면접의 1분 자기소개와 꼬리질문 답변표로 이어 가세요.' },
    { slug: 'english-shadowing-sentence-table', reason: '답변 속도와 끊어 읽기를 연습하려면 쉐도잉 문장표로 소리를 따라 말해 보세요.' },
  ],
  'invest-financial-statement-reading': [
    { slug: 'invest-ipo-subscription-disclosure-checklist', reason: '재무제표 읽기 다음에는 청약 전 증권신고서의 환불일·의무보유확약·유통가능물량을 확인하는 표로 이어집니다.' },
    { slug: 'invest-annual-report-risk-table', reason: '사업보고서에서 회사가 직접 쓴 위험 문장을 원문 위치와 함께 표로 모으는 방법입니다.' },
    { slug: 'invest-trade-journal-review', reason: '공시를 근거로 한 판단을 매매일지에 기록하고 복기하는 방법입니다.' },
  ],
  'invest-trade-journal-review': [
    { slug: 'invest-asset-tracker-sheet', reason: '복기 기록과 함께 자산 숫자를 표로 모아 검산하는 방법입니다.' },
    { slug: 'invest-financial-statement-reading', reason: '판단의 근거가 되는 공시를 원문으로 읽는 방법입니다.' },
    { slug: 'invest-overseas-capital-gains-tax-summary', reason: '한 해 거래 기록을 돌아본 뒤에는 양도소득세 신고 전 거래내역과 원화 환산을 정리표로 확인해 보세요.' },
  ],
  'subscription-autopay-check': [
    { slug: 'car-tax-annual-prepay-table', reason: '매달 나가는 구독료와 함께 1월에 몰리는 자동차세 연납·정기납부도 비교표로 정리해 두세요.' },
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
    { slug: 'study-certificate-d30-weekly-plan', reason: '방학 중 자격증·어학 시험이 있다면 시험일부터 거꾸로 주간 학습표를 짜는 방법입니다.' },
    { slug: 'winter-break-lecture-catchup-schedule', reason: '방학 동안 밀린 인강이 있다면 목차와 강의 시간으로 완강·복습 일정표를 짜는 방법입니다.' },
  ],
  'invest-fund-two-compare-table': [
    { slug: 'invest-three-statements-checklist', reason: '상품 비교 뒤 기업 공시는 세 표를 같은 순서로 확인하고 교차 검산하는 방법으로 이어집니다.' },
    { slug: 'invest-fund-disclosure-reading-checklist', reason: '두 상품을 비교하기 전에 각 투자설명서에서 총보수·추적오차·분배금 위치를 먼저 확인하는 체크표입니다.' },
    { slug: 'invest-dividend-stock-compare-table', reason: '상품이 아닌 회사의 배당 이력을 공시 원문으로 비교하는 체크표로 이어집니다.' },
  ],
  'invest-three-statements-checklist': [
    { slug: 'invest-audit-report-opinion-checklist', reason: '재무제표 세 표를 확인한 뒤 감사보고서의 감사의견과 강조사항·계속기업 불확실성 문구를 원문 위치와 함께 확인해 보세요.' },
    { slug: 'invest-annual-report-risk-table', reason: '숫자 다음에는 회사가 사업보고서에 직접 쓴 위험 문장을 표로 모아 봅니다.' },
    { slug: 'invest-fund-two-compare-table', reason: '기업이 아닌 상품 두 개를 공식 자료로 나란히 비교하는 방법입니다.' },
  ],
  'invest-annual-report-risk-table': [
    { slug: 'invest-audit-report-opinion-checklist', reason: '사업보고서의 위험 문장 다음에는 감사보고서의 감사의견과 계속기업 불확실성 문구를 같은 표 형식으로 확인해 보세요.' },
    { slug: 'invest-three-statements-checklist', reason: '위험 문장에 나온 금액은 세 표 체크리스트로 확인하고 검산합니다.' },
    { slug: 'ai-reading-notes-template', reason: '원문 문장과 내 해석을 나눠 한 장 노트로 쌓는 방법입니다.' },
  ],
  'study-cornell-lecture-notes': [
    { slug: 'winter-break-lecture-catchup-schedule', reason: '정리한 강의 노트를 복습 요일에 맞춰 밀린 인강 완강 일정표로 배치하는 방법입니다.' },
    { slug: 'study-long-text-3layer-summary', reason: '수업 필기에 이어 긴 지문·논문을 한 줄·핵심·근거 3단으로 읽는 방법입니다.' },
    { slug: 'winter-break-study-schedule', reason: '정리한 노트를 방학 시간표 안의 복습 시간에 배치하는 방법입니다.' },
  ],
  'study-wrong-answer-cause-notes': [
    { slug: 'study-cornell-lecture-notes', reason: '개념이 약한 오답은 코넬식 표로 수업 필기를 다시 정리해 보세요.' },
    { slug: 'study-practical-exam-partial-credit-grading', reason: '실기 답안을 부분점수 기준으로 채점해 감점 사유를 뽑은 뒤, 그 감점을 원인별로 나눠 고치는 방법입니다.' },
    { slug: 'study-wrong-answer-7day-resolve-plan', reason: '원인을 나눈 뒤 틀린 문제만 모아 7일 재풀이 날짜와 통과 기준을 잡는 복습표로 이어 가세요.' },
  ],
  'study-exam-7day-review-quiz': [
    { slug: 'study-wrong-answer-7day-resolve-plan', reason: '7일 계획으로 연습문제를 푼 뒤 틀린 문제만 모아 7일 재풀이 복습표로 다시 도는 방법입니다.' },
    { slug: 'study-korean-grammar-rule-cards', reason: '국어 문법처럼 선지가 헷갈리는 과목은 틀린 선지를 규칙 암기카드로 바꿔 외우는 방법입니다.' },
    { slug: 'study-textbook-chapter-exam-evidence-table', reason: '시험 전 교재 한 챕터는 예상문제와 답안 근거 문장·페이지를 한 표로 정리하는 방법입니다.' },
  ],
  'english-roleplay-10min-drill': [
    { slug: 'english-us-uk-immigration-qa-cards', reason: '역할극으로 연습한 공항 표현을 미국·영국 입국심사 예상 질문 답변 카드로 정리해 보세요.' },
    { slug: 'english-shadowing-sentence-table', reason: '역할극에서 막힌 문장을 쉐도잉 문장표로 소리 내어 반복해 보세요.' },
    { slug: 'english-meeting-30sec-script', reason: '직장 상황이라면 회의 발언을 30초 스크립트로 준비하는 방법으로 이어집니다.' },
  ],
  'english-shadowing-sentence-table': [
    { slug: 'english-roleplay-10min-drill', reason: '외운 문장을 10분 역할극에서 말로 써 보는 연습으로 이어집니다.' },
    { slug: 'english-sentence-correction-3levels', reason: '내 문장을 초급·자연스러운·비즈니스 세 단계로 비교해 고칩니다.' },
    { slug: 'english-toeic-part7-evidence-table', reason: '듣고 따라 말하기와 함께 읽기 문제는 근거 문장 번호로 되짚는 오답 분석표를 써 보세요.' },
  ],
  'english-meeting-30sec-script': [
    { slug: 'english-sentence-correction-3levels', reason: '스크립트에 쓴 내 문장을 세 단계 비교로 한 번 더 다듬는 방법입니다.' },
    { slug: 'english-roleplay-10min-drill', reason: '스크립트를 외운 뒤 10분 역할극으로 질문과 답변을 연습해 보세요.' },
    { slug: 'english-business-decline-email-tones', reason: '회의 발언에 이어 거절·일정 조율을 영문 메일 세 톤으로 쓰는 방법으로 이어집니다.' },
  ],
  'work-meeting-minutes-action-items': [
    { slug: 'work-weekly-report-table', reason: '회의록의 액션아이템 진행 상황을 한 주 단위 주간보고 표로 옮기는 방법입니다.' },
    { slug: 'work-contract-renewal-diff-table', reason: '회의에서 확인한 갱신 조건을 기존 계약서와 달라진 조항 비교표로 정리하는 방법입니다.' },
    { slug: 'work-project-delay-risk-report', reason: '회의에서 일정이 밀린 안건은 현황·원인·대안을 한 장 보고 표로 정리하세요.' },
  ],
  'work-email-tone-three-versions': [
    { slug: 'work-customer-complaint-reply-three-types', reason: '고객 불만에 답할 때는 사과·조치·보상·재발 방지 순서로 답변 3종을 만드는 방법을 함께 보세요.' },
    { slug: 'english-business-decline-email-tones', reason: '같은 거절·조율 내용을 영어 메일로 쓸 때 정중·표준·간결 세 톤으로 바꾸는 방법입니다.' },
    { slug: 'ai-assistant-work-comparison', reason: '같은 글쓰기 요청을 ChatGPT·Claude·Gemini에 넣어 어느 쪽이 내 톤을 잘 살리는지 비교하는 기준표입니다.' },
  ],
  'work-weekly-report-table': [
    { slug: 'work-team-kpi-quarterly-plan-2027', reason: '주간보고에 쌓는 한 주 실적을 2027 분기별 KPI 실행표의 점검 기준으로 이어 보는 방법입니다.' },
    { slug: 'work-yearend-report-2026', reason: '한 해 실적을 모아 연말 업무 보고서 초안을 만드는 방법으로 이어집니다.' },
    { slug: 'work-project-delay-risk-report', reason: '주간보고에 지연 항목이 쌓이면 원인과 대안 3개를 비교한 지연 보고 표로 이어집니다.' },
  ],
  'invest-dividend-stock-compare-table': [
    { slug: 'invest-cash-dividend-disclosure-checklist', reason: '회사의 배당 이력과 배당성향을 비교한 뒤, 이번 배당 결정 공시의 배당기준일·지급 예정일을 확인하는 표로 이어집니다.' },
    { slug: 'invest-three-statements-checklist', reason: '배당성향의 바탕이 되는 순이익은 재무제표 3표 체크리스트로 확인하고 검산합니다.' },
    { slug: 'invest-asset-tracker-sheet', reason: '비교한 숫자와 내 자산 숫자를 한 표에서 직접 검산하는 방법입니다.' },
  ],
  'invest-pension-isa-account-compare': [
    { slug: 'invest-asset-tracker-sheet', reason: '제도 규칙을 읽은 뒤 가상 금액과 내 숫자를 한 표에서 직접 검산하는 방법입니다.' },
    { slug: 'yearend-tax-2026-missed-deduction-checklist', reason: '연말정산 공제 항목 중 놓친 것이 없는지 함께 점검하세요.' },
    { slug: 'invest-dividend-stock-compare-table', reason: '계좌 제도 다음에는 회사의 배당 이력을 공시 원문으로 나란히 비교해 보세요.' },
  ],
  'study-certificate-d30-weekly-plan': [
    { slug: 'study-exam-7day-review-quiz', reason: '마지막 7일은 하루씩 복습 계획과 연습용 예상문제로 이어 가세요.' },
    { slug: 'study-practical-exam-partial-credit-grading', reason: 'D-30 계획의 기출 풀이 주차에는 내가 쓴 답안을 모범답안과 부분점수 기준으로 채점해 약점을 표로 남기세요.' },
    { slug: 'english-toeic-part7-evidence-table', reason: '어학 시험이라면 읽기 문제를 근거 문장 번호로 되짚는 오답 분석표를 함께 쓰세요.' },
  ],
  'study-long-text-3layer-summary': [
    { slug: 'study-cornell-lecture-notes', reason: '수업 필기는 코넬식 단서·노트·요약 칸으로 복습 질문까지 만들 수 있습니다.' },
    { slug: 'ai-reading-notes-template', reason: '읽은 글을 한 장 독서노트로 남기는 형식과 함께 쓰면 좋습니다.' },
    { slug: 'study-certificate-d30-weekly-plan', reason: '읽기 자료가 시험 범위라면 시험일부터 거꾸로 주간 학습표를 짜 보세요.' },
  ],
  'work-project-delay-risk-report': [
    { slug: 'work-weekly-report-table', reason: '지연이 보이기 전에 매주 실적·이슈·다음 주 계획을 표로 쌓아 두는 방법입니다.' },
    { slug: 'work-quote-comparison-table', reason: '지연 원인이 거래처 견적·조건 차이라면 세 견적서를 같은 항목으로 비교하는 표를 먼저 만들어 보세요.' },
    { slug: 'work-email-tone-three-versions', reason: '보고 문장을 정중·표준·간결 세 톤으로 나란히 써 보고 고를 수 있습니다.' },
  ],
  'english-toeic-part7-evidence-table': [
    { slug: 'english-shadowing-sentence-table', reason: '읽은 문장을 소리 내어 따라 말하는 쉐도잉 문장표와 함께 쓰면 좋습니다.' },
    { slug: 'study-wrong-answer-cause-notes', reason: '틀린 이유를 다섯 가지 원인으로 나눠 다시 풀 순서를 정하는 방법입니다.' },
    { slug: 'study-certificate-d30-weekly-plan', reason: '시험일부터 거꾸로 주차별 학습표를 짜서 연습 시간을 확보하세요.' },
  ],
  'english-opic-surprise-1min-skeleton': [
    { slug: 'opic-mock-test-feedback', reason: '1분 답변을 만든 뒤 모의시험 답변을 피드백표로 고쳐 보세요.' },
    { slug: 'english-roleplay-10min-drill', reason: '골격으로 말한 문장을 10분 역할극에서 대화로 써 보는 연습입니다.' },
    { slug: 'english-meeting-30sec-script', reason: '결론·이유·요청 3단 틀로 30초 발언을 준비하는 방법과 비교해 보세요.' },
  ],
  'english-business-decline-email-tones': [
    { slug: 'english-contract-red-flag-checklist', reason: '거절·조율 메일을 쓰기 전에 영문 계약서에서 불리한 조항을 골라 쉬운 뜻과 수정 요청 문장을 정리하는 체크표입니다.' },
    { slug: 'english-sentence-correction-3levels', reason: '내가 쓴 영어 문장을 초급·자연스러운·비즈니스 3단으로 고치는 방법입니다.' },
    { slug: 'english-business-email-ai-translation', reason: '거절 메일을 AI로 번역할 때 공손함 과잉·명령형 오역을 고치는 6가지 표현과 수정 공식입니다.' },
  ],
  // 2026-12-21 연말·감정·자기이해 초안 6편(생활·가족). 운영자 검수 전 draft.
  'yearend-thankyou-letter': [
    { slug: 'ai-year-review-2026', reason: '연말 결산의 “감사했던 순간·사람” 질문에서 감사 인사를 보낼 사람을 떠올려 볼 수 있습니다.' },
    { slug: 'two-sentence-yearend-toast', reason: '글로 보내는 인사와 함께 모임에서 말하는 두 문장 건배사도 준비해 보세요.' },
    { slug: 'yearend-emotion-journal', reason: '올해 감정을 표로 정리하면 고마웠던 순간과 힘들었던 날을 더 또렷하게 떠올릴 수 있습니다.' },
  ],
  'my-user-manual-card': [
    { slug: 'ai-year-review-2026', reason: '연말 결산에서 뽑은 키워드 3개를 이어 받아 “나 사용설명서” 카드로 정리해 볼 수 있습니다.' },
    { slug: 'ai-about-me-one-page', reason: 'AI에게 알려 줄 나 소개를 한 장으로 먼저 정리하는 기본 가이드입니다.' },
    { slug: 'goal-2027-vision-board-wallpaper', reason: '내 취향과 회복 방식을 알았으면 2027 목표를 폰 비전보드로 매일 보이게 둬 보세요.' },
  ],
  'yearend-emotion-journal': [
    { slug: 'annual-goal-2027-monthly-action-plan', reason: '감정 정리에서 줄일 것 1개를 2027 연간 목표의 월별 계획으로 옮겨 가세요.' },
    { slug: 'yearend-thankyou-letter', reason: '나를 도와준 순간과 사람에게 연말 감사 인사를 보내는 다음 단계입니다.' },
    { slug: 'goal-2027-vision-board-wallpaper', reason: '내년에 줄일 것과 키울 습관을 폰 잠금화면 비전보드 문구로 남겨 두세요.' },
  ],
  'roast-my-year-2026-soft': [
    { slug: 'yearend-emotion-journal', reason: '유쾌한 팩폭 다음에는 기뻤던 날·힘들었던 날을 표로 정리해 내년 조정안까지 뽑아 보세요.' },
    { slug: 'my-user-manual-card', reason: '팩폭에서 나온 반복 패턴을 “이럴 때 이렇게 대해 주세요” 카드로 바꿔 볼 수 있습니다.' },
    { slug: 'two-sentence-yearend-toast', reason: '연말 모임에서 웃고 넘길 두 문장 건배사와 함께 쓰면 좋습니다.' },
  ],
  'two-sentence-yearend-toast': [
    { slug: 'yearend-thankyou-letter', reason: '모임에서 말하는 건배사와 함께 글로 보내는 연말 감사 인사도 준비해 보세요.' },
    { slug: 'roast-my-year-2026-soft', reason: '송년회에서 나눌 유쾌한 연말 팩폭 결산과 함께 보면 좋습니다.' },
    { slug: 'my-user-manual-card', reason: '새로 만난 사람과 술자리 인사가 어색할 때 “나 사용설명서” 카드를 써 보세요.' },
  ],
  'goal-2027-vision-board-wallpaper': [
    { slug: 'newyear-goal-2027-weekly-plan', reason: '배경화면에 적은 목표를 주간 실행표와 달성률 체크표로 옮겨 가세요.' },
    { slug: 'ai-wallpaper-image-prompts', reason: '컴퓨터 바탕화면용 이미지 프롬프트를 만드는 기본 가이드와 함께 보세요.' },
    { slug: 'roast-my-year-2026-soft', reason: '2027 목표를 세우기 전에 올해를 유쾌하게 웃고 넘기는 결산과 함께 보면 좋습니다.' },
  ],
  // 2026-12-23 영어 3편(이력서 성과 문장·호텔 취소 환불 메일·면접 자기소개).
  'english-resume-achievement-bullets': [
    { slug: 'work-yearend-report-2026', reason: '연말 보고서에 모은 성과 숫자를 영문 성과 문장으로 옮기면 쓸 재료가 바로 생깁니다.' },
    { slug: 'english-interview-self-intro-followup', reason: '이력서에 쓴 성과 문장을 영어 면접 1분 자기소개와 꼬리질문 답변으로 이어 가세요.' },
    { slug: 'work-interview-question-scorecard', reason: '지원자 이력서의 성과 문장을 읽고, 그 경력을 실제로 확인할 면접 질문·평가표를 만드는 방법입니다.' },
  ],
  'english-hotel-cancellation-refund-email': [
    { slug: 'travel-money-exchange-roaming-compare', reason: '호텔을 예약하기 전에 환전·카드 수수료·로밍을 비교해 두면 여행 경비가 덜 샙니다.' },
    { slug: 'english-delivery-damage-exchange-cs-replies', reason: '호텔 취소·환불에 이어 배송 지연·파손·교환 문의를 영어로 답하는 고객 응대 문장표입니다.' },
    { slug: 'english-conversation-roleplay', reason: '호텔 체크인 상황극 표현을 먼저 연습하고 취소·환불 이메일로 이어 갈 수 있습니다.' },
  ],
  'english-interview-self-intro-followup': [
    { slug: 'work-interview-question-scorecard', reason: '지원자 답변표를 준비했다면, 면접관 입장에서 평가 항목·면접 질문·좋은 답변 신호·점수 기준을 담은 평가표도 함께 만들어 보세요.' },
    { slug: 'english-opic-surprise-1min-skeleton', reason: '도입·설명·경험·마무리 4칸 1분 답변 골격으로 말하기 구조를 먼저 연습하세요.' },
    { slug: 'english-resume-achievement-bullets', reason: '면접에서 말할 경력의 근거를 영문 이력서 성과 문장으로 먼저 정리해 두면 좋습니다.' },
  ],
  // 2026-12-24 생활 3편(전월세 원상복구·보증금 / 실손보험 청구 서류 / 냉장고·팬트리 7일 식단).
  'moveout-restoration-deposit-checklist': [
    { slug: 'fridge-pantry-7day-meal-plan', reason: '이사 전 냉장고·팬트리 재고를 7일 식단으로 소진하면 버리는 음식과 짐을 줄일 수 있습니다.' },
    { slug: 'secondhand-trade-scam-checklist', reason: '이사 전 안 쓰는 가구·가전을 중고로 정리할 때 사기 신호와 거래 전후 확인 체크리스트를 함께 점검하세요.' },
    { slug: 'ai-message-reply-drafts', reason: '집주인에게 보낼 원상복구·보증금 반환 문구를 정중한 메시지 초안으로 다듬는 방법입니다.' },
  ],
  'indemnity-insurance-claim-docs-checklist': [
    { slug: 'yearend-tax-2026-missed-deduction-checklist', reason: '실손보험 청구에 쓴 진료·약제비 영수증은 연말정산 의료비 공제 점검에도 그대로 쓸 수 있습니다.' },
    { slug: 'ai-receipt-memo-cleanup', reason: '병원·약국 영수증과 메모를 항목별로 정리해 두면 청구 서류 점검표가 빨리 채워집니다.' },
    { slug: 'health-checkup-result-4week-plan', reason: '검진 결과에서 재검·진료가 필요하다고 나오면 진료·약제비 영수증을 4주 실천표와 함께 정리해 두세요.' },
  ],
  'fridge-pantry-7day-meal-plan': [
    { slug: 'moveout-restoration-deposit-checklist', reason: '이사나 계약 만료가 다가오면 남은 재고를 며칠 안에 소진할지 점검표와 함께 짜 보세요.' },
    { slug: 'ai-household-budget-table', reason: '장보기 예산과 실제 지출을 한 달 가계부 표에 넣어 식비를 확인하는 방법입니다.' },
    { slug: 'health-checkup-result-4week-plan', reason: '검진 결과에 식습관 항목이 있다면 4주 실천 행동을 7일 식단·장보기 목록과 함께 짜 보세요.' },
  ],
  // 2026-12-28 미적용 [오토레시피 주제] 메일(12-21~12-28) 일괄 반영 10편.
  'work-quote-comparison-table': [
    { slug: 'work-contract-renewal-diff-table', reason: '견적서 비교로 업체를 고른 뒤에는 기존 계약서와 갱신안의 달라진 조항을 비교표로 확인하세요.' },
    { slug: 'work-email-tone-three-versions', reason: '견적서 조건을 더 물어보는 메일을 정중·표준·간결 세 톤으로 써 볼 수 있습니다.' },
    { slug: 'work-price-increase-customer-notice', reason: '견적을 다시 비교해 단가를 정했다면, 거래처에 보낼 인상 공지문을 제목·본문·예상 문의·답변 문장으로 정리해 안내하는 방법입니다.' },
  ],
  'work-handover-checklist': [
    { slug: 'work-meeting-minutes-action-items', reason: '진행 중 업무의 결정 사항과 담당·기한을 회의록 표로 먼저 정리해 두면 인수인계가 쉬워집니다.' },
    { slug: 'labor-contract-annual-leave-check', reason: '휴가·퇴사 전에 남은 연차와 급여 정산 항목을 계약서·급여명세서로 확인하는 가이드입니다.' },
    { slug: 'work-interview-question-scorecard', reason: '면접 평가표로 채용을 마친 뒤에는 새 담당자에게 전달할 업무 인수인계서를 체크리스트로 정리하세요.' },
  ],
  'study-textbook-chapter-exam-evidence-table': [
    { slug: 'study-exam-7day-review-quiz', reason: '한 챕터 근거표를 만든 뒤 시험 7일 전에는 하루 분량 복습 계획과 연습용 예상문제로 이어 가세요.' },
    { slug: 'study-korean-grammar-rule-cards', reason: '교재의 암기 키워드를 규칙 암기카드로 바꿔, 틀린 선지의 헷갈린 규칙·반례·확인 문제까지 카드로 만드는 방법입니다.' },
    { slug: 'study-wrong-answer-cause-notes', reason: '예상문제를 풀다 틀린 문제는 원인별로 나눠 다시 풀 순서를 정하는 방법입니다.' },
  ],
  'winter-break-lecture-catchup-schedule': [
    { slug: 'winter-break-study-schedule', reason: '방학 전체 생활 리듬(수학·영어·독서 시간표)을 먼저 짜고 밀린 인강 완강 일정을 끼워 넣는 방법입니다.' },
    { slug: 'study-certificate-d30-weekly-plan', reason: '방학 중 자격증·어학 시험이 있다면 시험일부터 거꾸로 주차별 학습표를 짜는 방법입니다.' },
    { slug: 'study-textbook-chapter-exam-evidence-table', reason: '밀린 인강을 들은 뒤 시험 범위는 교재 한 챕터 예상문제와 답안 근거표로 정리해 보세요.' },
  ],
  'invest-fund-disclosure-reading-checklist': [
    { slug: 'invest-fund-two-compare-table', reason: '투자설명서에서 총보수·추적오차·분배금 위치를 먼저 확인한 뒤 두 상품을 같은 항목으로 비교표에 놓는 방법입니다.' },
    { slug: 'invest-ipo-subscription-disclosure-checklist', reason: '상장지수펀드 공시읽기에 이어 기업공개 청약 전 증권신고서의 일정·물량을 확인하는 방법입니다.' },
    { slug: 'invest-three-statements-checklist', reason: '회사 공시는 재무상태표·손익계산서·현금흐름표 세 표를 같은 순서로 확인하고 교차 검산합니다.' },
  ],
  'invest-ipo-subscription-disclosure-checklist': [
    { slug: 'invest-fund-disclosure-reading-checklist', reason: '증권신고서의 숫자를 읽다 막히면 상장지수펀드 투자설명서 읽기 체크표의 같은 방법을 먼저 보세요.' },
    { slug: 'invest-financial-statement-reading', reason: '상장 예정 기업의 재무제표와 공시 용어가 낯설다면 공시 읽기 가이드를 먼저 보세요.' },
    { slug: 'invest-three-statements-checklist', reason: '증권신고서의 재무 숫자는 세 표 체크리스트로 확인하고 교차 검산합니다.' },
  ],
  'work-team-kpi-quarterly-plan-2027': [
    { slug: 'work-yearend-report-2026', reason: '연말 업무 보고서의 올해 실적·어려웠던 점을 2027 분기별 KPI 실행표의 기준선으로 옮깁니다.' },
    { slug: 'work-weekly-report-table', reason: '분기 KPI를 매주 주간보고 표로 점검하면 중간에 밀린 목표를 빨리 찾을 수 있습니다.' },
    { slug: 'work-meeting-minutes-action-items', reason: 'KPI 합의 사항과 담당·기한을 회의록 액션아이템 표로 남기는 방법입니다.' },
  ],
  'work-contract-renewal-diff-table': [
    { slug: 'work-quote-comparison-table', reason: '갱신안의 단가·조건이 적정한지 세 견적서 비교표로 함께 확인해 보세요.' },
    { slug: 'work-price-increase-customer-notice', reason: '갱신 계약서에 단가 인상 조항이 있다면 적용일·인상률·사유를 넣어 거래처에 보낼 공지문을 미리 만들어 두세요.' },
    { slug: 'english-contract-red-flag-checklist', reason: '갱신안·영문 계약서에 불리한 조항이 보이면 조항별 쉬운 뜻과 수정 요청 영문 문장을 담은 체크표로 정리해 보세요.' },
  ],
  'english-delivery-damage-exchange-cs-replies': [
    { slug: 'english-business-decline-email-tones', reason: '고객 문의 답변이 거절·일정 조율과 겹치면 정중·표준·간결 세 톤으로 나눠 쓰는 방법을 함께 보세요.' },
    { slug: 'english-product-page-copy-faq', reason: '고객 문의에 답하기 전에 상품 상세페이지에 배송 기간과 반품·교환 조건을 영문 카피와 FAQ로 적어 두는 방법입니다.' },
    { slug: 'work-customer-complaint-reply-three-types', reason: '해외 고객 CS 답변과 같은 형식으로, 국내 고객 불만에는 사과·조치·보상·재발 방지까지 담은 답변 3종을 만들어 보세요.' },
  ],
  'english-us-uk-immigration-qa-cards': [
    { slug: 'english-conversation-roleplay', reason: '식당·공항·호텔 상황극으로 입을 푼 뒤 입국심사 질문 답변 카드로 이어 가세요.' },
    { slug: 'english-hotel-cancellation-refund-email', reason: '입국심사에서 숙소를 묻는 질문에 이어 호텔 관련 영문 이메일 문장표도 함께 보세요.' },
    { slug: 'english-interview-self-intro-followup', reason: '면접의 1분 자기소개·꼬리질문 답변표와 같은 카드 형식으로 짧게 답하는 연습입니다.' },
  ],
  // 2026-12-29 [오토레시피 주제] 메일(생활) 신규 2편. 구독료 점검 주제는 기존 subscription-autopay-check 와 겹쳐 제외.
  'car-tax-annual-prepay-table': [
    { slug: 'household-budget-2027-12-month-plan', reason: '1월에 몰리는 자동차세를 연납할지 정기납부할지 비교한 금액을 2027 예산표에 넣어 보세요.' },
    { slug: 'card-benefit-ai-rules', reason: '자동차세 납부에 쓸 카드의 전월 실적·혜택 한도 규칙을 먼저 정리해 두면 비교가 쉬워집니다.' },
    { slug: 'subscription-autopay-check', reason: '매달 빠져나가는 구독·자동결제와 함께 1월에 한 번에 나가는 자동차세도 점검표로 정리하세요.' },
  ],
  'health-checkup-result-4week-plan': [
    { slug: 'indemnity-insurance-claim-docs-checklist', reason: '검진 후 재검·진료를 받으면 진료·약제비 영수증을 실손보험 청구 서류 점검표로 이어서 정리하세요.' },
    { slug: 'ai-weekly-plan-table', reason: '4주 실천 행동과 점검일을 요일별 주간 계획표로 옮겨 매주 확인하는 방법입니다.' },
    { slug: 'newyear-goal-2027-weekly-plan', reason: '4주 실천표의 점검일을 2027 새해 목표 주간 실행표와 달성률 체크표에 붙여 보세요.' },
  ],
  // 2026-12-30 [오토레시피 주제] 메일(투자) 신규 3편. 배당 비교표는 단일 배당 결정 공시 확인표로, 사업보고서 리스크 요약표는 감사보고서 감사의견 확인표로 이어지게 연결.
  'invest-cash-dividend-disclosure-checklist': [
    { slug: 'invest-dividend-stock-compare-table', reason: '이번 배당 결정 공시를 확인한 뒤 여러 해 배당 이력과 배당성향을 공시 원문으로 비교하는 표로 이어집니다.' },
    { slug: 'invest-three-statements-checklist', reason: '배당 총액이 나오는 배당 재원과 이익은 재무제표 3표 체크리스트로 확인하고 검산합니다.' },
    { slug: 'invest-financial-statement-reading', reason: '공시 항목과 재무제표 용어가 낯설다면 원문 숫자 검산표 만들기를 먼저 보세요.' },
  ],
  'invest-overseas-capital-gains-tax-summary': [
    { slug: 'invest-asset-tracker-sheet', reason: '해외 거래 손익을 정리한 뒤 자산 숫자를 한 표에서 직접 검산하는 방법입니다.' },
    { slug: 'invest-trade-journal-review', reason: '신고 전에 거래 이유와 결과를 매매일지·복기 노트로 되돌아보는 방법입니다.' },
    { slug: 'invest-pension-isa-account-compare', reason: '해외 거래 손익 정리와 함께 연금 계좌의 한도·세제·인출 조건은 공식 안내로 비교표에 정리해 보세요.' },
  ],
  'invest-audit-report-opinion-checklist': [
    { slug: 'invest-annual-report-risk-table', reason: '감사보고서의 감사의견을 확인한 뒤 사업보고서에 직접 쓴 위험 문장도 원문 위치와 함께 모아 보세요.' },
    { slug: 'invest-three-statements-checklist', reason: '감사보고서가 근거로 삼는 재무상태표·손익계산서·현금흐름표를 같은 순서로 확인하고 검산합니다.' },
    { slug: 'invest-financial-statement-reading', reason: '감사보고서의 문단과 재무제표 용어가 낯설다면 공시 읽기 가이드를 먼저 보세요.' },
  ],
  // 2026-12-31 [오토레시피 주제] 메일(업무) 신규 3편. 단가 인상 공지문·채용 면접 평가표·고객 불만 답변 3종.
  'work-price-increase-customer-notice': [
    { slug: 'work-quote-comparison-table', reason: '인상률을 안내하기 전에 거래처 견적서 세 장을 같은 조건으로 비교해 근거를 먼저 확인해 보세요.' },
    { slug: 'work-contract-renewal-diff-table', reason: '단가 인상은 계약 갱신안과 달라진 조항을 비교표로 정리한 뒤 공지문에 옮기면 빠뜨리는 조항이 줄어듭니다.' },
    { slug: 'work-email-tone-three-versions', reason: '같은 단가 조정 내용을 정중·표준·간결 세 톤으로 나란히 써 보고 거래처에 맞는 톤을 고르는 방법입니다.' },
  ],
  'work-interview-question-scorecard': [
    { slug: 'english-interview-self-intro-followup', reason: '지원자가 준비하는 1분 자기소개·꼬리질문 답변표를 반대편에서 보면 면접 질문과 좋은 답변 신호를 잡기 쉬워집니다.' },
    { slug: 'english-resume-achievement-bullets', reason: '이력서의 성과 문장이 어떻게 쓰이는지 보면 그 숫자를 확인하는 경력 확인 질문을 만들 수 있습니다.' },
    { slug: 'work-handover-checklist', reason: '면접 평가표로 채용을 마친 뒤에는 새 담당자에게 전달할 업무 인수인계서를 체크리스트로 정리하세요.' },
  ],
  'work-customer-complaint-reply-three-types': [
    { slug: 'work-email-tone-three-versions', reason: '같은 불만 답변을 정중·표준·간결 세 톤으로 나란히 써 보고 채널에 맞는 톤을 고르는 방법입니다.' },
    { slug: 'english-delivery-damage-exchange-cs-replies', reason: '해외 고객의 배송 지연·파손·교환 문의에 답하는 영문 CS 답변 3종과 같은 세 상황 구조를 비교해 보세요.' },
    { slug: 'english-product-page-copy-faq', reason: '반품·교환 불만이 반복된다면 상세페이지에 배송 기간과 반품 조건을 영문 카피와 FAQ로 먼저 적어 두는 방법입니다.' },
  ],
  // 2026-12-31 애드센스 '가치가 별로 없는 콘텐츠' 방어용 E-E-A-T 보강 — 심층 비교·실전 실패기 5편(template: longform).
  // 프롬프트 템플릿이 아니라 비교표·고치기 전후·판단 기준·검증 루틴·'이럴 땐 공식·전문가'를 담은 롱폼 가이드다.
  'ai-assistant-work-comparison': [
    { slug: 'ai-about-me-one-page', reason: 'AI에게 알려 줄 내 업무 규칙과 말투를 한 장으로 먼저 정리해 두면 어느 앱에서든 비교가 쉬워집니다.' },
    { slug: 'work-email-tone-three-versions', reason: '글쓰기 작업의 결과를 정중·표준·간결 세 톤으로 나눠 보고 내 업무에 맞는 쪽을 고르는 방법입니다.' },
    { slug: 'ai-message-reply-drafts', reason: '짧은 메일 초안을 AI로 잡고 내가 고치는 흐름과 함께 보면 글쓰기 비교 기준이 잡힙니다.' },
  ],
  'ai-prompt-fail-7-reasons': [
    { slug: 'ai-about-me-one-page', reason: '프롬프트 맨 앞에 넣을 내 소개·말투·규칙을 한 장으로 정리하는 방법입니다.' },
    { slug: 'ai-assistant-work-comparison', reason: '고친 프롬프트를 ChatGPT·Claude·Gemini에 같은 조건으로 넣어 비교하는 기준표입니다.' },
    { slug: 'ai-household-budget-table', reason: '표·숫자 프롬프트의 6칸(역할·목표·자료·형식·금지·검증)을 실제 가계부 표에 적용해 보는 예입니다.' },
  ],
  'ai-tax-legal-calculation-safety': [
    { slug: 'jeonse-contract-registry-check', reason: '세금·계약 문구를 공식 안내로 확인하듯, 전세 계약 전 등기부등본과 임대인을 대조하는 가이드입니다.' },
    { slug: 'yearend-tax-2026-what-changed', reason: '올해 바뀐 제도를 먼저 확인해 AI 답의 기준일이 맞는지 가려내는 데 씁니다.' },
    { slug: 'card-spending-ratio-check-2026', reason: '카드 사용액·소득공제 비율 계산을 계산기로 검산하는 가이드입니다.' },
  ],
  'ai-household-budget-receipt-errors': [
    { slug: 'ai-household-budget-table', reason: '가계부 표를 처음 만드는 가이드로, 만든 표를 이 글의 검산법으로 확인하세요.' },
    { slug: 'ai-receipt-memo-cleanup', reason: '흩어진 영수증·결제 메모를 목록으로 옮기는 단계에서 중복과 환불을 구분하는 방법입니다.' },
    { slug: 'household-budget-2027-12-month-plan', reason: '검산한 지출을 12개월 예산표로 옮겨 달마다 확인하는 다음 단계입니다.' },
  ],
  'english-business-email-ai-translation': [
    { slug: 'english-sentence-correction-3levels', reason: '같은 문장을 초급·자연스러운·비즈니스 3단 톤으로 고쳐 보는 가이드입니다.' },
    { slug: 'english-business-decline-email-tones', reason: '거절·조율 상황의 영문 이메일을 정중·표준·간결 세 톤으로 비교하는 가이드입니다.' },
    { slug: 'work-email-tone-three-versions', reason: '영어로 옮기기 전에 한국어 원문의 톤을 먼저 정리하는 가이드입니다.' },
  ],
  // 2027-01-01 [오토레시피 주제] 메일(공부) 신규 3편. 실기 부분점수 채점표·틀린 문제 7일 재풀이 복습표·국어 문법 규칙 암기카드.
  'study-practical-exam-partial-credit-grading': [
    { slug: 'study-wrong-answer-cause-notes', reason: '채점표에서 감점 사유를 확인한 뒤, 왜 틀렸는지 5가지 원인으로 나눠 고치는 방법입니다.' },
    { slug: 'study-textbook-chapter-exam-evidence-table', reason: '감점된 핵심 용어는 교재 한 챕터 예상문제·답안 근거표로 근거 문장과 페이지까지 확인하세요.' },
    { slug: 'study-certificate-d30-weekly-plan', reason: '기출 풀이 주차를 D-30 주간 학습표에 넣고, 매주 채점 결과로 약한 단원을 다시 잡는 방법입니다.' },
  ],
  'study-wrong-answer-7day-resolve-plan': [
    { slug: 'study-practical-exam-partial-credit-grading', reason: '틀린 문제를 추릴 때 내가 쓴 답안을 모범답안과 부분점수 기준으로 채점해 감점 사유까지 남기는 방법입니다.' },
    { slug: 'study-wrong-answer-cause-notes', reason: '재풀이 전에 틀린 이유를 5가지 원인으로 나눠 두면 같은 유형을 다시 틀리는 일이 줄어듭니다.' },
    { slug: 'study-exam-7day-review-quiz', reason: '시험 7일 전 범위별 복습 계획과 연습용 예상문제로 새 문제를 먼저 풀어 본 뒤 이 재풀이 표로 이어 가세요.' },
  ],
  'study-korean-grammar-rule-cards': [
    { slug: 'study-wrong-answer-7day-resolve-plan', reason: '만든 규칙 암기카드를 7일 재풀이 복습표에 넣어 확인 문제를 다시 푸는 날짜와 통과 기준을 잡으세요.' },
    { slug: 'study-wrong-answer-cause-notes', reason: '문법 선지를 틀린 이유를 원인별로 나눠 두면 암기카드에 담을 규칙이 더 또렷해집니다.' },
    { slug: 'study-exam-7day-review-quiz', reason: '시험 7일 전에는 암기카드의 확인 문제로 복습하고, 하루 분량 계획표에 카드 점검 시간을 넣어 보세요.' },
  ],
  // 2027-01-02 [오토레시피 주제] 메일(영어) 신규 2편. 영문 계약서 독소조항 체크표·해외 판매 상품 상세페이지 영문 카피·FAQ.
  'english-contract-red-flag-checklist': [
    { slug: 'work-contract-renewal-diff-table', reason: '두 계약서의 달라진 조항을 비교표로 뽑은 뒤, 영문 계약서 원문은 조항별로 풀어 불리한 점과 수정 요청 문장까지 정리해 보세요.' },
    { slug: 'english-business-decline-email-tones', reason: '계약서 수정 요청을 보내고 조율할 때 정중·표준·간결 세 톤의 영문 이메일로 다듬는 방법입니다.' },
    { slug: 'labor-contract-annual-leave-check', reason: '계약서 문구를 항목별로 대조하는 같은 방식을 근로계약서와 급여명세서에 적용한 가이드입니다.' },
  ],
  'english-product-page-copy-faq': [
    { slug: 'english-delivery-damage-exchange-cs-replies', reason: '상세페이지의 반품·교환 안내를 보고 온 해외 고객의 배송 지연·파손·교환 문의에 답하는 영문 CS 답변 3종입니다.' },
    { slug: 'work-customer-complaint-reply-three-types', reason: '상세페이지의 반품·교환 조건으로도 풀리지 않는 불만에 사과·조치·재발 방지까지 담은 답변 3종을 만드는 방법입니다.' },
    { slug: 'english-sentence-correction-3levels', reason: '상세페이지 카피 문장을 초급·자연스러운·비즈니스 3단으로 고쳐 더 짧고 자연스럽게 다듬는 방법입니다.' },
  ],
  // 2027-01-01 애드센스 대응 심층 비교·실전 점검표 5편(template: longform) — 계약·거래·여행·노무·PC 점검.
  'jeonse-contract-registry-check': [
    { slug: 'moveout-restoration-deposit-checklist', reason: '계약이 끝날 때 보증금을 돌려받기 위해 찍어 둘 사진과 집주인에게 보낼 문구를 정리한 가이드입니다.' },
    { slug: 'ai-tax-legal-calculation-safety', reason: '계약·법령·숫자를 공식 안내와 교차 검증하는 같은 루틴을 다룹니다.' },
    { slug: 'household-budget-2027-12-month-plan', reason: '전세 보증금·월세 부담을 12개월 예산표에 넣어 미리 준비하는 방법입니다.' },
  ],
  'secondhand-trade-scam-checklist': [
    { slug: 'ai-message-reply-drafts', reason: '거래를 거절하거나 확인을 요청할 때 쓸 문구를 정중하게 다듬는 가이드입니다.' },
    { slug: 'ai-tax-legal-calculation-safety', reason: '분쟁·법률 문제를 공식 기관 안내로 확인하는 같은 루틴입니다.' },
    { slug: 'moveout-restoration-deposit-checklist', reason: '이사 전 안 쓰는 가구·가전을 정리할 때 거래 확인 기준을 함께 점검해 보세요.' },
  ],
  'travel-money-exchange-roaming-compare': [
    { slug: 'holiday-leave-plan-2027', reason: '연차를 붙여 여행 날짜를 먼저 잡고 경비를 준비하는 가이드입니다.' },
    { slug: 'english-us-uk-immigration-qa-cards', reason: '출국·입국 때 자주 나오는 질문과 영어 답변을 미리 준비하는 가이드입니다.' },
    { slug: 'english-hotel-cancellation-refund-email', reason: '여행 일정이 바뀌었을 때 보낼 영문 문장표를 정리한 가이드입니다.' },
  ],
  'labor-contract-annual-leave-check': [
    { slug: 'work-contract-renewal-diff-table', reason: '계약서 두 장을 조항별로 나란히 놓고 달라진 부분만 뽑는 같은 방법을 다룹니다.' },
    { slug: 'ai-tax-legal-calculation-safety', reason: '금액·기한·법 조항을 공식 안내와 교차 검증하는 루틴입니다.' },
    { slug: 'work-handover-checklist', reason: '퇴사·휴가 전에 남은 업무와 연차·정산 항목을 함께 정리하는 가이드입니다.' },
  ],
  'windows-pc-slow-storage-check': [
    { slug: 'android-gdrive-obsidian-sync', reason: 'PC 저장공간과 동기화 폴더를 정리하는 방법을 함께 살펴보세요.' },
    { slug: 'ai-widget-startpage-tweaks', reason: 'PC 시작 화면을 가볍게 정리하는 가이드입니다.' },
    { slug: 'ai-assistant-work-comparison', reason: 'AI에게 점검표·비교표를 맡길 때 어느 앱이 어떤 작업에 맞는지 비교한 가이드입니다.' },
  ],
};

/** 이 글에서 함께 보여 줄 짝(최대 n개). 목록에 없는 글은 빈 배열. */
export function curatedRelated(slug: string, n = 3): CuratedRelated[] {
  return (RELATED_GUIDES[slug] ?? []).slice(0, n);
}
