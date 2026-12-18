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
