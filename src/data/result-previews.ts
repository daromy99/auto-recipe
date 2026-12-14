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
      caption: '조건에 맞는 새 공고만 골라 마감일과 함께 알려 줍니다.',
      alert: {
        sender: '공고 알림 봇',
        items: [
          {
            time: '09:00',
            title: '새 공고 2건',
            body: ['· ○○구청 청사 청소 용역 · 마감 12/18', '· △△공단 서버 장비 · 마감 12/20'],
          },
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
