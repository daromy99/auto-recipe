import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildShortPrompt, extractBlanks } from '../src/lib/ai-prompt';

const dir = 'src/content/recipes';
const body = (f: string) => readFileSync(`${dir}/${f}`, 'utf-8').replace(/^---[\s\S]*?\n---\n/, '');

describe('extractBlanks', () => {
  it('실제 레시피에서 3~4개를 뽑고 label 을 정리한다', () => {
    const b = extractBlanks(body('ai-message-reply-drafts.md'));
    expect(b.length).toBeGreaterThanOrEqual(3);
    expect(b.length).toBeLessThanOrEqual(4);
    expect(b[0].label).toBe('나와 상대의 관계');
    expect(b[0].example).toBe('직장 선배 / 친구 / 처음 연락한 고객');
  });
  it('링크·이미지·빈 빈칸·중첩은 제외한다', () => {
    const md = '[링크](https://x.test)\n![그림](a.png)\n빈칸: [ ]\n빈칸2: []\n중첩: [a [b] c]\n이름: [예: 홍길동]';
    expect(extractBlanks(md)).toEqual([{ label: '이름', example: '홍길동' }]);
  });
  it('label 정리: 목록 기호·굵게·번호·→ 를 떼고, 라벨이 없으면 넣지 않는다', () => {
    const md = '- **받는 사람**: [한 줄]\n1. 주제 → [e.g. 여행]\n[그냥]';
    const b = extractBlanks(md);
    expect(b.map((x) => x.label)).toEqual(['받는 사람', '주제']);
    expect(b[1].example).toBe('여행');
  });
  it('코드 블록·표 행·코드 토큰은 빈칸이 아니다', () => {
    const md = [
      '```ts',
      'const fromProc = typeof process[name];',
      '```',
      '| A카드 | [금액] |',
      '설정: [integrations] sitemap()',
      '분기: [branches] main',
      '실행: [i]',
      '할 일: [장보기]',
    ].join('\n');
    expect(extractBlanks(md)).toEqual([{ label: '할 일', example: '장보기' }]);
  });
  it('중복 제거와 최대 8개', () => {
    expect(extractBlanks('항목: [가]\n항목: [나]')).toHaveLength(1);
    const many = Array.from({ length: 12 }, (_, i) => `항목${i}: [값]`).join('\n');
    expect(extractBlanks(many)).toHaveLength(8);
  });
  it('label 은 30자로 자른다', () => {
    expect(extractBlanks(`${'가'.repeat(50)}: [값]`)[0].label.length).toBeLessThanOrEqual(30);
  });
});

describe('buildShortPrompt', () => {
  const fields = [
    { label: '나와 상대의 관계', example: '직장 선배' },
    { label: '내가 전하고 싶은 말', example: '한두 줄' },
    { label: '셋째', example: '' },
  ];
  const title = '어려운 메일·메시지 답장을 초안으로 쓰기 (Claude 앱·ChatGPT·Gemini)';
  it('제목 끝 괄호를 떼고 채운 값을 240자 안에서 모두 넣는다', () => {
    const p = buildShortPrompt({ title, fields }, 'allai', 'ko', {
      '나와 상대의 관계': '직장 선배',
      '내가 전하고 싶은 말': '다음 주는 어렵다고 정중히 거절',
      셋째: '셋째 값',
    });
    expect(p).toBe('「어려운 메일·메시지 답장을 초안으로 쓰기」를 도와줘. 내 상황: 나와 상대의 관계 직장 선배 / 내가 전하고 싶은 말 다음 주는 어렵다고 정중히 거절 / 셋째 셋째 값. 한 번에 하나씩, 쉬운 말로 알려 줘.');
  });
  it('240자를 넘으면 뒤의 값부터 덜어 낸다', () => {
    const f = [1, 2, 3, 4].map((n) => ({ label: '항목' + n, example: '' }));
    const fills = Object.fromEntries(f.map((x) => [x.label, '가'.repeat(60)]));
    const p = buildShortPrompt({ title: '제목', fields: f }, 'allai', 'ko', fills);
    expect(p.length).toBeLessThanOrEqual(240);
    expect(p).toContain('항목1 ');
    expect(p).not.toContain('항목4');
  });
  it('채운 값이 없어도 완성된 문장이고 코드펜스·URL 이 없다', () => {
    const p = buildShortPrompt({ title, fields }, 'chatgpt', 'ko');
    expect(p).not.toContain('내 상황');
    expect(p).toContain('쉬운 말로 알려 줘.');
    expect(p).not.toMatch(/```|https?:|①/);
  });
  it('값은 60자로 자르고 240자를 넘기지 않는다', () => {
    const long = '가'.repeat(200);
    const p = buildShortPrompt({ title: '나'.repeat(300), fields }, 'gemini', 'ko', { 나와상대: long, '나와 상대의 관계': long });
    expect(p.length).toBeLessThanOrEqual(240);
    const q = buildShortPrompt({ title: '제목', fields }, 'gemini', 'ko', { '나와 상대의 관계': long });
    expect(q).toContain('가'.repeat(60));
    expect(q).not.toContain('가'.repeat(61));
  });
  it('en 도 같은 구조', () => {
    const p = buildShortPrompt({ title: 'Reply drafts (Claude app)', fields: [{ label: 'Who', example: '' }] }, 'allai', 'en', { Who: 'my boss' });
    expect(p).toBe('Help me with “Reply drafts”. My situation: Who my boss. One step at a time, in plain words.');
  });
  it('입문 가이드 본문으로도 240자 이하(회귀 방지)', () => {
    const files = readdirSync(dir).filter((f) => /^ai-.*\.md$/.test(f));
    expect(files.length).toBeGreaterThanOrEqual(3);
    for (const f of files) {
      const fs = extractBlanks(body(f));
      const fills = Object.fromEntries(fs.map((x) => [x.label, '가'.repeat(60)]));
      const title = /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))?.[1].replace(/^["']|["']$/g, '') ?? f;
      const p = buildShortPrompt({ title, fields: fs }, 'allai', 'ko', fills);
      expect(p.length, f).toBeLessThanOrEqual(240);
    }
  });
});

describe('신규 5편 짧은 문장(뮤즈 2차)', () => {
  const slugs = [
    'yearend-tax-2026-missed-deduction-checklist',
    'card-spending-ratio-check-2026',
    'yearend-tax-2026-what-changed',
    'household-budget-2027-12-month-plan',
    'annual-goal-2027-monthly-action-plan',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 예시값을 모두 채우면 150~240자, 비우면 제목 문장', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      expect(full).toContain(fs[0].example.slice(0, 20));
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 2편 짧은 문장(새해 목표 주간 계획표·영어 회화 상황극, 2026-12-18)', () => {
  const slugs = ['newyear-goal-2027-weekly-plan', 'english-conversation-roleplay'];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 20));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 2편 짧은 문장(2027 황금연휴 계획표·AI 대화 2026 연말 결산, 2026-12-19)', () => {
  const slugs = ['holiday-leave-plan-2027', 'ai-year-review-2026'];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 20));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 9편 짧은 문장(연말 보고서·투자 3편·영어 2편·시즌 3편, 2026-12-20)', () => {
  const slugs = [
    'work-yearend-report-2026',
    'invest-asset-tracker-sheet',
    'english-sentence-correction-3levels',
    'opic-mock-test-feedback',
    'invest-financial-statement-reading',
    'invest-trade-journal-review',
    'subscription-autopay-check',
    'seollal-2027-prep-plan',
    'winter-break-study-schedule',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 12편 짧은 문장(투자·공부·영어·업무 카테고리 보강, 2026-12-20)', () => {
  const slugs = [
    'english-meeting-30sec-script',
    'english-roleplay-10min-drill',
    'english-shadowing-sentence-table',
    'invest-annual-report-risk-table',
    'invest-fund-two-compare-table',
    'invest-three-statements-checklist',
    'study-cornell-lecture-notes',
    'study-exam-7day-review-quiz',
    'study-wrong-answer-cause-notes',
    'work-email-tone-three-versions',
    'work-meeting-minutes-action-items',
    'work-weekly-report-table',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 8편 짧은 문장(투자·공부·업무·영어 카테고리 2차 보강, 2026-12-20)', () => {
  const slugs = [
    'english-business-decline-email-tones',
    'english-opic-surprise-1min-skeleton',
    'english-toeic-part7-evidence-table',
    'invest-dividend-stock-compare-table',
    'invest-pension-isa-account-compare',
    'study-certificate-d30-weekly-plan',
    'study-long-text-3layer-summary',
    'work-project-delay-risk-report',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('빈칸이 없던 입문 7편 짧은 문장(2026-12-18 보완)', () => {
  const slugs = [
    'ai-household-budget-table',
    'ai-receipt-memo-cleanup',
    'ai-widget-startpage-tweaks',
    'markdown-gemini-sns-drafts',
    'android-gdrive-obsidian-sync',
    'gmail-receipts-apps-script-sheet',
    'macrodroid-card-alert-gmail',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 3개 이상, 예시값을 채우면 제목만이 아니라 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(3);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeLessThanOrEqual(240);
    });
  }
});

describe('신규 6편 짧은 문장(연말 감사 편지·나 사용설명서·감정 정리·순한맛 팩폭·두 문장 건배사·비전보드, 2026-12-21)', () => {
  const slugs = [
    'yearend-thankyou-letter',
    'my-user-manual-card',
    'yearend-emotion-journal',
    'roast-my-year-2026-soft',
    'two-sentence-yearend-toast',
    'goal-2027-vision-board-wallpaper',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 3편 짧은 문장(영어 3편 — 영문 이력서·호텔 취소 환불 메일·영어 면접, 2026-12-23)', () => {
  const slugs = [
    'english-resume-achievement-bullets',
    'english-hotel-cancellation-refund-email',
    'english-interview-self-intro-followup',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 3편 짧은 문장(생활 3편 — 전월세 원상복구·보증금, 실손보험 청구 서류, 냉장고·팬트리 7일 식단, 2026-12-24)', () => {
  const slugs = [
    'moveout-restoration-deposit-checklist',
    'indemnity-insurance-claim-docs-checklist',
    'fridge-pantry-7day-meal-plan',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 10편 짧은 문장(미적용 [오토레시피 주제] 메일 12-21~12-28 일괄 반영, 2026-12-28)', () => {
  const slugs = [
    'work-quote-comparison-table',
    'work-handover-checklist',
    'study-textbook-chapter-exam-evidence-table',
    'winter-break-lecture-catchup-schedule',
    'invest-fund-disclosure-reading-checklist',
    'invest-ipo-subscription-disclosure-checklist',
    'work-team-kpi-quarterly-plan-2027',
    'work-contract-renewal-diff-table',
    'english-delivery-damage-exchange-cs-replies',
    'english-us-uk-immigration-qa-cards',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 2편 짧은 문장(생활 — 자동차세 연납 비교표·건강검진 4주 실천표, 2026-12-29)', () => {
  const slugs = ['car-tax-annual-prepay-table', 'health-checkup-result-4week-plan'];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 3편 짧은 문장(투자 — 현금배당 공시·해외 양도소득세·감사보고서 감사의견, 2026-12-30)', () => {
  const slugs = [
    'invest-cash-dividend-disclosure-checklist',
    'invest-overseas-capital-gains-tax-summary',
    'invest-audit-report-opinion-checklist',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 3편 짧은 문장(업무 — 단가 인상 공지문·채용 면접 질문·평가표·고객 불만 답변 3종, 2026-12-31)', () => {
  const slugs = [
    'work-price-increase-customer-notice',
    'work-interview-question-scorecard',
    'work-customer-complaint-reply-three-types',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 3편 짧은 문장(공부 — 실기 부분점수 채점표·틀린 문제 7일 재풀이 복습표·국어 문법 규칙 암기카드, 2027-01-01)', () => {
  const slugs = [
    'study-practical-exam-partial-credit-grading',
    'study-wrong-answer-7day-resolve-plan',
    'study-korean-grammar-rule-cards',
  ];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});

describe('신규 2편 짧은 문장(영어 — 영문 계약서 독소조항 체크표·해외 판매 상품 상세페이지 영문 카피·FAQ, 2027-01-02)', () => {
  const slugs = ['english-contract-red-flag-checklist', 'english-product-page-copy-faq'];
  const titleOf = (f: string) => /^title:\s*(.+)$/m.exec(readFileSync(`${dir}/${f}`, 'utf-8'))![1].replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    it(s + ': 빈칸 4개 이상, 예시값을 채우면 150~240자 안에 내 상황이 들어간다', () => {
      const f = s + '.md';
      const fs = extractBlanks(body(f));
      expect(fs.length, s).toBeGreaterThanOrEqual(4);
      for (const x of fs) expect(x.example.length, `${s}: ${x.label}`).toBeGreaterThan(0);
      const fills = Object.fromEntries(fs.map((x) => [x.label, x.example]));
      const full = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko', fills);
      expect(full, full).toContain('내 상황');
      expect(full).toContain(fs[0].example.slice(0, 15));
      expect(full.length, full).toBeGreaterThanOrEqual(150);
      expect(full.length, full).toBeLessThanOrEqual(240);
      const empty = buildShortPrompt({ title: titleOf(f), fields: fs }, 'allai', 'ko');
      expect(empty).not.toContain('내 상황');
      expect(empty.length).toBeLessThanOrEqual(240);
      expect(empty).toContain('쉬운 말로 알려 줘.');
    });
  }
});
