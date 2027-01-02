// 레시피 "결과물 미리보기" 예시 데이터.
//
// 표·캘린더·알림·초안 네 가지 형태만 쓴다. 화면(ResultPreview.astro)은 이 데이터를 그대로 그리므로
// 여기 문구는 화면에 보이는 예시 문장이다. 개인 정보·실제 계정·실제 기관명은 넣지 않는다(플레이스홀더만).
// slug 는 src/content/recipes/<slug>.md 와 같아야 하고, tests/result-preview.test.ts 가 확인한다.

export type PreviewKind = 'table' | 'calendar' | 'alert' | 'draft';

export interface PreviewContent {
  /** 미리보기 창 제목 */
  title: string;
  /** 무엇이 나오는지 한 줄 설명 */
  caption: string;
  table?: { columns: string[]; rows: string[][]; footer?: string };
  calendar?: { dow: string[]; cells: string[][] };
  alert?: { sender: string; items: { time: string; title: string; body: string[] }[] };
  draft?: { items: { label: string; text: string }[] };
}

export interface PreviewSpec {
  slug: string;
  kind: PreviewKind;
  ko: PreviewContent;
  /** 영어 화면용. 영어 가이드가 있는 레시피만 넣는다. */
  en?: PreviewContent;
}

export const RESULT_PREVIEWS: PreviewSpec[] = [
  {
    slug: 'ai-household-budget-table',
    kind: 'table',
    ko: {
      title: '우리 집 가계부 12월',
      caption: '대화로 정리한 지출이 표 한 장으로 남습니다.',
      table: {
        columns: ['날짜', '내용', '분류', '금액'],
        rows: [
          ['12/01', '장보기', '식비', '-48,200'],
          ['12/02', '버스', '교통', '-3,000'],
          ['12/03', '커피', '여가', '-4,500'],
          ['12/05', '급여', '수입', '+2,800,000'],
        ],
        footer: '이번 달 합계 -1,284,000원 · 식비 38%',
      },
    },
    en: {
      title: 'December budget',
      caption: 'The spending you sort out in chat ends up as one table.',
      table: {
        columns: ['Date', 'Item', 'Type', 'Amount'],
        rows: [
          ['12/01', 'Market', 'Food', '-48,200'],
          ['12/02', 'Bus', 'Travel', '-3,000'],
          ['12/03', 'Coffee', 'Fun', '-4,500'],
          ['12/05', 'Salary', 'Income', '+2,800,000'],
        ],
        footer: 'December total -1,284,000 KRW · Food 38%',
      },
    },
  },
  {
    slug: 'ai-receipt-memo-cleanup',
    kind: 'table',
    ko: {
      title: '영수증 메모 정리',
      caption: '흩어진 메모를 표로 바꿔 한 달 지출을 확인합니다.',
      table: {
        columns: ['날짜', '가게', '금액', '분류'],
        rows: [
          ['12/02', '편의점', '5,800', '식비'],
          ['12/03', '주유소', '62,000', '교통'],
          ['12/04', '약국', '8,900', '건강'],
        ],
        footer: '3건 · 76,700원을 표 한 장으로 정리',
      },
    },
    en: {
      title: 'Clean receipt notes',
      caption: 'Scattered notes become a table you can check in one look.',
      table: {
        columns: ['Date', 'Shop', 'Amount', 'Type'],
        rows: [
          ['12/02', 'Store', '5,800', 'Food'],
          ['12/03', 'Fuel', '62,000', 'Travel'],
          ['12/04', 'Pharmacy', '8,900', 'Health'],
        ],
        footer: '3 items · 76,700 KRW in one table',
      },
    },
  },
  {
    slug: 'ai-weekly-plan-table',
    kind: 'calendar',
    ko: {
      title: '이번 주 계획',
      caption: '말로 정리한 일정이 요일 칸에 들어간 주간 표로 나옵니다.',
      calendar: {
        dow: ['월', '화', '수', '목', '금', '토', '일'],
        cells: [
          ['회의', '업무'],
          ['연락'],
          ['치과'],
          ['운동'],
          ['정리'],
          ['마트'],
          ['휴식'],
        ],
      },
    },
    en: {
      title: 'This week',
      caption: 'A plan you describe in words comes back as a weekly grid.',
      calendar: {
        dow: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        cells: [
          ['Meet', 'Tasks'],
          ['Call'],
          ['Clinic'],
          ['Gym'],
          ['Plan'],
          ['Shop'],
          ['Rest'],
        ],
      },
    },
  },
  {
    slug: 'rss-gemini-telegram-digest',
    kind: 'alert',
    ko: {
      title: '아침 요약 알림',
      caption: '매일 정해진 시각에 요약이 텔레그램으로 도착합니다.',
      alert: {
        sender: '요약 봇',
        items: [
          {
            time: '07:00',
            title: '오늘의 새 글 3건',
            body: ['· 새 모델 공개: 무료 한도가 늘었습니다', '· 요금 인상 예고: 다음 달부터', '· 자동화 사례: 하루 1회 보고서'],
          },
          {
            time: '07:01',
            title: '어제 많이 읽은 글',
            body: ['· 초보자가 가장 많이 막히는 지점 정리'],
          },
        ],
      },
    },
  },
  {
    slug: 'public-data-bid-telegram-alert',
    kind: 'alert',
    ko: {
      title: '공고 알림',
      caption: '내 키워드가 든 새 공고만 한 통씩, 마감일과 함께 알려 줍니다.',
      alert: {
        sender: '공고 알림 봇',
        items: [
          { time: '08:37', title: '[새 공고] ○○구청 홈페이지 개편 용역', body: ['· 기관 ○○구청 · 마감 12/24 10:00'] },
          { time: '08:37', title: '[새 공고] △△공단 전산 유지보수 용역', body: ['· 기관 △△공단 · 마감 12/26 17:00'] },
        ],
      },
    },
  },
  {
    slug: 'macrodroid-card-alert-gmail',
    kind: 'alert',
    ko: {
      title: '결제 알림',
      caption: '카드 승인 문자를 메일로 받아 쓰는 만큼만 알려 줍니다.',
      alert: {
        sender: '카드 알림',
        items: [{ time: '12:31', title: '승인 12,000원', body: ['· 일시불 · 온라인 결제'] }],
      },
    },
    en: {
      title: 'Card alert',
      caption: 'Card approval texts arrive as mail, and only what matters is pushed to you.',
      alert: {
        sender: 'Card alerts',
        items: [{ time: '12:31', title: 'Approved 12,000 KRW', body: ['· One-time payment · Online'] }],
      },
    },
  },
  {
    slug: 'ai-message-reply-drafts',
    kind: 'draft',
    ko: {
      title: '답장 초안 3개',
      caption: '상황에 맞는 답장 후보를 골라 바로 복사할 수 있습니다.',
      draft: {
        items: [
          { label: '정중한 거절', text: '연락 주셔서 감사합니다. 이번 일정은 어려울 것 같아 다음 기회에 인사드리겠습니다.' },
          { label: '일정 조정', text: '그날은 어려워서 다음 주 화요일 오후는 어떠실까요?' },
          { label: '짧은 확인', text: '말씀 감사합니다. 확인하고 다시 연락드리겠습니다.' },
        ],
      },
    },
  },
  {
    slug: 'yearend-tax-2026-missed-deduction-checklist',
    kind: 'table',
    ko: {
      title: '연말정산 누락 점검표',
      caption: '놓치기 쉬운 공제를 항목별로 확인할 수 있는 셀프 점검표가 나옵니다.',
      table: {
        columns: ['점검 항목', '확인할 것', '해당', '메모'],
        rows: [
          ['예체능 학원비', '12월 31일 기준 나이·학년, 월 단위·주 1회 이상', '확인 필요', '교과목 학원 제외'],
          ['카드 소득공제 한도', '총급여 구간·기본공제 대상 아이 수', '해당 가능', '간소화 자료 확인'],
          ['고향사랑기부금', '올해 기부 내역', '확인 필요', '영수증 준비'],
          ['월세', '무주택·계약서', '확인 필요', '이체 내역 보관'],
        ],
        footer: '예시의 숫자와 이름은 임의입니다 · 최종 확인은 국세청 안내로',
      },
    },
  },
  {
    slug: 'card-spending-ratio-check-2026',
    kind: 'table',
    ko: {
      title: '결제수단별 소비 비율',
      caption: '결제수단별 사용액과 공제율을 한 표로 보고 내 소비 비율을 점검합니다.',
      table: {
        columns: ['결제수단', '사용액', '비율', '공제율'],
        rows: [
          ['신용카드', '1,000만원', '50%', '15%'],
          ['체크카드', '800만원', '40%', '30%'],
          ['현금영수증', '200만원', '10%', '30%'],
          ['그중 대중교통', '100만원', '5%', '40%'],
        ],
        footer: '가상 숫자 예시 · 그중 행은 체크카드에 포함된 부분집합 · 총급여 25% 초과분부터 공제 대상',
      },
    },
  },
  {
    slug: 'yearend-tax-2026-what-changed',
    kind: 'draft',
    ko: {
      title: '달라진 공제 확인 결과',
      caption: '올해 바뀐 공제 중 내가 해당할 수 있는 항목만 문장으로 정리됩니다.',
      draft: {
        items: [
          { label: '예체능 학원비', text: '2026-12-31 기준 9세 미만 또는 초등 2학년 이하 아이의 미술 학원비는 올해부터 교육비 세액공제 대상일 수 있습니다. 간소화에 없으면 교육비납입증명서를 준비하세요.' },
          { label: '고향사랑기부금', text: '10만원 초과~20만원 구간 세액공제율이 올라 기부 영수증을 확인할 만합니다.' },
          { label: '결혼세액공제', text: '2026-12-31까지 혼인신고한 경우에 해당할 수 있어 날짜 확인이 필요합니다.' },
        ],
      },
    },
  },
  {
    slug: 'household-budget-2027-12-month-plan',
    kind: 'table',
    ko: {
      title: '2027 12개월 예산표',
      caption: '월별 수입·지출·큰 지출을 넣으면 남는 돈과 적자 달이 표로 나옵니다.',
      table: {
        columns: ['월', '수입', '고정', '변동', '저축', '큰 지출', '남는 돈', '누적'],
        rows: [
          ['1월', '300', '120', '90', '50', '0', '40', '40'],
          ['2월', '300', '120', '90', '50', '30', '10', '50'],
          ['3월', '300', '120', '90', '50', '40', '0', '50'],
          ['8월', '300', '120', '90', '50', '80', '-40', '150'],
          ['12월', '300', '120', '90', '50', '50', '-10', '220'],
        ],
        footer: '단위 만원 · 가상 숫자 · 일부 달만 표시 · 8월·12월은 적자지만 누적 잔액으로 메움',
      },
    },
  },
  {
    slug: 'annual-goal-2027-monthly-action-plan',
    kind: 'calendar',
    ko: {
      title: '2027 월별 실행계획',
      caption: '연간 목표가 열두 달 칸에 나뉘어 들어간 월별 계획으로 나옵니다.',
      calendar: {
        dow: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
        cells: [
          ['걷기 시작'],
          ['책 1권'],
          ['걷기 늘리기'],
          ['점검'],
          ['책 1권'],
          ['중간 정리'],
          ['휴식 주간'],
          ['책 1권'],
          ['걷기 유지'],
          ['점검'],
          ['책 1권'],
          ['한 해 돌아보기'],
        ],
      },
    },
  },
  {
    slug: 'newyear-goal-2027-weekly-plan',
    kind: 'table',
    ko: {
      title: '2027 새해 목표 주간 실행표',
      caption: '연간 목표가 월간 마일스톤을 거쳐 이번 주 요일별 실행표와 달성률 체크표로 바뀝니다.',
      table: {
        columns: ['요일', '할 일', '예상 시간', '체크'],
        rows: [
          ['월', '20분 걷기', '20분', '□'],
          ['화', '휴식', '0분', '□'],
          ['수', '20분 걷기', '20분', '□'],
          ['금', '20분 걷기', '20분', '□'],
          ['일', '주간 점검', '10분', '□'],
        ],
        footer: '가상 목표 예시 · 달성률 = 한 횟수 ÷ 계획 횟수 × 100',
      },
    },
  },
  {
    slug: 'english-conversation-roleplay',
    kind: 'draft',
    ko: {
      title: '오늘의 영어 표현 5개',
      caption: '상황극 대화에서 내 문장과 자연스러운 표현을 비교한 뒤 오늘의 표현 5개가 정리됩니다.',
      draft: {
        items: [
          { label: '자리 요청', text: 'A table for two, please. — 두 명 자리 부탁합니다.' },
          { label: '메뉴 요청', text: 'Could I see the menu, please? — 메뉴판 좀 볼 수 있을까요?' },
          { label: '주문', text: "I'd like the pasta, please. — 파스타로 할게요." },
          { label: '계산서 요청', text: 'Could we get the check, please? — 계산서 좀 주시겠어요?' },
          { label: '카드 결제', text: 'Can I pay by card? — 카드로 결제할 수 있나요?' },
        ],
      },
    },
  },
  {
    slug: 'holiday-leave-plan-2027',
    kind: 'calendar',
    ko: {
      title: '2027 황금연휴 한눈에 보기',
      caption: '2027년 공휴일과 연차를 붙인 황금연휴가 월별 칸에 들어간 달력으로 나옵니다.',
      calendar: {
        dow: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
        cells: [
          ['1/1~3'],
          ['2/6~9', '2/6~11'],
          ['2/27~3/1'],
          [],
          ['5/1~3', '5/1~5', '5/5'],
          ['6/6'],
          ['7/17~19'],
          ['8/14~16', '8/14~18'],
          ['9/14~16', '9/11~19'],
          ['10/2~4', '10/9~11'],
          [],
          ['12/25~27'],
        ],
      },
    },
  },
  {
    slug: 'ai-year-review-2026',
    kind: 'table',
    ko: {
      title: '2026 연말 결산 카드',
      caption: '대화 기록에서 뽑은 올해의 키워드 3·성취 3·2027 습관 1이 카드 한 장으로 정리됩니다.',
      table: {
        columns: ['구분', '2026 결산'],
        rows: [
          ['올해의 키워드 3', '기록 · 회복 · 배움'],
          ['가장 큰 성취 3', '주 5일 기록 30주 · 첫 발표 · 주 2회 걷기 6개월'],
          ['배운 점', '작게 정하고 매주 확인하는 방식이 오래 간다'],
          ['2027 습관 1', '잠들기 전 10분 메모'],
        ],
        footer: '가상 내용 예시 · 이름·회사명은 지우고 붙여넣기',
      },
    },
  },
  {
    slug: 'work-yearend-report-2026',
    kind: 'table',
    ko: {
      title: '2026 연말 업무 성과 요약표',
      caption: '올해 한 일 메모가 분기별 성과와 수치 출처가 붙은 표로 정리됩니다.',
      table: {
        columns: ['분기', '한 일', '달라진 점', '수치와 출처'],
        rows: [
          ['2분기', '고객 A 문의 응대 표준 답변 정리', '응대 시간이 짧아짐', '15분 → 10분(응대 기록 화면)'],
          ['3분기', '주간 보고 양식 통일', '작성 시간이 절반으로 줄어듦', '2시간 → 1시간(내 기록)'],
          ['4분기', '표준 답변 보완', '신규 담당자 교육이 쉬워짐', '수치 없음'],
        ],
        footer: '가상 내용 예시 · 숫자는 원본과 맞춰 본 뒤 사용',
      },
    },
  },
  {
    slug: 'invest-asset-tracker-sheet',
    kind: 'table',
    ko: {
      title: '투자 자산별 비중표 (연습용)',
      caption: '가상 숫자로 비중과 계산식이 함께 나옵니다. 계산기로 검산한 뒤 내 표에 옮깁니다.',
      table: {
        columns: ['자산', '평가금액', '비중(%)', '계산식'],
        rows: [
          ['자산 A', '300만원', '50.0', '300 ÷ 600 × 100'],
          ['자산 B', '200만원', '33.3', '200 ÷ 600 × 100'],
          ['자산 C', '100만원', '16.7', '100 ÷ 600 × 100'],
        ],
        footer: '가상 숫자 예시 · 투자 권유 아님 · 계산기로 검산',
      },
    },
  },
  {
    slug: 'english-sentence-correction-3levels',
    kind: 'table',
    ko: {
      title: '내 영어 문장 3단 비교표',
      caption: '같은 뜻의 문장이 초급·자연스러운·비즈니스 버전으로 나란히 나옵니다.',
      table: {
        columns: ['내 문장', '초급', '자연스러운', '비즈니스'],
        rows: [
          [
            'I want to change the meeting schedule.',
            'I need to change our meeting time.',
            'Could we reschedule our meeting?',
            'I would like to ask whether we could reschedule our meeting.',
          ],
          ['Is it possible next week?', 'Is next week okay?', 'Would next week work for you?', 'Would sometime next week be convenient for you?'],
        ],
        footer: '가상 예시 · 중요한 메일은 사전이나 원어민 확인',
      },
    },
  },
  {
    slug: 'opic-mock-test-feedback',
    kind: 'table',
    ko: {
      title: '오픽 답변 피드백표',
      caption: '내 답변에서 좋았던 점과 고칠 점이 항목별로 정리되고, 더 나은 답변 예시가 이어집니다.',
      table: {
        columns: ['항목', '좋았던 점', '고칠 점', '한 줄 팁'],
        rows: [
          ['문장 길이', '핵심은 전달됨', '이유가 약함', 'because 뒤에 이유 한 문장 더'],
          ['시제', '현재형으로 습관 설명', 'movie 단수', 'movies on weekends'],
          ['어휘', '기본 단어 정확', '같은 단어 반복', 'relaxing 같은 표현 추가'],
        ],
        footer: '가상 예시 · 연습용이며 공식 점수와 다를 수 있음',
      },
    },
  },
  {
    slug: 'invest-financial-statement-reading',
    kind: 'table',
    ko: {
      title: '공시 핵심 숫자 검산표 (연습용)',
      caption: '원문 숫자와 증감 계산식, 원문 위치가 함께 나와 한 칸씩 대조할 수 있습니다.',
      table: {
        columns: ['항목', '이번 기간', '비교 기간', '증감과 계산식'],
        rows: [
          ['매출액', '1,200억', '1,000억', '+20.0% = (1,200−1,000)÷1,000×100'],
          ['영업이익', '90억', '100억', '−10.0% = (90−100)÷100×100'],
          ['부채총계', '800억', '700억', '+14.3% = (800−700)÷700×100'],
        ],
        footer: '가상 기업·가상 숫자 예시 · 투자 권유 아님 · 원문과 대조',
      },
    },
  },
  {
    slug: 'invest-trade-journal-review',
    kind: 'table',
    ko: {
      title: '결정과 결과 비교표 (연습용)',
      caption: '그때의 이유와 결과를 나눠서 보고, 운이 작용했을 가능성도 따로 적습니다.',
      table: {
        columns: ['거래', '결정의 이유', '결과와 계산식', '운의 가능성'],
        rows: [['상품 A', '주변 추천과 불안(근거 기록 없음)', '90−100 = −10만원', '기록에 없음']],
        footer: '가상 거래 예시 · 투자 권유 아님 · 판단은 내가 함',
      },
    },
  },
  {
    slug: 'subscription-autopay-check',
    kind: 'table',
    ko: {
      title: '구독·자동결제 점검표',
      caption: '항목별 월 환산 금액과 마지막으로 쓴 때가 표로 모이고, 해지 후보가 골라집니다.',
      table: {
        columns: ['항목', '주기', '금액', '마지막 사용', '월 환산'],
        rows: [
          ['영상 서비스', '월', '14,000원', '지난주', '14,000원'],
          ['음악 서비스', '월', '10,000원', '두 달 전', '10,000원'],
          ['클라우드', '연', '30,000원', '기억 안 남', '2,500원'],
          ['학습 앱', '월', '9,000원', '넉 달 전', '9,000원'],
        ],
        footer: '가상 항목 예시 · 월 합계 35,500원 · 해지는 공식 화면에서',
      },
    },
  },
  {
    slug: 'seollal-2027-prep-plan',
    kind: 'calendar',
    ko: {
      title: '2027 설 연휴 일정',
      caption: '설 연휴 4일의 할 일이 칸마다 들어간 일정표로 나옵니다.',
      calendar: {
        dow: ['2/6 토', '2/7 일', '2/8 월', '2/9 화'],
        cells: [['출발', '음식 준비'], ['설날', '차례·인사'], ['귀가'], ['대체공휴일', '쉬기']],
      },
    },
  },
  {
    slug: 'winter-break-study-schedule',
    kind: 'table',
    ko: {
      title: '겨울방학 주간 시간표',
      caption: '영어 15분 루틴이 매일 들어가고 일요일은 쉬는 날로 비워 둔 시간표가 나옵니다.',
      table: {
        columns: ['요일', '시간대', '과목', '할 일'],
        rows: [
          ['월', '오전 9시', '영어 15분 + 수학 복습', '단어 5개, 지난 단원 문제'],
          ['수', '오전 9시', '영어 15분 + 수학 복습', '틀린 문제 정리'],
          ['토', '오전 10시', '영어 15분', '쉬운 영상 듣기'],
          ['일', '-', '공부 없는 날', '휴식·가족 시간'],
        ],
        footer: '가상 조건 예시 · 컨디션에 맞게 시간을 줄이세요',
      },
    },
  },
  {
    slug: 'invest-fund-two-compare-table',
    kind: 'table',
    ko: {
      title: '상품 2개 비교표',
      caption: '공식 자료의 보수·지수·분배 주기를 같은 틀로 나란히 놓은 표가 나옵니다.',
      table: {
        columns: ['항목', '상품 A', '상품 B', '차이'],
        rows: [
          ['총보수(연)', '0.15%', '0.45%', 'B가 0.30%p 높음'],
          ['기초지수', '가상 지수 X', '가상 지수 Y', '서로 다름'],
          ['분배금 지급 주기', '분기', '연 1회', '주기가 다름'],
          ['1,000만원 가정 연 보수', '15,000원', '45,000원', '30,000원 차이'],
        ],
        footer: '가상 숫자 예시 · 추천이 아닌 정리 · 원문과 계산기로 검산',
      },
    },
  },
  {
    slug: 'invest-three-statements-checklist',
    kind: 'table',
    ko: {
      title: '재무제표 3표 체크리스트',
      caption: '세 표의 핵심 비율과 교차 검산 결과가 한 장으로 나옵니다.',
      table: {
        columns: ['확인 항목', '계산식', '2026년', '2025년'],
        rows: [
          ['유동비율', '유동자산 ÷ 유동부채', '150.0%', '136.8%'],
          ['부채비율', '부채 ÷ 자본', '100.0%', '100.0%'],
          ['영업이익률', '영업이익 ÷ 매출액', '7.5%', '10.0%'],
          ['현금흐름 합계', '영업+투자+재무', '+10 (현금 증감과 같음)', '-'],
        ],
        footer: '가상 기업 숫자 예시 · 투자 권유 아님 · 원문과 계산기로 검산',
      },
    },
  },
  {
    slug: 'invest-annual-report-risk-table',
    kind: 'table',
    ko: {
      title: '사업보고서 리스크 요약표',
      caption: '회사가 원문에 쓴 위험 문장을 분류와 원문 위치와 함께 모읍니다.',
      table: {
        columns: ['분류', '원문 인용(가상)', '원문 위치'],
        rows: [
          ['사업', '주요 원재료의 가격이 변동할 수 있습니다.', '사업의 내용'],
          ['재무', '환율 변동의 영향을 받을 수 있습니다.', '주석 > 위험관리'],
          ['법규와 소송', '계류 중인 소송이 있습니다.', '주석 > 우발부채'],
          ['기타', '일부 고객의 매출 비중이 높습니다.', '사업의 내용'],
        ],
        footer: '가상 문장 예시 · 가능성 점수 없음 · 투자 권유 아님',
      },
    },
  },
  {
    slug: 'study-cornell-lecture-notes',
    kind: 'table',
    ko: {
      title: '코넬식 복습 표',
      caption: '단서(질문)와 노트(내용)를 나눠 가려 놓고 복습할 수 있습니다.',
      table: {
        columns: ['단서(질문)', '노트(내용)'],
        rows: [
          ['광합성이란?', '식물이 빛으로 양분을 만드는 과정'],
          ['광합성의 재료는?', '이산화탄소와 물'],
          ['광합성이 일어나는 곳은?', '세포 속 엽록체'],
          ['광합성으로 나오는 것은?', '포도당과 산소'],
        ],
        footer: '가상 수업 필기 예시 · 필기에 없는 내용은 교재로 확인',
      },
    },
  },
  {
    slug: 'study-wrong-answer-cause-notes',
    kind: 'table',
    ko: {
      title: '오답 원인 분류표',
      caption: '틀린 이유를 5가지로 나눠 고치는 방법과 함께 정리합니다.',
      table: {
        columns: ['문제', '원인', '고치는 방법'],
        rows: [
          ['1번 일차방정식', '계산·표기 실수', '이항할 때 부호를 바꾼다'],
          ['3번 직사각형 둘레', '비슷한 개념 헷갈림', '둘레와 넓이 공식을 나란히 적는다'],
          ['5번 옳지 않은 것', '문제 잘못 읽음', '조건에 동그라미를 친다'],
          ['10번 서술형', '시간 부족', '시간 배분부터 정한다'],
        ],
        footer: '가상 문제 예시 · 원인 분류는 내 기억에 맞게 고치세요',
      },
    },
  },
  {
    slug: 'study-exam-7day-review-quiz',
    kind: 'table',
    ko: {
      title: '시험 7일 복습 계획표',
      caption: 'D-7부터 D-1까지 하루 분량과 예상문제 수가 나옵니다.',
      table: {
        columns: ['날', '범위', '복습 방법', '예상문제'],
        rows: [
          ['D-7', '광합성', '책 덮고 한 쪽 말해 보기', '3'],
          ['D-5', '소화', '그림 그려 순서 설명', '3'],
          ['D-2', '4단원 모의 풀이', '시간을 재고 풀기', '8'],
          ['D-1', '가볍게 훑기', '체크리스트만 확인', '0'],
        ],
        footer: '가상 범위 예시 · 예상문제는 연습용이며 실제 출제와 관계없음',
      },
    },
  },
  {
    slug: 'english-roleplay-10min-drill',
    kind: 'table',
    ko: {
      title: '10분 역할극 교정표',
      caption: '2분 준비·6분 대화·2분 정리 뒤 내 문장 교정표가 남습니다.',
      table: {
        columns: ['내 문장', '자연스러운 표현', '이유'],
        rows: [
          ['I want to change this to bigger.', "I'd like to exchange this for a larger size.", '교환은 exchange, “~로”는 for'],
          ['Here is my receipt.', 'Here is my receipt.', '이미 자연스러워요'],
        ],
        footer: '가상 상황 예시 · 내일 다시 말할 문장 3개도 함께 나옵니다',
      },
    },
  },
  {
    slug: 'english-shadowing-sentence-table',
    kind: 'table',
    ko: {
      title: '쉐도잉 문장표',
      caption: '끊어 읽기와 강세 단어, 연습 횟수 체크 칸이 한 장에 나옵니다.',
      table: {
        columns: ['번호', '문장', '끊어 읽기', '연습 횟수'],
        rows: [
          ['1', 'Could you send me the file by Friday?', 'Could you send me the file / by Friday?', '0/5'],
          ['2', "I'm running a few minutes late.", "I'm running / a few minutes late.", '0/5'],
          ['3', 'Let me check and get back to you.', 'Let me check / and get back to you.', '0/5'],
        ],
        footer: '참고용 표시 · 발음은 소리 자료로 직접 확인하세요',
      },
    },
  },
  {
    slug: 'english-meeting-30sec-script',
    kind: 'table',
    ko: {
      title: '회의 발언 교정표',
      caption: '30초 스크립트와 함께 내 영어 문장이 교정표로 나옵니다.',
      table: {
        columns: ['내 문장', '교정', '이유'],
        rows: [
          ['I think we should delay release because test is not finish.', 'I think we should delay the release because the tests are not finished yet.', 'the, 복수형, finished'],
          ['Can you confirm date until tomorrow?', 'Could we confirm the date by tomorrow?', '기한은 by, 정중한 could'],
          ['We found two bug.', 'We found two bugs.', '둘 이상은 s'],
        ],
        footer: '가상 회의 예시 · 스크립트 57단어(말하기 속도에 따라 시간이 달라집니다)',
      },
    },
  },
  {
    slug: 'work-meeting-minutes-action-items',
    kind: 'table',
    ko: {
      title: '회의록 액션아이템 표',
      caption: '결정 사항과 담당·기한이 있는 할 일이 표로 남습니다.',
      table: {
        columns: ['번호', '할 일', '담당', '기한', '상태'],
        rows: [
          ['1', '최종 점검 체크리스트를 작성한다', '담당자 A', '12월 23일(수)', '대기'],
          ['2', '점검 결과를 팀 문서에 공유한다', '담당자 B', '12월 24일(목)', '대기'],
          ['3', '고객 안내문 초안을 쓴다', '확인 필요', '확인 필요', '대기'],
        ],
        footer: '가상 회의 예시 · 메모에 없는 담당·기한은 확인 필요로 남깁니다',
      },
    },
  },
  {
    slug: 'work-email-tone-three-versions',
    kind: 'draft',
    ko: {
      title: '업무 이메일 톤 3종',
      caption: '같은 요청이 정중·표준·간결 세 가지 말투로 나란히 나옵니다.',
      draft: {
        items: [
          { label: '정중', text: '수신자님, 안녕하십니까. 주간 자료 파일을 금요일까지 보내 주실 수 있을지 정중히 부탁드립니다. 감사합니다.' },
          { label: '표준', text: '수신자님, 안녕하세요. 주간 자료 파일을 금요일까지 보내 주시면 감사하겠습니다.' },
          { label: '간결', text: '안녕하세요. 주간 자료 파일 금요일까지 부탁드립니다. 감사합니다.' },
        ],
      },
    },
  },
  {
    slug: 'work-weekly-report-table',
    kind: 'table',
    ko: {
      title: '주간보고 표',
      caption: '한 일·결과·다음 주 계획·이슈가 같은 틀로 정리됩니다.',
      table: {
        columns: ['한 일', '결과', '다음 주 계획', '이슈·요청'],
        rows: [
          ['신규 앱 점검 체크리스트 작성', '완료', '점검 결과 공유', '도구 권한 승인 확인'],
          ['고객 문의 15건 분류', '완료', '답변 안내문 초안', '없음'],
          ['배포 전 최종 점검 준비', '진행 중', '12월 24일(목) 점검', '일정 확정 필요'],
        ],
        footer: '가상 업무 예시 · 메모에 없는 성과는 만들지 않습니다',
      },
    },
  },
  {
    slug: 'invest-dividend-stock-compare-table',
    kind: 'table',
    ko: {
      title: '배당 이력 비교 체크표',
      caption: '두 회사의 주당 배당·배당성향·증가율을 공시 원문 기준으로 나란히 놓습니다.',
      table: {
        columns: ['항목', '회사 A', '회사 B', '차이'],
        rows: [
          ['2026 주당 배당', '1,200원', '900원', 'A가 300원 많음'],
          ['배당성향', '60.0%', '30.0%', 'A가 30.0%p 높음'],
          ['4년 전 대비 증가율', '+20.0%', '+50.0%', 'B가 30.0%p 큼'],
        ],
        footer: '가상 회사 숫자 예시 · 추천이 아닌 정리 · 원문과 계산기로 검산',
      },
    },
  },
  {
    slug: 'invest-pension-isa-account-compare',
    kind: 'table',
    ko: {
      title: '연금저축·IRP·ISA 비교표',
      caption: '세 제도의 한도·세제·인출 조건을 공식 안내 위치와 함께 같은 틀로 놓습니다.',
      table: {
        columns: ['항목', '연금저축', 'IRP', 'ISA'],
        rows: [
          ['세액공제 대상 한도', '합산 연 900만원(가상)', '합산 연 900만원(가상)', '해당 없음'],
          ['세액공제율', '15%(가상)', '15%(가상)', '해당 없음'],
          ['비과세 한도', '해당 없음', '해당 없음', '순이익 200만원(가상)'],
          ['가상 납입 500만원 공제', '750,000원', '한도 합산', '해당 없음'],
        ],
        footer: '모두 가상 규칙 · 실제 한도는 공식 자료로 확인 · 가입 추천 아님',
      },
    },
  },
  {
    slug: 'study-certificate-d30-weekly-plan',
    kind: 'table',
    ko: {
      title: 'D-30 역산 주간 학습표',
      caption: '시험일에서 거꾸로 센 주차별 목표와 점검 칸이 나옵니다.',
      table: {
        columns: ['주차', 'D-day', '목표', '점검'],
        rows: [
          ['1주', 'D-30~D-24', '범위 훑고 약한 단원 3개 고르기', '단원별 ○△×'],
          ['2주', 'D-23~D-17', '약한 단원 집중', '틀린 이유 한 줄'],
          ['3주', 'D-16~D-10', '기출 풀이 두 번', '틀린 번호 모으기'],
          ['4주', 'D-9~D-3', '모의고사와 오답 정리', '시간 안에 끝났는지'],
        ],
        footer: '가상 시험 예시 · 총 57시간 계획(주 13.5시간) · 합격을 보장하지 않음',
      },
    },
  },
  {
    slug: 'study-long-text-3layer-summary',
    kind: 'table',
    ko: {
      title: '3단 구조화 요약표',
      caption: '긴 글이 한 줄 결론·핵심·근거와 원문 위치로 나뉘어 나옵니다.',
      table: {
        columns: ['단', '내용(가상)', '원문 위치'],
        rows: [
          ['1단 결론', '숲 인근이 낮 기온이 낮게 측정됨', '[1], [7]'],
          ['2단 핵심', '숲 인근 10곳과 먼 10곳을 비교, 평균 1.5도 차이', '[2], [5]'],
          ['3단 근거', '여름 3일 낮 2시 기준 측정', '[3], [4]'],
          ['글에 없음', '겨울·다른 도시 결과', '확인 필요'],
        ],
        footer: '가상 글 예시 · 원문으로 돌아가 확인 · 요약만 제출하지 않기',
      },
    },
  },
  {
    slug: 'work-project-delay-risk-report',
    kind: 'table',
    ko: {
      title: '프로젝트 지연 대안 비교표',
      caption: '지연 현황과 원인, 대안 3개의 일정 영향과 위험이 한 장으로 나옵니다.',
      table: {
        columns: ['대안', '일정 영향', '필요한 것', '위험'],
        rows: [
          ['A. 일정 조정', '2주 뒤 완료', '관계자 안내', '후속 일정이 밀림'],
          ['B. 범위 축소', '1주 단축 가능성(확인 필요)', '범위 합의', '일부 기능 제외'],
          ['C. 인력 보강', '1주 단축 가능성(확인 필요)', '지원 승인', '인수인계 시간'],
        ],
        footer: '가상 프로젝트 예시 · 확인된 사실과 추정을 나눠 표시 · 결정 요청 한 줄 포함',
      },
    },
  },
  {
    slug: 'english-toeic-part7-evidence-table',
    kind: 'table',
    ko: {
      title: '파트7 근거 찾기 표',
      caption: '문제마다 근거 문장 번호와 내 답·정답, 한 줄 이유가 남습니다.',
      table: {
        columns: ['문제', '내 답', '정답', '근거', '한 줄 이유'],
        rows: [
          ['1', '바닥 공사', '바닥 공사', 'S1', 'for floor repairs가 이유를 말함'],
          ['2', '온라인 반납', '바깥 반납함', 'S2', 'S4는 반납이 아닌 갱신'],
          ['3', '월 오전 9시', '월 오전 9시', 'S3', 'reopen at 9 A.M.'],
        ],
        footer: '직접 만든 연습용 지문 · 정답은 교재 기준 · 점수를 보장하지 않음',
      },
    },
  },
  {
    slug: 'english-opic-surprise-1min-skeleton',
    kind: 'table',
    ko: {
      title: '1분 답변 4칸 골격',
      caption: '돌발 주제도 도입·설명·경험·마무리 4칸으로 말의 순서가 잡힙니다.',
      table: {
        columns: ['칸', '할 일', '문장 수'],
        rows: [
          ['도입', '주제와 얼마나 자주 가는지', '1문장'],
          ['설명', '장소의 특징과 내가 하는 일', '3문장'],
          ['경험', '최근 한 번의 이야기를 시간 순서로', '3문장'],
          ['마무리', '느낌이나 이유 한 문장', '1문장'],
        ],
        footer: '가상 주제 예시 · 예시 답변 100단어 · 발음은 평가하지 않음',
      },
    },
  },
  {
    slug: 'english-business-decline-email-tones',
    kind: 'draft',
    ko: {
      title: '영문 거절·조율 메일 3종',
      caption: '같은 거절과 대안 제안이 정중·표준·간결 세 톤으로 나란히 나옵니다.',
      draft: {
        items: [
          { label: '정중', text: 'Unfortunately, we are not able to deliver the full report by Friday, January 8. We would like to propose Friday, January 15.' },
          { label: '표준', text: "We can't deliver the full report by Friday, January 8. Could we send it on Friday, January 15 instead?" },
          { label: '간결', text: "We can't send the full report by January 8. Can we deliver it on January 15?" },
        ],
      },
    },
  },
  {
    slug: 'yearend-thankyou-letter',
    kind: 'draft',
    ko: {
      title: '연말 감사 인사 3가지 길이',
      caption: '한 줄·카드·편지로 길이를 바꿔 가며 그대로 보낼 인사가 나옵니다.',
      draft: {
        items: [
          { label: '한 줄 (29자)', text: '올해 도와줘서 정말 고마웠어. 새해엔 더 자주 웃자!' },
          { label: '카드 (100자)', text: '올해 3월 이사 갈 때 하루 종일 도와줘서 정말 고마웠어. 덕분에 새 집 첫날부터 마음이 놓였어. 2027년엔 더 자주 웃고 함께하는 시간이 많았으면 좋겠어, 새해 복 많이 받아!' },
          { label: '편지 (208자)', text: '이사 날 하루 종일 도와줘서 정말 고마웠어. 무거운 짐을 옮기고 정리하는 마지막까지 함께해 줘서 새 집 첫날부터 마음이 놓였어. 평소에 고맙다는 말을 자주 못 했지만 그날의 마음은 오래 기억하고 있어. 2027년에는 더 자주 웃고 좋아하는 일에 시간을 넉넉히 쓰길 바라. 새해에도 건강하고 좋은 일만 가득하길. 시간 될 때 따뜻한 차 한 잔 같이 마시자고 꼭 말하고 싶어.' },
        ],
      },
    },
  },
  {
    slug: 'my-user-manual-card',
    kind: 'table',
    ko: {
      title: '나 사용설명서 카드',
      caption: '내 취향과 회복 방식, 듣고 싶은 말이 한 장 표로 정리됩니다.',
      table: {
        columns: ['항목', '내용(가상)'],
        rows: [
          ['좋아하는 것', '아침 산책 · 따뜻한 차 · 짧은 글쓰기'],
          ['싫어하는 것', '갑작스러운 일정 변경 · 큰 소리'],
          ['지칠 때 회복', '20분 걷기 · 따뜻한 차 한 잔'],
          ['듣고 싶은 말', '천천히 해도 돼'],
        ],
        footer: '내가 적은 내용만으로 정리 · 성격 진단 아님',
      },
    },
  },
  {
    slug: 'yearend-emotion-journal',
    kind: 'table',
    ko: {
      title: '올해 감정 지도',
      caption: '기뻤던 날과 힘들었던 날이 감정·내년 조정과 함께 표로 놓입니다.',
      table: {
        columns: ['순간', '감정', '나를 도운 것', '내년 조정'],
        rows: [
          ['기뻤던 날: 발표를 마친 날', '뿌듯함', '전날 세 번 연습', '연습을 30분으로 줄이기'],
          ['기뻤던 날: 주말 산책', '편안함', '30분 걷기', '주 2회 산책 시간 비워 두기'],
          ['힘들었던 날: 일정이 바뀐 날', '불안·짜증', '10분 걷기', '일정 뒤 15분 완충 시간 두기'],
          ['힘들었던 날: 밤늦게 일한 날', '지침', '다음 날 늦게 일어나기', '밤 10시 이후 메모 보지 않기'],
        ],
        footer: '가상 예시 · 상담·치료 아님 · 힘든 감정이 이어지면 전문가 도움',
      },
    },
  },
  {
    slug: 'roast-my-year-2026-soft',
    kind: 'table',
    ko: {
      title: '순한맛 팩폭 결산',
      caption: '반복 패턴을 유쾌하게 짚고, 살짝 바꿀 행동까지 함께 남깁니다.',
      table: {
        columns: ['순위', '반복 패턴', '순한맛 팩폭', '살짝 바꿀 행동'],
        rows: [
          ['1', '할 일을 내일로 미룸', '내일의 나에게 업무를 몰아주는 단골 손님', '아침에 10분짜리 하나 먼저'],
          ['2', '밤이 되어서야 운동 시작', '낮의 나는 몰랐겠지만 밤의 나는 바빴음', '저녁 7시에 운동화 꺼내 두기'],
          ['3', '계획표만 예쁘게 짜고 절반만 함', '계획표 디자인 실력만은 최고', '계획을 3개 이하로 줄이기'],
        ],
        footer: '가상 예시 · 팩폭마다 칭찬 한 줄 · 외모·돈·건강은 다루지 않음',
      },
    },
  },
  {
    slug: 'two-sentence-yearend-toast',
    kind: 'draft',
    ko: {
      title: '두 문장 송년회 건배사',
      caption: '대상과 분위기에 맞춰 두 문장 건배사가 세 가지 톤으로 나옵니다.',
      draft: {
        items: [
          { label: '유쾌한 (65자)', text: '올해 우리, 바쁘다는 말만 입에 달고도 한 해를 멋지게 넘겼습니다. 내년엔 바쁨 대신 웃음이 더 많길 바라며, 건배!' },
          { label: '따뜻한 (68자)', text: '올해 함께해 준 것만으로도 충분히 고마운 한 해였습니다. 2027년에도 모두 건강하고 따뜻한 일만 가득하길 바라며, 건배!' },
          { label: '정중한 (61자)', text: '한 해 동안 함께 애써 주신 것에 진심으로 감사드립니다. 2027년에도 모두의 건강과 행복을 기원하며, 건배!' },
        ],
      },
    },
  },
  {
    slug: 'goal-2027-vision-board-wallpaper',
    kind: 'table',
    ko: {
      title: '2027 비전보드 소재',
      caption: '목표 키워드가 이미지 모티프와 잠금화면 문구로 바뀝니다.',
      table: {
        columns: ['목표 키워드', '화면 문구', '색'],
        rows: [
          ['매일 10분 독서', '10분이면 충분해', '크림·연두'],
          ['주 2회 걷기', '천천히, 꾸준히', '연한 파랑·회색'],
          ['잠들기 전 메모', '오늘을 한 줄로', '남보라·금색'],
        ],
        footer: '가상 예시 · 세로 9:16 · 이미지에 글자 없이 문구는 나중에 얹기',
      },
    },
  },
  {
    slug: 'english-resume-achievement-bullets',
    kind: 'table',
    ko: {
      title: '영문 이력서 성과 문장 표',
      caption: '한글 경력과 숫자가 동사로 시작하는 영문 성과 문장과 면접 근거로 바뀝니다.',
      table: {
        columns: ['한글 원문', '영문 성과 문장', '강조 역량 키워드'],
        rows: [
          ['하루 주문 3,000건을 정리하는 표로 처리 시간 2시간→30분', 'Cut order processing time from 2 hours to 30 minutes by building a table that organizes 3,000 daily orders.', '데이터 시각화, 일정 관리'],
          ['고객 문의 1,200건을 분류해 반복 문의 40% 줄임', 'Reduced repeat inquiries by 40% by sorting 1,200 customer messages into 6 categories.', '데이터 시각화, 협업'],
          ['주간 보고서 표를 만들어 팀 5명이 사용', 'Built a weekly report table that 5 team members use to cut writing time from 3 hours to 20 minutes.', '협업, 일정 관리'],
        ],
        footer: '가상 예시 · 숫자는 내가 준 것만 · 없는 숫자는 [숫자 확인 필요]',
      },
    },
  },
  {
    slug: 'english-hotel-cancellation-refund-email',
    kind: 'table',
    ko: {
      title: '호텔 취소·환불 영문 문장표',
      caption: '사유별 영문 이메일 문장과 한국어 뜻, 더 단호하게 바꿀 표현이 한 표로 나옵니다.',
      table: {
        columns: ['상황', '영문 이메일 문장', '한국어 뜻'],
        rows: [
          ['전액 환불 요청', 'I need to cancel reservation A1234 for a check-in on February 10, 2027, and I would like to request a full refund.', '예약 A1234를 취소하고 전액 환불을 요청드립니다.'],
          ['날짜 변경 요청', 'Could we move the reservation to a check-in on February 11, 2027, with the same rate and room type?', '같은 요금과 객실로 2월 11일 체크인으로 날짜를 옮길 수 있을까요?'],
          ['수수료 면제 요청', 'Because the flight schedule changed, I would like to ask for the cancellation fee to be waived.', '항공편 변경으로 원래 날짜에 갈 수 없게 되어 수수료 면제를 요청드립니다.'],
          ['답변 기한 요청', 'Could you confirm the cancellation and refund by January 20, 2027?', '2027년 1월 20일까지 취소와 환불을 확인해 주실 수 있을까요?'],
        ],
        footer: '가상 예약 예시 · 환불은 호텔·예약처 답변으로 정해집니다',
      },
    },
  },
  {
    slug: 'english-interview-self-intro-followup',
    kind: 'table',
    ko: {
      title: '영어 면접 자기소개·꼬리질문 표',
      caption: '예상 질문마다 30초 답변과 60초 확장 답변, 외울 핵심 표현이 한 표로 정리됩니다.',
      table: {
        columns: ['예상 질문', '30초 답변', '외울 핵심 표현'],
        rows: [
          ['Tell me about yourself.', 'My name is Candidate B, and I have three years of experience in customer support. At Company A, I sorted 1,200 customer messages and reduced repeat inquiries by 40 percent.', 'three years of experience in — ~에서 3년 경력'],
          ['What is your greatest strength?', 'My greatest strength is explaining numbers in simple words. I made a one-page summary with three key points that helped our team choose where to focus first.', 'turning a long report into a short story — 긴 보고서를 짧은 이야기로'],
          ['What is your weakness?', 'I sometimes get nervous when I present. To manage this, I practice out loud three times and ask a colleague for feedback after each presentation.', 'practice out loud — 소리 내어 연습하다'],
        ],
        footer: '가상 지원자 예시 · 30초 60~75단어 · 60초 120~150단어',
      },
    },
  },
  {
    slug: 'moveout-restoration-deposit-checklist',
    kind: 'table',
    ko: {
      title: '원상복구·보증금 반환 체크표',
      caption: '점검 항목마다 찍어둘 사진·증거와 집주인에게 보낼 문구가 한 표로 정리됩니다.',
      table: {
        columns: ['점검 항목', '찍어둘 사진·증거', '집주인에게 보낼 문구'],
        rows: [
          ['거실·방 벽지', '못자국을 입주 때와 같은 각도로', '“이사 전에 벽지 상태 사진을 먼저 보내드리겠습니다.”'],
          ['현관·문·창문', '도어락·문틀·방충망 파손', '“현관문 옆 얼룩을 사진으로 함께 보내드립니다.”'],
          ['열쇠·공과금 정산', '계량기 사진, 관리비 고지서, 열쇠 반환 확인', '“2월 27일 오전에 열쇠를 돌려드리고 정산하겠습니다.”'],
        ],
        footer: '가상 예시 · 완료 여부(□)는 내가 채웁니다',
      },
    },
  },
  {
    slug: 'indemnity-insurance-claim-docs-checklist',
    kind: 'table',
    ko: {
      title: '실손보험 청구 서류 체크표',
      caption: '통원·입원에 맞는 필요 서류와 발급처, 발급 방법이 한 표로 정리됩니다.',
      table: {
        columns: ['필요 서류', '발급처', '발급 방법'],
        rows: [
          ['진료비 계산서·영수증', '동네 의원 원무과', '진료 당일 창구 또는 무인발급기 · 실손24 전송 대상'],
          ['진료비 세부산정내역서', '동네 의원 원무과', '영수증과 함께 요청 · 실손24 전송 대상'],
          ['처방전(질병분류기호)', '동네 의원', '진료 후 교부받은 원본 · 약국 제출 전 사본 보관'],
          ['보험금 청구서', '보험사', '보험사 앱·홈페이지 또는 실손24에서 작성'],
        ],
        footer: '가상 예시 · 제출 여부(□)는 내가 채웁니다 · 지급 여부는 보험사 심사',
      },
    },
  },
  {
    slug: 'fridge-pantry-7day-meal-plan',
    kind: 'table',
    ko: {
      title: '7일 식단·장보기 목록',
      caption: '냉장고 재고를 앞 날짜에 먼저 쓰는 7일 식단과 예산 안의 장보기 목록이 나옵니다.',
      table: {
        columns: ['날짜·끼니', '메뉴', '소진할 재고', '사야 할 것'],
        rows: [
          ['12/24(목) 아침', '우유 달걀 프렌치토스트', '달걀 2개, 우유 150ml', '식빵 1봉'],
          ['12/24(목) 점심', '두부 애호박 간장조림', '두부 1/2모, 애호박 1/2개', '대파 1대'],
          ['12/26(토) 저녁', '양파 감자 수프', '양파 1/2개', '감자 2개, 버터 1개'],
          ['12/27(일) 저녁', '순한맛 양파 카레', '양파 1/2개, 쌀 2컵', '순한맛 카레 1상자, 닭다리살 200g'],
        ],
        footer: '가상 예시 · 장보기 합계 131,100원 → 줄인 뒤 117,100원(예산 12만원)',
      },
    },
  },
  {
    slug: 'work-quote-comparison-table',
    kind: 'table',
    ko: {
      title: '견적서 3장 비교표',
      caption: '숨은 조건까지 A사·B사·C사로 나란히 놓은 비교표와 부가세 포함 총액이 나옵니다.',
      table: {
        columns: ['비교 항목', 'A사', 'B사', 'C사·주의할 조건'],
        rows: [
          ['금액(부가세 포함 여부)', '3,000,000원(별도)', '2,800,000원(포함)', '3,100,000원(별도)·출장비 별도 100,000원'],
          ['부가세 포함 총액', '3,300,000원', '2,800,000원', '3,510,000원'],
          ['납기', '10일', '14일', '7일'],
          ['A/S 조건', '1년 무상', '6개월 무상', '2년 무상'],
        ],
        footer: '가상 예시 · 업체 추천 없음 · 금액은 원문 대조 필수',
      },
    },
  },
  {
    slug: 'work-handover-checklist',
    kind: 'table',
    ko: {
      title: '인수인계 체크리스트',
      caption: '업무·주기·현재 상태와 후임자가 먼저 확인할 것이 한 표로 정리됩니다.',
      table: {
        columns: ['업무', '주기·마감', '현재 상태', '후임자가 먼저 확인할 것'],
        rows: [
          ['주문 확인', '매일 오전 9시', '오늘 주문 12건 처리', '주문 확인표와 거래처 A 연락 방법'],
          ['주간 보고 작성', '매주 월요일 오전 10시', '초안 작성 중', '보고 양식과 지난주 보고'],
          ['거래처 A 견적 비교', '1월 7일까지', '견적 2곳 받음, 1곳 대기', '비교표, 예산 상한, 담당자 B 연락 기록'],
        ],
        footer: '가상 예시 · 비밀번호·개인정보는 표에 넣지 않습니다',
      },
    },
  },
  {
    slug: 'study-textbook-chapter-exam-evidence-table',
    kind: 'table',
    ko: {
      title: '예상문제·답안 근거표',
      caption: '예상문제마다 모범답안 핵심·근거 문장(페이지)·암기 키워드가 한 표로 정리됩니다.',
      table: {
        columns: ['예상문제', '모범답안 핵심', '근거 문장(페이지)', '암기 키워드'],
        rows: [
          ['표본화·양자화·부호화 순서', '시간 나누기 → 값 반올림 → 0과 1로 기록', '“표본화는 시간을 나누고, 양자화는 값을 나눈다.”(p.44)', '표본화·양자화·부호화'],
          ['잡음과 왜곡 구분', '잡음은 더해짐, 왜곡은 모양이 바뀜', '“잡음은 더해지고, 왜곡은 모양이 달라진다.”(p.51)', '잡음·왜곡'],
          ['신호 대 잡음 비가 낮을 때', '원래 값과 받은 값의 차이가 커짐', '“비가 낮을수록 원래 값과 받은 값의 차이가 커진다.”(p.53)', '신호 대 잡음 비·기준선'],
        ],
        footer: '가상 교재·가상 쪽수 · 예상문제는 연습용',
      },
    },
  },
  {
    slug: 'winter-break-lecture-catchup-schedule',
    kind: 'table',
    ko: {
      title: '인강 완강·복습 일정표',
      caption: '강의 시간과 방학 기간으로 날짜별 완강·복습 일정이 짜입니다.',
      table: {
        columns: ['날짜', '들을 강의', '소요 시간', '복습·퀴즈 체크'],
        rows: [
          ['1/4(월)', '1강, 2강', '60분', '□'],
          ['1/5(화)', '3강, 4강', '60분', '□'],
          ['1/6(수)', '복습: 1~4강 요약·퀴즈', '30분', '□'],
          ['1/8(금)', '7강', '30분', '□'],
        ],
        footer: '가상 예시 · 8강×30분=240분 · 날짜·요일은 달력으로 확인',
      },
    },
  },
  {
    slug: 'invest-fund-disclosure-reading-checklist',
    kind: 'table',
    ko: {
      title: '투자설명서 공시 체크표',
      caption: '총보수·추적오차·분배금을 공시 위치·숫자·주의 문구로 정리합니다.',
      table: {
        columns: ['확인 항목', '공시에서 찾을 위치', '적어둘 숫자', '주의해서 볼 문구'],
        rows: [
          ['총보수(연)', '투자설명서 ‘총보수·비용’ 표', 'A 0.15% / B 0.25%', '“기준일 현재, 변경될 수 있음”'],
          ['추적오차', '투자설명서 ‘추적오차’·월간보고서', 'A 0.08%p / B 0.35%p', '“분기 평균 기준”'],
          ['분배금 지급 주기', '투자설명서 ‘분배금 지급’ 항목', 'A 분기 / B 연 1회', '“지급 시기는 변경될 수 있음”'],
        ],
        footer: '가상 예시 · 투자 권유 아님 · 원문 대조·계산기 검산 필수',
      },
    },
  },
  {
    slug: 'invest-ipo-subscription-disclosure-checklist',
    kind: 'table',
    ko: {
      title: '청약 전 공시 확인표',
      caption: '환불일·의무보유확약·유통가능물량을 일정·수치·출처로 정리합니다.',
      table: {
        columns: ['일정·물량 항목', '공시 수치', '청약 전 확인할 점', '출처 쪽수·항목명'],
        rows: [
          ['환불일', '2027-02-04(목)', '증권사 공고의 환불일과 같은지 확인', 'p.13 ‘청약 일정’(가상)'],
          ['의무보유확약', '기관 배정 5,000,000주 중 3,000,000주(60%)', '확약 기간 3개월·6개월 확인', 'p.88 ‘보호예수’(가상)'],
          ['유통가능물량', '2,000,000주(10,000,000주의 20%)', '상장일부터 거래 가능한 물량인지 확인', 'p.90 ‘유통가능물량’(가상)'],
        ],
        footer: '가상 기업·가상 수치 · 투자 권유 아님 · 원문 대조 필수',
      },
    },
  },
  {
    slug: 'work-team-kpi-quarterly-plan-2027',
    kind: 'table',
    ko: {
      title: '2027 분기별 KPI 실행표',
      caption: '한 해 목표를 분기 목표·KPI·담당·점검 기준으로 쪼갠 표입니다.',
      table: {
        columns: ['분기 목표', '핵심지표(KPI)', '담당·협업부서', '점검 기준'],
        rows: [
          ['1분기: 기준선 측정·절차 표준화', '기준선 20분 확정, 표준 절차서 1종', '담당 A / 운영 B', '3월 마지막 주 표본 30건'],
          ['2분기: 표준 절차 적용', '평균 처리 시간 18분(10% 단축)', '담당 A·B / 운영 B', '6월 마지막 주 표본 30건'],
          ['4분기: 목표 검증', '16분(20% 단축), 오류율 2% 이하', '팀 A 전체', '12월 마지막 주 표본 30건'],
        ],
        footer: '가상 팀·가상 수치 · 기준선 20분 → 16분',
      },
    },
  },
  {
    slug: 'work-contract-renewal-diff-table',
    kind: 'table',
    ko: {
      title: '계약 갱신 비교표',
      caption: '기존 계약서와 갱신안에서 달라진 조항과 협의 포인트가 한 표로 정리됩니다.',
      table: {
        columns: ['조항', '기존안', '갱신안', '확인·협의 포인트'],
        rows: [
          ['금액·단가', '월 1,000,000원', '월 1,100,000원', '+100,000원(+10%) · 조건 초과, 협의 필요'],
          ['해지·갱신 통지', '30일 전', '60일 전', '조건과 다름, 협의 필요'],
          ['위약금·배상', '없음', '잔여 계약 기간 3개월분', '새로 생긴 조항 → 법무 확인 필요'],
        ],
        footer: '가상 계약 예시 · 법률 자문 아님 · 원문 대조 필수',
      },
    },
  },
  {
    slug: 'english-delivery-damage-exchange-cs-replies',
    kind: 'table',
    ko: {
      title: '해외 고객 CS 영문 답변 3종',
      caption: '배송 지연·파손·교환 상황별 영문 답변과 한국어 뜻, 확인할 정보가 한 표로 정리됩니다.',
      table: {
        columns: ['상황', '영어 답변 문장', '한국어 뜻'],
        rows: [
          ['배송 지연', 'I\'m sorry for the delay with your order A1234. The carrier\'s tracking shows the package has been in transit since January 2.', '주문 A1234의 배송이 늦어져 죄송합니다. 택배사 기록상 1월 2일부터 이동 중입니다.'],
          ['파손', 'I\'m sorry that your order A1234 arrived damaged. We will send a replacement at no extra cost.', '주문 A1234가 파손된 채 도착해 죄송합니다. 추가 비용 없이 재발송해 드리겠습니다.'],
          ['교환', 'We can exchange the item for the color you ordered. Please pack it in its original box.', '주문하신 색상으로 교환해 드릴 수 있습니다. 원래 상자에 담아 주세요.'],
        ],
        footer: '가상 주문 A1234 · 보상은 내가 정한 범위만 · 주소·이름은 직접 입력',
      },
    },
  },
  {
    slug: 'english-us-uk-immigration-qa-cards',
    kind: 'table',
    ko: {
      title: '입국심사 답변 카드',
      caption: '심사관 질문마다 짧은 영어 답변과 한국어 뜻, 꼬리질문 대비 한 문장이 나옵니다.',
      table: {
        columns: ['심사관 질문', '내 답변 문장', '한국어 뜻', '꼬리질문 대비 한 문장'],
        rows: [
          ['What is the purpose of your visit?', 'I\'m here for sightseeing.', '관광하러 왔습니다.', 'I planned a seven-day trip to Los Angeles.'],
          ['How long will you stay?', 'I will stay for seven days, until March 14.', '3월 14일까지 7일간 머뭅니다.', 'My return flight is on March 14.'],
          ['Where will you be staying?', 'I will stay at Hotel A in Los Angeles.', '로스앤젤레스의 Hotel A에 머뭅니다.', 'I have a hotel booking for seven nights.'],
        ],
        footer: '가상 여행 예시 · 입국을 보장하지 않음 · 공식 기관 안내 확인',
      },
    },
  },
  {
    slug: 'car-tax-annual-prepay-table',
    kind: 'table',
    ko: {
      title: '자동차세 연납 vs 정기납부 비교표',
      caption: '연납 할인액·납부수단 혜택·확인할 곳을 한 표로 정리합니다.',
      table: {
        columns: ['항목', '연납 시', '6·12월 정기납부 시', '확인할 곳·마감일'],
        rows: [
          ['납부 시기', '1월 중 한 번에 (기간 확인 필요)', '6월·12월 두 번', '위택스·이택스 공지'],
          ['예상 세액', '275,500원(공제율 5% 가정)', '290,000원(145,000원 × 2)', '위택스 고지서 조회'],
          ['할인(공제)액', '14,500원(가정)', '없음', '공제율 확인 필요 — 위택스·이택스'],
          ['납부 수단', '위택스·이택스, 카드, 간편결제', '6월·12월 고지서 납부', '카드사·페이 앱 약관'],
        ],
        footer: '가상 금액·공제율 5% 가정 · 2027년 1월 공제율은 공식 안내 확인 필요',
      },
    },
  },
  {
    slug: 'health-checkup-result-4week-plan',
    kind: 'table',
    ko: {
      title: '건강검진 4주 실천표',
      caption: '수치·판정·재검 필요 여부·4주 행동과 점검일이 한 표로 정리됩니다.',
      table: {
        columns: ['검진 항목', '내 수치·기준 범위', '재검·진료 필요 여부', '4주 실천 행동·점검일'],
        rows: [
          ['혈압', '138/88mmHg (기준 120/80 미만, 가상)', '결과지 판정 주의 · 재검 권고 확인', '주 5일 20분 걷기 · 1주 점검(1/5)'],
          ['공복혈당', '108mg/dL (기준 100 미만, 가상)', '결과지 판정 주의 · 3개월 후 재검 권고', '식후 10분 산책 · 2주 점검(1/12)'],
          ['총콜레스테롤', '210mg/dL (기준 200 미만, 가상)', '결과지 판정 주의 · 식이 상담 권고', '튀김 줄이기·식단 기록 · 4주 점검(1/26)'],
        ],
        footer: '가상 예시 · 의학적 진단·처방 아님 · 결과지 판정과 의료기관 안내 확인',
      },
    },
  },
  {
    slug: 'invest-cash-dividend-disclosure-checklist',
    kind: 'table',
    ko: {
      title: '현금배당 공시 확인표',
      caption: '배당기준일·1주당 배당·지급 예정일과 다시 확인할 항목이 한 표로 정리됩니다.',
      table: {
        columns: ['배당기준일', '1주당 배당', '지급 예정일', '공시에서 다시 확인할 항목'],
        rows: [
          ['2027-01-15(금) (가상)', '500원 (보통주)', '2027-02-05(금) (가상)', '‘지급 예정일’이 예정일 수 있음 · 공시 문구 확인'],
          ['2027-01-15(금) (가상)', '550원 (우선주)', '2027-02-05(금) (가상)', '배당 구분별 1주당 배당 차이 확인'],
          ['공시에 없음 (가상)', '현물배당이면 금액 없음', '공시에 없음', '현금·현물배당 구분 확인'],
        ],
        footer: '가상 공시 예시 · 투자 권유 아님 · 공시 원문 대조 필수',
      },
    },
  },
  {
    slug: 'invest-overseas-capital-gains-tax-summary',
    kind: 'table',
    ko: {
      title: '해외 거래 양도소득세 정리표',
      caption: '거래별 취득가액·양도가액·필요경비를 원화 환산과 함께 정리합니다.',
      table: {
        columns: ['기업명·거래일', '취득가액(원화 환산)', '양도가액·필요경비', '신고 전 누락 확인'],
        rows: [
          ['가상기업 A (가상)', '1,560,000원', '2,070,000원 · 수수료 15,000원', '환율 날짜·수수료 포함 여부'],
          ['가상기업 B (가상)', '1,320,000원', '1,260,000원 · 수수료 12,000원', '손실 거래 · 통산 여부 국세청 확인'],
          ['가상기업 C (가상)', '1,350,000원', '1,885,000원 · 수수료 20,000원', '거래 줄 누락 없는지 확인'],
        ],
        footer: '가상 거래 예시 · 세법 자문 아님 · 국세청 안내 확인 필요',
      },
    },
  },
  {
    slug: 'invest-audit-report-opinion-checklist',
    kind: 'table',
    ko: {
      title: '감사보고서 감사의견 확인표',
      caption: '감사의견 종류·강조사항 핵심 문구·전년 대비 변화·원문 위치가 한 표로 정리됩니다.',
      table: {
        columns: ['감사의견 종류', '강조사항 핵심 문구', '전년 대비 달라진 점', '원문에서 확인할 위치'],
        rows: [
          ['적정의견 (가상)', '계속기업 중요한 불확실성 문단 (가상)', '전년 없음 → 당기 새로 추가', '계속기업 문단, p.42 (가상)'],
          ['적정의견 (가상)', '주요 소송 결과 예측 불가 (가상)', '전년 강조사항과 같음', '강조사항 문단, p.41 (가상)'],
          ['한정의견 (가상)', '재고자산 일부 감사증거 미확보 (가상)', '전년 적정의견 → 당기 한정의견', '감사의견의 근거, p.35 (가상)'],
        ],
        footer: '가상 감사보고서 예시 · 투자 권유 아님 · 원문 대조 필수',
      },
    },
  },
  {
    slug: 'work-price-increase-customer-notice',
    kind: 'table',
    ko: {
      title: '단가 인상 공지문 표',
      caption: '공지 제목·본문 문단·예상 문의·답변 문장이 한 표로 정리됩니다.',
      table: {
        columns: ['공지 제목', '본문 문단', '예상 문의', '답변 문장'],
        rows: [
          ['2027년 2월 1일부터 단가가 10% 조정됩니다 (가상)', '3년 동안 이용해 주셔서 감사합니다. 이번 단가 조정 소식을 먼저 전합니다. (가상)', '왜 갑자기 오르나요?', '원자재와 물류비가 꾸준히 올라 2월부터 적용하게 되었습니다. (가상)'],
          ['함께해 온 거래처에 드리는 단가 조정 안내 (가상)', '2027년 2월 1일부터 12,000원이 13,200원으로 10% 인상됩니다. (가상)', '얼마나 오르나요?', '기존 12,000원에서 13,200원으로 1개당 1,200원, 10% 오릅니다. (가상)'],
          ['적용일과 유지되는 혜택을 먼저 알려드립니다 (가상)', '무료 배송과 기존 거래 조건은 그대로 유지됩니다. (가상)', '기존 혜택은 그대로인가요?', '네, 무료 배송과 기존 거래 조건은 그대로 유지됩니다. (가상)'],
        ],
        footer: '가상 단가·사유 예시 · 계약서 원문 대조 필수 · 회사 확인 후 발송',
      },
    },
  },
  {
    slug: 'work-interview-question-scorecard',
    kind: 'table',
    ko: {
      title: '채용 면접 질문·평가표',
      caption: '평가 항목·면접 질문·좋은 답변 신호·점수 기준이 한 표로 정리됩니다.',
      table: {
        columns: ['평가 항목', '면접 질문', '좋은 답변 신호', '점수 기준'],
        rows: [
          ['일정 조율 (가상)', '배송 일정이 하루 앞당겨졌을 때 어떻게 조율하셨나요?', '상황·본인 역할·바뀐 결과를 순서대로 말한다.', '5점: 결과 숫자까지 / 3점: 경험만 / 1점: 일반론만'],
          ['숫자 검산 (가상)', '재고 실사에서 오차를 발견했다면 어떻게 원인을 찾으시나요?', '오차 경로·확인한 기록·재발 방지까지 말한다.', '5점: 기준·계산까지 / 3점: 원인만 / 1점: 감으로 한다고 함'],
          ['경력 확인 (가상)', '이력서의 “재고 오차 2% 감소”는 어떤 숫자를 비교한 결과인가요?', '기준 기간·비교 방식·본인이 한 일을 구분해 말한다.', '5점: 기준·계산을 설명 / 3점: 결과 숫자만 / 1점: 설명 못 함'],
        ],
        footer: '가상 직무·경력 예시 · 개인 신상 질문 제외 · 이력서 원문 대조 필수',
      },
    },
  },
  {
    slug: 'work-customer-complaint-reply-three-types',
    kind: 'table',
    ko: {
      title: '고객 불만 답변 3종',
      caption: '상황별 사과·조치 문장, 보상 안내, 피해야 할 표현이 한 표로 정리됩니다.',
      table: {
        columns: ['답변 상황', '사과·조치 문장', '보상 안내', '피해야 할 표현'],
        rows: [
          ['1. 접수 직후 첫 답변 (가상)', '불편을 겪으셨다는 말씀에 먼저 사과드립니다. 말씀해 주신 내용을 확인하고 있습니다. (가상)', '확인되는 대로 1영업일 안에 처리 방법을 안내드리겠습니다.', '“고객님께서 오해하신 것 같습니다”'],
          ['2. 확인 결과·처리 안내 (가상)', '확인 결과 택배 기록상 이틀 지연이 있었습니다. 늦어진 부분은 저희가 챙기겠습니다. (가상)', '배송비 3,000원 할인 또는 부분 환불 5,000원 중 골라 주세요.', '“택배사 문제라 저희는 몰랐습니다”'],
          ['3. 처리 완료·재발 방지 안내 (가상)', '포장재를 두 겹으로 바꾸고 출고 전 파손 검사표를 추가했습니다. (가상)', '선택하신 보상은 오늘 처리해 드렸습니다.', '“다음에는 문제없을 겁니다”'],
        ],
        footer: '가상 불만·보상 예시 · 보상 범위는 회사 정책 안에서 · 기록 대조 필수',
      },
    },
  },
  {
    slug: 'ai-assistant-work-comparison',
    kind: 'table',
    ko: {
      title: '업무 4개 작업 비교표',
      caption: '요약·글쓰기·표 정리·코딩 보조에서 자주 갈리는 지점과 확인 방법입니다.',
      table: {
        columns: ['작업', '강점으로 꼽히는 요청', '자주 나는 실패', '확인 방법'],
        rows: [
          ['요약', '긴 회의록에서 결정·할 일 뽑기', '원문에 없는 해석을 보태거나 숫자를 빠뜨림', '원문 검색으로 문장·숫자 대조'],
          ['글쓰기', '메일·공지 초안을 여러 톤으로', '너무 길어지고 사실과 의견이 섞임', '받는 사람·목적·길이를 먼저 지정'],
          ['표 정리', '흩어진 메모를 표로 바꾸기', '합계 불일치·중복 행·분류 오류', '계산기 재계산과 원본 행 수 대조'],
          ['코딩 보조', '수식·스크립트 초안, 오류 원인 찾기', '없는 함수·옵션을 지거나 환경을 틀림', '실제 실행과 공식 문서 대조'],
        ],
        footer: '가상 예시 · 모델·요금제가 바뀌면 다시 비교 · 같은 입력으로 3종 비교',
      },
    },
  },
  {
    slug: 'ai-prompt-fail-7-reasons',
    kind: 'table',
    ko: {
      title: '프롬프트가 망하는 7가지 이유',
      caption: '망하는 신호를 보고 고치는 한 줄을 바로 찾는 점검표입니다.',
      table: {
        columns: ['이유', '망하는 신호', '고치는 한 줄'],
        rows: [
          ['1. 목표가 모호', '일반론·상투적 문장이 나옴', '“이 결과는 ○○이 □□하는 데 쓴다”를 첫 줄에'],
          ['2. 형식 누락', '매번 모양이 달라짐', '“표로, 열은 …, 5줄 이내”'],
          ['3. 자료 없음', '고유명사·숫자가 틀림', '원문을 함께 주고 “이 자료만 사용”'],
          ['4. 숫자 검증 누락', '합계·비율이 안 맞음', '“계산식과 합계를 함께 보여 줘”'],
          ['5. 금지 조건 없음', '없는 내용을 보탬', '“원문에 없으면 ‘원문에 없음’”'],
          ['6. 한 번에 많이 시킴', '뒤쪽 항목이 부실', '결과물 하나만 요청, 나머지는 다음 대화에'],
          ['7. 결과를 그대로 씀', '보내고 나서 오류를 발견', '받는 즉시 원문·공식 사이트 대조'],
        ],
        footer: '가상 점검표 · 같은 실수가 두 번이면 규칙을 바꾸기',
      },
    },
  },
  {
    slug: 'ai-tax-legal-calculation-safety',
    kind: 'table',
    ko: {
      title: '공식 사이트 교차 검증 체크리스트',
      caption: 'AI가 댄 숫자·조항을 국세청·홈택스·국가법령정보센터에서 대조하는 확인표입니다.',
      table: {
        columns: ['확인 단계', '확인할 것', '확인처', '완료 기준'],
        rows: [
          ['적용 연도', '몇 년 귀속인지 본다', '국세청·홈택스 안내 상단', '내가 신고할 연도와 같음'],
          ['요건', '내 상황이 요건에 맞는지 본다', '국세청 제도 안내', '요건 문장과 내 상황을 한 줄씩 대조'],
          ['숫자', '세율·한도·기한을 본다', '공식 안내 본문', '출처 문서명·기준일을 적음'],
          ['내 입력값', '내 소득·납부액을 본다', '홈택스 조회, 급여명세서', '화면 값과 내 메모가 일치'],
          ['계산', '계산식을 다시 누른다', '계산기', '공식 예시와 결과가 같음'],
          ['법령', '조항 번호·시행일 확인', '국가법령정보센터', '검색 결과에 실제 조항이 있음'],
        ],
        footer: '가상 예시 · 세율·한도·기한은 공식 안내 기준일 확인 · 최종 신고는 홈택스·전문가',
      },
    },
  },
  {
    slug: 'ai-household-budget-receipt-errors',
    kind: 'table',
    ko: {
      title: '가계부 검산 결과 (가상)',
      caption: '원본 행 수·합계·환불을 대조해 오류를 잡은 뒤의 표입니다.',
      table: {
        columns: ['구분', '원본 대조 전 (가상)', '검산 후 (가상)', '차이'],
        rows: [
          ['표 행 수', '7행', '7행 (원본 8행 중 중복 1건 합침)', '원본 8행 − 중복 1행 = 7행'],
          ['지출 합계', '113,200원', '108,200원', '환불 5,000원을 빼서 113,200 − 5,000 = 108,200'],
          ['수입 합계', '0원', '2,800,000원', '급여는 지출과 따로 표시'],
        ],
        footer: '가상 금액 · 계산기 재계산 · 원본 행 수 대조',
      },
    },
  },
  {
    slug: 'english-business-email-ai-translation',
    kind: 'table',
    ko: {
      title: '어색한 번역 6가지 수정표',
      caption: '공손함 과잉·명령형 오역·호칭 같은 6가지 표현을 고친 문장과 비교합니다.',
      table: {
        columns: ['표현 유형', '어색한 AI 번역 (가상)', '고친 문장 (가상)'],
        rows: [
          ['1. 공손함 과잉', 'I would like to kindly ask you to review it at your earliest convenience.', 'Could you review it by Friday?'],
          ['2. 명령형 오역', 'Please send us the invoice immediately.', 'Could you send the invoice by Friday?'],
          ['3. 호칭·직책', 'Dear person in charge, / Hello, Mr. Kim manager', 'Hi Alex, / Hello, + 팀 이름'],
          ['4. 겸양·자기비하', 'We are lacking, but we will try our best.', 'We will look into it and update you by Friday.'],
          ['5. 시간·압박', 'Please reply as soon as possible.', 'Could you let me know by Wednesday?'],
          ['6. 맺음말', 'Thank you for your hard work.', 'Thank you for your help on this. + Best regards,'],
        ],
        footer: '가상 문장 · 이름·날짜 확인 · 역번역으로 뜻 확인',
      },
    },
  },
  {
    slug: 'study-practical-exam-partial-credit-grading',
    kind: 'table',
    ko: {
      title: '부분점수 채점표 (가상)',
      caption: '채점 결과·감점 사유·보완할 핵심 용어·다시 풀 날짜가 한 표로 정리됩니다.',
      table: {
        columns: ['채점 결과', '감점 사유', '보완할 핵심 용어', '다시 풀 날짜'],
        rows: [
          ['1번 · 3/5점 (가상)', '정규화 세 단계는 맞았지만 “제2정규화는 부분 함수 종속 제거” 설명이 빠짐', '부분 함수 종속·이행 함수 종속', '2027-01-15 (D-5)'],
          ['2번 · 2/4점 (가상)', '응집도는 높을수록 좋다고 썼지만 결합도 방향이 반대라 감점', '결합도·응집도', '2027-01-16 (D-4)'],
          ['3번 · 1/3점 (가상)', '후보키에서 기본키를 뺀 것이 대체키라는 구분이 빠지고 예만 씀', '후보키·기본키·대체키', '2027-01-17 (D-3)'],
        ],
        footer: '가상 문제·모범답안 예시 · 공식 채점 아님 · 내 답안 원문 대조 필수',
      },
    },
  },
  {
    slug: 'study-wrong-answer-7day-resolve-plan',
    kind: 'table',
    ko: {
      title: '7일 재풀이 복습표 (가상)',
      caption: '오답 유형·틀린 이유·재풀이 날짜·통과 기준이 한 표로 정리됩니다.',
      table: {
        columns: ['오답 유형', '틀린 이유', '재풀이 날짜', '통과 기준'],
        rows: [
          ['1번 · 개념 부족', '정규화 세 단계의 순서를 외우지 못해 부분 함수 종속을 빠뜨림', '1/14, 1/16, 1/20', '해설 없이 세 단계를 순서대로 쓰고 예를 1개 들면 통과'],
          ['4번 · 비슷한 개념 혼동', '결합도와 응집도를 바꿔 적어 방향이 반대인 것을 놓침', '1/14, 1/18', '두 용어를 나란히 쓰고 높을수록 좋은 쪽을 맞히면 통과'],
          ['7번 · 문제 조건 놓침', '“옳지 않은 것”을 “옳은 것”으로 읽고 답을 고름', '1/15, 1/19', '같은 유형 2문제를 조건에 밑줄 치고 2회 연속 맞히면 통과'],
        ],
        footer: '가상 문제·날짜 예시 · 해설 대조 필수 · 하루 공부 시간 안에',
      },
    },
  },
  {
    slug: 'study-korean-grammar-rule-cards',
    kind: 'table',
    ko: {
      title: '규칙 암기카드 (가상)',
      caption: '헷갈린 규칙·반례·암기 문장·확인 문제가 한 표로 정리됩니다.',
      table: {
        columns: ['헷갈린 규칙', '반례', '암기 문장', '확인 문제'],
        rows: [
          ["1. '금세'와 '금새' — 표준어는 '금세'", '○ 지금 바로 가면 금세 끝난다 / × 금새 끝난다', '지금 바로는 금세, 금새는 없다', "'금세'와 '금새' 중 맞는 것을 고르시오."],
          ["2. '오랜만에'와 '오랫만에' — 표준어는 '오랜만에'", '○ 오랜만에 만났다 / × 오랫만에 만났다', '오래간만이 줄어 오랜만, 오랫만은 없다', "'오랫만에'를 바른 말로 고치시오."],
          ["3. '할게'와 '할께' — 표준어는 '할게'", '○ 내가 할게 / × 내가 할께', '약속할 때는 할게, 쌍받침 께는 없다', "'할께'와 '할게' 중 맞는 것을 고르시오."],
          ["4. '-(으)로서'와 '-(으)로써' — 자격은 로서, 수단은 로써", '○ 학생으로서 지킨다 / ○ 연필로써 글을 쓴다', '자격은 로서, 수단은 로써', '“학생( ) 지켜야 한다”에 들어갈 말은?'],
        ],
        footer: '가상 문제·해설 예시 · 교재·공식 해설 대조 필수',
      },
    },
  },
  {
    slug: 'jeonse-contract-registry-check',
    kind: 'table',
    ko: {
      title: '등기부등본 확인 체크표',
      caption: '갑구·을구에서 무엇을 보고 어떤 문구를 위험 신호로 보는지 한 표로 정리합니다.',
      table: {
        columns: ['위치', '무엇을 보나', '위험 신호'],
        rows: [
          ['갑구', '소유권 소유자', '임대인 이름과 다름'],
          ['갑구', '소유권 변동 이력', '잦은 이전·가등기'],
          ['을구', '근저당권·채권최고액', '시세 대비 과다'],
          ['을구', '신탁등기', '‘신탁’ 문구 있음'],
          ['을구', '가압류·압류·경매', '하나라도 있음'],
        ],
        footer: '가상 예시 · 계약 전·당일·잔금일 3회 재발급',
      },
    },
  },
  {
    slug: 'secondhand-trade-scam-checklist',
    kind: 'table',
    ko: {
      title: '중고거래 사기 신호 7가지',
      caption: '거래 대화에서 이런 말이 나오면 멈추고 확인할 행동입니다.',
      table: {
        columns: ['사기 신호', '겉으로 보이는 말', '대응 한 줄'],
        rows: [
          ['1. 시세보다 너무 쌈', '급하게 정리해서 이 가격만요', '같은 물건 최근 거래 3건과 비교'],
          ['2. 플랫폼 밖 유도', '여기 답장이 늦어서 ○○로 연락 주세요', '플랫폼 안 대화·결제만 사용'],
          ['3. 제3자 명의 요구', '가족 명의 계좌로 보내 주세요', '이름이 다르면 거래 중단'],
          ['4. 가짜 안전결제 링크', '아래 링크에서 안전결제 하세요', '링크를 열지 말고 앱 안 결제'],
          ['5. 선금·배송비 먼저', '예약금 5만원(가상)만 먼저요', '물건 확인 전 선금 송금 안 함'],
          ['6. 신분증·통장 인증 사진', '신분증 보여 드릴게요', '통화·영상·직거래로 확인'],
          ['7. 환불·반품 회피', '받은 뒤에는 환불 안 돼요', '개봉 영상·플랫폼 분쟁 절차'],
        ],
        footer: '가상 예시 · 링크·계좌·먼저 입금은 멈춤',
      },
    },
  },
  {
    slug: 'travel-money-exchange-roaming-compare',
    kind: 'table',
    ko: {
      title: '환전·결제 수단 4가지 비교',
      caption: '수수료와 장단점을 가상 예시로 나란히 놓고 고릅니다.',
      table: {
        columns: ['수단', '수수료 예시(가상)', '장점', '단점'],
        rows: [
          ['은행 환전(우대)', '0~1.5% 수준', '미리 현금 확보', '환율 변동·남은 현금'],
          ['공항·거리 환전소', '3~6% 수준', '즉시 환전', '수수료 높음'],
          ['트래블·해외겸용 카드', '국제브랜드+발급사', '자동 환전·충전', '가맹점 제한·DCC 주의'],
          ['현지 ATM 인출', '건당 고정+환율', '긴급 현금 조달', '고정 수수료·한도'],
        ],
        footer: '가상 예시 · 실제 수수료는 카드사·은행 공식 안내 확인',
      },
    },
  },
  {
    slug: 'labor-contract-annual-leave-check',
    kind: 'table',
    ko: {
      title: '계약서·급여명세서 대조표',
      caption: '항목별로 계약서와 급여명세서를 같은 줄에 놓고 확인합니다.',
      table: {
        columns: ['항목', '계약서에서 볼 곳', '급여명세서에서 볼 곳'],
        rows: [
          ['근무시간', '소정근로시간·휴게시간', '근무일수·시간'],
          ['임금', '월급·시급·지급일', '기본급·수당·지급액'],
          ['주휴수당', '주휴 조항', '주휴수당 항목'],
          ['연차', '발생·사용 조항', '사용 일수·미사용 수당'],
          ['수습기간', '기간·감액 비율', '수습 중 급여'],
        ],
        footer: '가상 예시 · 계산은 계산기로 검산, 기준은 고용노동부 공식 안내',
      },
    },
  },
  {
    slug: 'windows-pc-slow-storage-check',
    kind: 'table',
    ko: {
      title: 'PC 느려짐 원인 6가지 점검표',
      caption: '작업 관리자 수치를 보고 원인에 맞는 안전한 첫 조치를 고릅니다.',
      table: {
        columns: ['원인', '확인 화면·수치', '안전한 첫 조치'],
        rows: [
          ['저장공간 부족', '여유 10% 미만', '휴지통·임시 파일 정리'],
          ['시작 프로그램', '영향도 ‘높음’', '영향도 높은 앱부터 사용 안 함'],
          ['메모리 부족', '성능 → 메모리 90% 이상', '탭·안 쓰는 앱 닫기'],
          ['CPU 높음', 'CPU 90% 이상', '실행 프로세스 확인·대기'],
          ['디스크 100%', '디스크 100%', '드라이브 상태·제조사 진단'],
          ['과열·전원 설정', '발열·전원 모드', '통풍구 먼지 확인·최고 성능'],
        ],
        footer: '가상 예시 · 삭제 전 백업, 윈도우 기본 도구부터',
      },
    },
  },
  // 2027-01-02 [오토레시피 주제] 메일(영어) 신규 2편. 영문 계약서 독소조항 체크표·해외 판매 상품 상세페이지 영문 카피·FAQ.
  {
    slug: 'english-contract-red-flag-checklist',
    kind: 'table',
    ko: {
      title: '영문 계약서 독소조항 체크표 (가상)',
      caption: '조항 원문·쉬운 뜻·불리한 점·수정 요청 영문 문장이 한 표로 정리됩니다.',
      table: {
        columns: ['조항 원문', '쉬운 뜻', '내게 불리한 점', '수정 요청 영문 문장'],
        rows: [
          [
            '4.2 Payment within 90 days after final acceptance',
            '최종 승인 후 90일 뒤에 지급한다는 뜻',
            '일을 끝내고 3개월을 기다림·지연 이자 없음',
            'Could we revise the payment term to 14 days after delivery and add a late fee of 1.5% per month?',
          ],
          [
            '6.1 Contractor assigns all IP, including drafts, upon commencement',
            '일을 시작하는 순간 초안까지 모든 권리가 넘어감',
            '대금을 다 받기 전에 권리가 먼저 이전됨',
            'Could we limit the assignment to the final approved deliverables and transfer ownership only after full payment?',
          ],
          [
            '8.3 Contractor shall indemnify Client without limitation',
            '수급자가 한도 없이 모두 배상한다는 뜻',
            '받은 용역비보다 큰 금액을 배상할 수 있음',
            'Could we cap the Contractor\'s total liability at the fees paid under this Agreement?',
          ],
        ],
        footer: '가상 계약서(Company A) · 법률 자문 아님 · 서명 전 전문가 확인',
      },
    },
  },
  {
    slug: 'english-product-page-copy-faq',
    kind: 'table',
    ko: {
      title: '상세페이지 영문 카피·FAQ 문장표 (가상)',
      caption: '섹션별 영문 문장·강조 포인트·피해야 할 표현이 한 표로 정리됩니다.',
      table: {
        columns: ['섹션', '영문 문장', '강조 포인트', '피해야 할 표현'],
        rows: [
          ['헤드라인', 'Keep Your Lunch Warm for 6 Hours — No Microwave Needed', '전자레인지 없이 6시간 보온', '"100% hot forever" — 결과 과장'],
          [
            '배송 안내',
            'Orders ship within 2 business days. Delivery takes 5–10 business days depending on your country.',
            '출고 2영업일·배송 5~10영업일·관세 구매자 부담',
            '"free shipping worldwide" — 확인 안 된 약속',
          ],
          [
            '반품·교환 안내',
            'Returns are accepted within 14 days of delivery for unused items in the original packaging.',
            '14일 이내·미사용품·반품 전 연락',
            '"full refund anytime" — 조건이 빠진 약속',
          ],
          ['CTA', 'Add to Cart', '바로 구매 버튼 한 줄', '"Buy now or regret it" — 압박 문구'],
        ],
        footer: '가상 상품 Lunch Box A · 과장·효능 보증 금지 · 정책은 판매자 확인',
      },
    },
  },
];

const bySlug = new Map(RESULT_PREVIEWS.map((p) => [p.slug, p]));

/** slug 로 미리보기를 찾는다. 없으면 undefined. */
export function previewFor(slug: string): PreviewSpec | undefined {
  return bySlug.get(slug);
}

/**
 * 홈 대표 미리보기 3개(표·캘린더·알림). 영어 화면은 영어 콘텐츠가 있는 것만 고른다
 * (개발자용 레시피 본문은 한국어뿐이라 영어 홈에서는 빠진다).
 */
export function homePreviews(lang: 'ko' | 'en'): PreviewSpec[] {
  const want: PreviewKind[] = ['table', 'calendar', 'alert'];
  return want
    .map((kind) => RESULT_PREVIEWS.find((p) => p.kind === kind && (lang === 'ko' || p.en)))
    .filter((p): p is PreviewSpec => Boolean(p));
}

/** 화면에 그릴 콘텐츠(언어 선택). 영어가 없으면 한국어를 쓴다. */
export function previewContent(spec: PreviewSpec, lang: 'ko' | 'en'): { content: PreviewContent; translated: boolean } {
  if (lang === 'en' && spec.en) return { content: spec.en, translated: true };
  return { content: spec.ko, translated: lang === 'ko' };
}
