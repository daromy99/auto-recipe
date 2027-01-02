import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RecipeSchema } from '../src/lib/schema';
import { checkSections, extractH2, NINE_ELEMENT_SECTIONS, parseRecipe, REQUIRED_SECTIONS } from '../scripts/lib/recipe';
import { recipePath } from '../src/lib/routes';

const dir = join(process.cwd(), 'src/content/recipes');
const recipes = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const slug = f.replace(/\.md$/, '');
    const parsed = parseRecipe(readFileSync(join(dir, f), 'utf8'));
    return { slug, fm: parsed.frontmatter as Record<string, any>, body: parsed.body };
  });
const slugs = new Set(recipes.map((r) => r.slug));
const trackOf = new Map(recipes.map((r) => [r.slug, (r.fm.track ?? 'dev') as 'beginner' | 'dev']));
const nine = recipes.filter((r) => r.fm.template === 'nine');
// 검수 전 초안 목록. 새 초안을 넣을 때만 slug 를 추가하고, 승격하면 여기서 뺀다.
// 2026-12-21 연말·감정·자기이해 6편(생활·가족)은 2026-12-21 운영자 지시로 verified 승격했다.
const PENDING_REVIEW = new Set<string>([]);

const NINE_FIELDS = ['template', 'problem', 'outcome', 'privacyTip', 'limits', 'relatedSlugs'];

describe('9요소 템플릿 레시피', () => {
  it('9요소 레시피 74편(모두 검수 완료)이 template: nine 이다', () => {
    expect(nine.map((r) => r.slug).sort()).toEqual([
      'ai-year-review-2026',
      'annual-goal-2027-monthly-action-plan',
      'car-tax-annual-prepay-table',
      'card-spending-ratio-check-2026',
      'english-business-decline-email-tones',
      'english-contract-red-flag-checklist',
      'english-conversation-roleplay',
      'english-delivery-damage-exchange-cs-replies',
      'english-hotel-cancellation-refund-email',
      'english-interview-self-intro-followup',
      'english-meeting-30sec-script',
      'english-opic-surprise-1min-skeleton',
      'english-product-page-copy-faq',
      'english-resume-achievement-bullets',
      'english-roleplay-10min-drill',
      'english-sentence-correction-3levels',
      'english-shadowing-sentence-table',
      'english-toeic-part7-evidence-table',
      'english-us-uk-immigration-qa-cards',
      'fridge-pantry-7day-meal-plan',
      'goal-2027-vision-board-wallpaper',
      'health-checkup-result-4week-plan',
      'holiday-leave-plan-2027',
      'household-budget-2027-12-month-plan',
      'indemnity-insurance-claim-docs-checklist',
      'invest-annual-report-risk-table',
      'invest-asset-tracker-sheet',
      'invest-audit-report-opinion-checklist',
      'invest-cash-dividend-disclosure-checklist',
      'invest-dividend-stock-compare-table',
      'invest-financial-statement-reading',
      'invest-fund-disclosure-reading-checklist',
      'invest-fund-two-compare-table',
      'invest-ipo-subscription-disclosure-checklist',
      'invest-overseas-capital-gains-tax-summary',
      'invest-pension-isa-account-compare',
      'invest-three-statements-checklist',
      'invest-trade-journal-review',
      'moveout-restoration-deposit-checklist',
      'my-user-manual-card',
      'newyear-goal-2027-weekly-plan',
      'opic-mock-test-feedback',
      'public-data-bid-telegram-alert',
      'roast-my-year-2026-soft',
      'seollal-2027-prep-plan',
      'study-certificate-d30-weekly-plan',
      'study-cornell-lecture-notes',
      'study-exam-7day-review-quiz',
      'study-korean-grammar-rule-cards',
      'study-long-text-3layer-summary',
      'study-practical-exam-partial-credit-grading',
      'study-textbook-chapter-exam-evidence-table',
      'study-wrong-answer-7day-resolve-plan',
      'study-wrong-answer-cause-notes',
      'subscription-autopay-check',
      'two-sentence-yearend-toast',
      'winter-break-lecture-catchup-schedule',
      'winter-break-study-schedule',
      'work-contract-renewal-diff-table',
      'work-customer-complaint-reply-three-types',
      'work-email-tone-three-versions',
      'work-handover-checklist',
      'work-interview-question-scorecard',
      'work-meeting-minutes-action-items',
      'work-price-increase-customer-notice',
      'work-project-delay-risk-report',
      'work-quote-comparison-table',
      'work-team-kpi-quarterly-plan-2027',
      'work-weekly-report-table',
      'work-yearend-report-2026',
      'yearend-emotion-journal',
      'yearend-tax-2026-missed-deduction-checklist',
      'yearend-tax-2026-what-changed',
      'yearend-thankyou-letter',
    ]);
  });

  for (const r of nine) {
    it(`${r.slug}: 9개 섹션을 순서대로 갖고 필수 필드가 있다`, () => {
      expect(checkSections(r.body)).toEqual([]);
      const h2 = extractH2(r.body);
      const idx = NINE_ELEMENT_SECTIONS.map((s) => h2.findIndex((h) => h === s || h.startsWith(`${s} `)));
      expect(idx.every((i) => i >= 0)).toBe(true);
      expect([...idx].sort((a, b) => a - b)).toEqual(idx);
      expect(RecipeSchema.safeParse(r.fm).success).toBe(true);
      for (const k of ['problem', 'outcome', 'privacyTip', 'limits']) expect(r.fm[k], `${r.slug}.${k}`).toBeTruthy();
      if (PENDING_REVIEW.has(r.slug)) {
        // 2026-12-20 신규 9편: 운영자 검수 전 초안. verified 승격은 운영자 지시 또는 --promote 게이트만 한다.
        expect(r.fm.reviewStatus).toBe('draft');
        expect(r.fm.verifiedAt).toBeUndefined();
      } else {
        expect(r.fm.reviewStatus).toBe('verified');
        expect(r.fm.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
      expect(r.fm.reviewApproved).toBeUndefined();
    });

    it(`${r.slug}: relatedSlugs 는 실제 레시피 slug 이고 ⑨에 링크가 있다`, () => {
      expect(r.fm.relatedSlugs.length).toBeGreaterThanOrEqual(2);
      for (const s of r.fm.relatedSlugs) {
        expect(slugs.has(s), `${r.slug} → ${s}`).toBe(true);
        expect(r.body, `⑨ 링크 ${s}`).toContain(`(${recipePath(s, trackOf.get(s)!, 'ko')})`);
      }
    });
  }
});

describe('신규 2편(새해 목표 주간 계획표·영어 회화 상황극, 2026-12-18)', () => {
  const bySlug = (slug: string) => recipes.find((r) => r.slug === slug)!;

  it('한국어 입문 9요소 레시피이고 4대 AI 도구(모두의 AI 포함)를 지원한다', () => {
    for (const slug of ['newyear-goal-2027-weekly-plan', 'english-conversation-roleplay']) {
      const r = bySlug(slug);
      expect(r.fm.track).toBe('beginner');
      expect(r.fm.tools).toEqual(['claude-app', 'chatgpt', 'gemini-app', 'allai']);
      expect(r.fm.title).toContain('｜');
    }
  });

  it('제목 70자 이내, 설명 160자 이내이며 첫 120자에 상황·무료·소요시간·결과물이 있다', () => {
    for (const slug of ['newyear-goal-2027-weekly-plan', 'english-conversation-roleplay']) {
      const { title, description } = bySlug(slug).fm as { title: string; description: string };
      expect(title.length, `${slug} 제목`).toBeLessThanOrEqual(70);
      expect(description.length, `${slug} 설명`).toBeLessThanOrEqual(160);
      const head = description.slice(0, 120);
      expect(head, `${slug}: 무료`).toContain('무료');
      expect(head, `${slug}: 소요시간`).toMatch(/준비 \d+분/);
      expect(head, `${slug}: 결과물`).toContain(slug.startsWith('newyear') ? '월간 마일스톤' : '비교표');
    }
  });

  it('새해 목표: life 주제와 newyear-2027 시리즈, 복붙 양식과 빈칸 예시·막힘 해결법이 있다', () => {
    const r = bySlug('newyear-goal-2027-weekly-plan');
    expect(r.fm.topics).toEqual(['life']);
    expect(r.fm.series).toBe('newyear-2027');
    expect(r.fm.relatedSlugs).toHaveLength(3);
    expect(r.body).toContain('목표 정리 표');
    expect(r.body).toContain('월간 마일스톤 표');
    expect(r.body).toContain('주간 실행표');
    expect(r.body).toContain('달성률 체크표');
    expect(r.body).toMatch(/\[예: [^\]]+\]/);
    expect(r.body).toContain('흔한 막힘 해결법');
  });

  it('영어 회화: english 첫 편이고 식당·공항·호텔·여행 상황, 비교표, 오늘의 표현 5개가 있다', () => {
    const r = bySlug('english-conversation-roleplay');
    expect(r.fm.topics).toEqual(['english']);
    expect(r.fm.series).toBeUndefined();
    expect(r.fm.relatedSlugs).toHaveLength(3);
    for (const word of ['식당', '공항', '호텔', '해외여행']) expect(r.body, word).toContain(word);
    expect(r.body).toContain('틀린 문장·자연스러운 표현 비교표');
    expect(r.body).toContain('오늘의 표현 5개');
    expect(r.body).toMatch(/\[예: [^\]]+\]/);
    expect(r.body).toContain('흔한 막힘 해결법');
  });
});

describe('신규 2편(2027 공휴일·연차 황금연휴 계획표·AI 대화 2026 연말 결산, 2026-12-19)', () => {
  const bySlug = (slug: string) => recipes.find((r) => r.slug === slug)!;

  it('한국어 입문 9요소 레시피이고 4대 AI 도구(모두의 AI 포함)를 지원한다', () => {
    for (const slug of ['holiday-leave-plan-2027', 'ai-year-review-2026']) {
      const r = bySlug(slug);
      expect(r.fm.track).toBe('beginner');
      expect(r.fm.tools).toEqual(['claude-app', 'chatgpt', 'gemini-app', 'allai']);
      expect(r.fm.title).toContain('｜');
      expect(r.fm.series).toBe('newyear-2027');
    }
  });

  it('제목 70자 이내, 설명 160자 이내이며 첫 120자에 상황·무료·소요시간·결과물이 있다', () => {
    for (const slug of ['holiday-leave-plan-2027', 'ai-year-review-2026']) {
      const { title, description } = bySlug(slug).fm as { title: string; description: string };
      expect(title.length, `${slug} 제목`).toBeLessThanOrEqual(70);
      expect(description.length, `${slug} 설명`).toBeLessThanOrEqual(160);
      const head = description.slice(0, 120);
      expect(head, `${slug}: 무료`).toContain('무료');
      expect(head, `${slug}: 소요시간`).toMatch(/준비 \d+분/);
      expect(head, `${slug}: 결과물`).toContain(slug.startsWith('holiday') ? '황금연휴' : '키워드');
    }
  });

  it('공휴일: life 주제와 2027년 관공서 공휴일·대체공휴일 날짜와 요일, 확인일이 있다', () => {
    const r = bySlug('holiday-leave-plan-2027');
    expect(r.fm.topics).toEqual(['life']);
    expect(r.fm.relatedSlugs).toHaveLength(3);
    expect(r.body).toContain('checkedAt 2026-12-19');
    expect(r.body).toContain('2026-06-29');
    for (const row of [
      '| 2월 6일 | 토 | 설날 전날 |',
      '| 2월 7일 | 일 | 설날 |',
      '| 2월 9일 | 화 | 대체공휴일(설날) |',
      '| 3월 1일 | 월 | 3·1절 |',
      '| 5월 1일 | 토 | 노동절 |',
      '| 5월 3일 | 월 | 대체공휴일(노동절) |',
      '| 5월 5일 | 수 | 어린이날 |',
      '| 5월 13일 | 목 | 부처님오신날 |',
      '| 6월 6일 | 일 | 현충일 |',
      '| 7월 17일 | 토 | 제헌절 |',
      '| 7월 19일 | 월 | 대체공휴일(제헌절) |',
      '| 8월 15일 | 일 | 광복절 |',
      '| 8월 16일 | 월 | 대체공휴일(광복절) |',
      '| 9월 14일 | 화 | 추석 전날 |',
      '| 9월 15일 | 수 | 추석 |',
      '| 9월 16일 | 목 | 추석 다음 날 |',
      '| 10월 3일 | 일 | 개천절 |',
      '| 10월 4일 | 월 | 대체공휴일(개천절) |',
      '| 10월 9일 | 토 | 한글날 |',
      '| 10월 11일 | 월 | 대체공휴일(한글날) |',
      '| 12월 25일 | 토 | 성탄절 |',
      '| 12월 27일 | 월 | 대체공휴일(성탄절) |',
    ]) {
      expect(r.body, row).toContain(row);
    }
    expect(r.body).toContain('9/11(토)~9/19(일)');
    expect(r.body).toMatch(/\[예: [^\]]+\]/);
    expect(r.body).toContain('흔한 막힘 해결법');
  });

  it('연말 결산: life·ai 주제, 질문 12개, 키워드 3·성취·2027 습관 1, 개인정보 제거 안내가 있다', () => {
    const r = bySlug('ai-year-review-2026');
    expect(r.fm.topics).toEqual(['life', 'ai']);
    expect(r.fm.relatedSlugs).toHaveLength(3);
    expect(r.body).toContain('질문 12개');
    expect(r.body).toContain('올해의 키워드 3');
    expect(r.body).toContain('2027 습관 1');
    for (const word of ['이름', '회사명', '계좌', '비밀번호', '지우']) expect(r.body, word).toContain(word);
    expect(r.body).toContain('2026년을 한 단어로');
    expect(r.body).toMatch(/\[예: [^\]]+\]/);
    expect(r.body).toContain('흔한 막힘 해결법');
  });
});

describe('기존 레시피 호환', () => {
  const legacy = recipes.filter((r) => r.fm.template === undefined);
  it('template 없는 레시피는 스키마를 통과하고 9요소 필드가 없다', () => {
    expect(legacy).toHaveLength(30);
    for (const r of legacy) {
      expect(RecipeSchema.safeParse(r.fm).success, r.slug).toBe(true);
      for (const k of NINE_FIELDS) expect(r.fm[k], `${r.slug}.${k}`).toBeUndefined();
    }
  });
});

describe('인코딩 깨짐 검사', () => {
  it('레시피 파일에 대체 문자(U+FFFD)가 없다', () => {
    for (const sub of ['recipes', 'recipes-en']) {
      const d = join(process.cwd(), 'src/content', sub);
      for (const f of readdirSync(d).filter((n) => n.endsWith('.md'))) {
        const raw = readFileSync(join(d, f), 'utf8');
        expect(raw.includes('\ufffd'), `${sub}/${f} 에 깨진 문자(U+FFFD)가 있습니다`).toBe(false);
      }
    }
  });
});

describe('뮤즈 검수 반영(2026-12-17)', () => {
  const text = (slug: string) => readFileSync(join(dir, `${slug}.md`), 'utf8');

  it('연말정산 1·3번: 예체능 학원비 기준일·교육비납입증명서, 2017년생 제외, 고향사랑기부금 공제율', () => {
    for (const slug of ['yearend-tax-2026-missed-deduction-checklist', 'yearend-tax-2026-what-changed']) {
      const t = text(slug);
      expect(t, `${slug}: 12월 31일 기준`).toContain('12월 31일');
      expect(t, `${slug}: 교육비납입증명서`).toContain('교육비납입증명서');
      expect(t, `${slug}: 기본공제 대상 아이`).toContain('기본공제 대상 아이');
      expect(t, `${slug}: 2026-01-01 기준 6세 이하`).toContain('2026-01-01');
      expect(t, `${slug}: 인적공제 별도`).toContain('인적공제');
      expect(t, `${slug}: 2017년생 제외`).toContain('2017년생');
      expect(t, `${slug}: 주말부부 총급여 8,000만원`).toContain('총급여 8,000만원');
      expect(t, `${slug}: 결혼세액공제 50만원`).toMatch(/50만원/);
      expect(t, `${slug}: 생애 1회`).toContain('생애 1회');
      expect(t, `${slug}: 고향사랑기부금 110분의 100`).toContain('110분의 100');
      expect(t, `${slug}: 고향사랑기부금 20만원 초과 15%`).toContain('20만원 초과');
    }
  });

  it('카드 비율 2번: 부분집합 입력·min 구조·비율 산수', () => {
    const t = text('card-spending-ratio-check-2026');
    expect(t).toContain('부분집합');
    expect(t).toContain('작은 금액(min)');
    expect(t).toContain('| 신용카드 | 1,000만원 | 50% |');
    expect(t).toContain('| 체크카드 | 800만원 | 40% |');
    expect(t).toContain('| 현금영수증 | 200만원 | 10% |');
    expect(t).not.toContain('70%');
  });

  it('가계부 4번: 누적 잔액 열·큰 지출 제외·저축 목표 조정', () => {
    const t = text('household-budget-2027-12-month-plan');
    expect(t).toContain('누적 잔액');
    expect(t).toContain('큰 지출을 뺀');
    expect(t).toContain('저축 목표를 낮추는');
  });

  it('연간 목표 5번: 월 총합 시간·주간 체크 전체 3개 이하·완료 기준/쉬는 주간/바쁜 달 입력', () => {
    const t = text('annual-goal-2027-monthly-action-plan');
    expect(t).toContain('월 총합 시간');
    expect(t).toContain('모든 목표를 합쳐 전체 3개 이하');
    expect(t).toContain('목표별 완료 기준');
    expect(t).toContain('쉬는 주간');
    expect(t).toContain('바쁜 달');
    expect(t).toContain('1월 8시간');
  });
});

describe('뮤즈 2차 재검수 반영(2026-12-17)', () => {
  const text = (slug: string) => readFileSync(join(dir, `${slug}.md`), 'utf8');

  it('렌더링 소스(결과 미리보기·UI 문구)에도 U+FFFD 가 없다', () => {
    for (const f of ['src/data/result-previews.ts', 'src/i18n/ui.ts']) {
      expect(readFileSync(join(process.cwd(), f), 'utf8').includes('�'), f).toBe(false);
    }
  });

  it('카드 ⑧ 요약(limits)과 본문이 25% 초과·미만 구분을 같게 말한다', () => {
    const r = recipes.find((x) => x.slug === 'card-spending-ratio-check-2026')!;
    const limits = r.fm.limits as string[];
    const lim = limits.join('\n');
    expect(lim).toContain('총급여 25%를 넘고 기본한도에 못 미친다면 체크카드·현금영수증으로 바꿀수록 공제가 늘 수 있습니다.');
    expect(lim).toContain('25%에 못 미치면 결제수단을 바꿔도 공제액은 0원입니다.');
    for (const l of limits) expect(l.length).toBeLessThanOrEqual(160);
    const t = text('card-spending-ratio-check-2026');
    expect(t).toContain('기본한도에 걸렸다면 추가 공제는 전통시장·대중교통·문화체육 사용분에서만');
    expect(t).not.toContain('기본한도를 다 채우지 못했다면 결제수단을 바꿔도 공제액이 그대로');
  });

  it('국민성장펀드 구간은 초과분 기준으로 쓴다', () => {
    const t = text('yearend-tax-2026-missed-deduction-checklist');
    expect(t).toContain('3,000만원 초과 5,000만원 이하분 20%·5,000만원 초과 7,000만원 이하분 10%');
    expect(t).not.toContain('3,000~5,000만원');
  });

  it('가계부 입력 예시의 큰 지출이 ⑥ 결과 표와 일치한다', () => {
    const t = text('household-budget-2027-12-month-plan');
    const input = /연중 큰 지출: \[예: ([^\]]+)\]/.exec(t)![1];
    const inputs = [...input.matchAll(/(\d+)월 \S+ (\d+)만원/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(inputs).toEqual([[2, 30], [3, 40], [5, 20], [8, 80], [9, 40], [12, 50]]);
    for (const [month, amount] of inputs) {
      const row = new RegExp('^\\| ' + month + '월 \\| 300 \\| 120 \\| 90 \\| 50 \\| (\\d+) \\|', 'm').exec(t);
      expect(row, month + '월 행').not.toBeNull();
      expect(Number(row![1]), month + '월 큰 지출').toBe(amount);
    }
  });
});

describe('나라장터 알리미 검수 반영(2026-12-18)', () => {
  const r = recipes.find((x) => x.slug === 'public-data-bid-telegram-alert')!;
  const prose = r.body
    .split(/^```.*$/m)
    .filter((_, i) => i % 2 === 0)
    .join('\n')
    .replace(/`[^`\n]*`/g, '');

  it('개발자용(dev) 9요소 레시피로 verified 다', () => {
    expect(r.fm.track).toBeUndefined();
    expect(r.fm.reviewStatus).toBe('verified');
    expect(r.fm.title).toContain('｜');
  });

  it('본문 문장의 물결표는 모두 \\~ 로 이스케이프되어 취소선이 생기지 않는다', () => {
    expect(prose.replace(/\\~/g, '')).not.toContain('~');
  });

  it('조회 쪽수를 넘기면 로그에 경고를 남긴다', () => {
    expect(r.body).toContain('주의: {MAX_PAGES}쪽까지만 조회했습니다');
  });
});

describe('checkSections 두 형식', () => {
  const nineBody = NINE_ELEMENT_SECTIONS.map((s) => `## ${s}\n\n내용\n`).join('\n');
  const sevenBody = REQUIRED_SECTIONS.map((s) => `## ${s}\n\n내용\n`).join('\n');
  it('9요소 형식을 검사한다', () => {
    expect(checkSections(nineBody)).toEqual([]);
    expect(checkSections(nineBody.replace('## ④ 개인정보 보호 팁', '## 팁'))[0].message).toContain('④');
  });
  it('기존 7개 형식도 검사한다', () => {
    expect(checkSections(sevenBody)).toEqual([]);
    expect(checkSections(sevenBody.replace('## ⑦ 비용', '## 비용'))).toHaveLength(1);
  });
});
