// 2026-12-31 애드센스 '가치가 별로 없는 콘텐츠' 방어용 E-E-A-T 보강.
// 표준 프롬프트 템플릿(template: nine)과 구분되는 심층 비교·실전 실패기 5편(template: longform)과
// 편집 원칙(Editorial Policy)·소개(About) 신뢰 정보 보강을 고정한다.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRecipe, checkSections, extractH2, LONGFORM_SECTIONS } from '../scripts/lib/recipe';
import { RecipeSchema } from '../src/lib/schema';
import { isRecipeIndexable } from '../src/lib/indexing';
import { previewFor } from '../src/data/result-previews';
import { curatedRelated, RELATED_GUIDES } from '../src/data/related-guides';
import { scanContentSafety } from '../src/lib/content-safety';
import { CONTACT_EMAIL, OPERATOR_NAME, OPERATOR_NAME_EN, OPERATOR_REPRESENTATIVE } from '../src/lib/site';

const DIR = join(process.cwd(), 'src/content/recipes');
const ROOT = process.cwd();
const load = (slug: string) => {
  const raw = readFileSync(join(DIR, `${slug}.md`), 'utf8');
  const r = parseRecipe(raw);
  return { raw, fm: (r.frontmatter ?? {}) as Record<string, any>, body: r.body };
};
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

const TOPICS: Record<string, string[]> = {
  'ai-assistant-work-comparison': ['ai', 'work'],
  'ai-prompt-fail-7-reasons': ['ai'],
  'ai-tax-legal-calculation-safety': ['money', 'life'],
  'ai-household-budget-receipt-errors': ['money', 'life'],
  'english-business-email-ai-translation': ['english', 'work'],
};
const SLUGS = Object.keys(TOPICS);
// 2027-01-01에 이어 붙인 심층 점검표 5편(별도 테스트 tests/eeat-longform-2027-01-01.test.ts).
const LONGFORM_2027 = [
  'jeonse-contract-registry-check',
  'secondhand-trade-scam-checklist',
  'travel-money-exchange-roaming-compare',
  'labor-contract-annual-leave-check',
  'windows-pc-slow-storage-check',
];
const NEW = new Set(SLUGS);

const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

describe('심층 비교·실전 실패기 5편 공통 규격(2026-12-31)', () => {
  it('template: longform 은 2026-12-31 5편과 2027-01-01 5편뿐이다', () => {
    const longform = readdirSync(DIR)
      .filter((f) => f.endsWith('.md'))
      .map((f) => ({ slug: f.replace(/\.md$/, ''), fm: (parseRecipe(readFileSync(join(DIR, f), 'utf8')).frontmatter ?? {}) as Record<string, any> }))
      .filter((r) => r.fm.template === 'longform')
      .map((r) => r.slug)
      .sort();
    expect(longform).toEqual([...SLUGS, ...LONGFORM_2027].sort());
  });

  for (const slug of SLUGS) {
    const { raw, fm, body } = load(slug);

    it(`${slug}: 입문 심층 가이드이고 4대 AI 도구(모두의 AI 포함)를 지원한다`, () => {
      expect(fm.track).toBe('beginner');
      expect(fm.template).toBe('longform');
      expect(fm.tools).toEqual(['claude-app', 'chatgpt', 'gemini-app', 'allai']);
      expect(fm.topics).toEqual(TOPICS[slug]);
      expect(fm.monthlyCost).toBe('0원(무료 AI 사용 시)');
      expect(fm.level).toBe('copy10');
      expect(fm.goals).toContain('zero-cost');
      expect(fm.series).toBeUndefined();
      expect(RecipeSchema.safeParse(fm).success, '스키마 통과').toBe(true);
    });

    it(`${slug}: 제목 90자 이내, 설명 160자 이내, 첫 120자에 무료·소요시간이 있다`, () => {
      expect(fm.title).toContain('｜');
      expect(fm.title.length).toBeLessThanOrEqual(90);
      expect(fm.description.length).toBeLessThanOrEqual(160);
      const head = fm.description.slice(0, 120);
      expect(head).toContain('무료');
      expect(head).toMatch(/준비 \d+분/);
      expect(head).toContain(`준비 ${fm.estimatedMinutes}분`);
    });

    it(`${slug}: verified + verifiedAt(2026-12-31) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2026-12-31');
      expect(fm.updatedAt).toBe('2026-12-31');
      expect(fm.reviewApproved).toBeUndefined();
      expect(isRecipeIndexable(raw)).toBe(true);
    });

    it(`${slug}: longform 9개 섹션을 순서대로 갖고 깊이 있는 롱폼이다`, () => {
      expect(checkSections(body)).toEqual([]);
      const h2 = extractH2(body);
      const idx = LONGFORM_SECTIONS.map((s) => h2.findIndex((h) => h === s || h.startsWith(`${s} `)));
      expect(idx.every((i) => i >= 0)).toBe(true);
      expect([...idx].sort((a, b) => a - b)).toEqual(idx);
      expect(body.length, '롱폼 분량').toBeGreaterThanOrEqual(6000);
    });

    it(`${slug}: 결과 미리보기와 내부 링크 짝 3개가 있고 짝은 relatedSlugs 와 같다`, () => {
      expect(previewFor(slug), `${slug} 미리보기`).toBeTruthy();
      const links = curatedRelated(slug, 3);
      expect(links).toHaveLength(3);
      expect(links.map((l) => l.slug).sort()).toEqual([...fm.relatedSlugs].sort());
    });

    it(`${slug}: relatedSlugs 는 실제 레시피이고 ⑨ 본문에 링크가 있다`, () => {
      for (const s of fm.relatedSlugs) {
        expect(existsSync(join(DIR, `${s}.md`)), `${slug} → ${s}`).toBe(true);
        expect(body, `${slug} → ${s}`).toContain(`(/guides/${s})`);
      }
    });

    it(`${slug}: 콘텐츠 안전 검사(금지어·개인정보)를 통과하고 이메일 주소·@ 가 없다`, () => {
      expect(scanContentSafety(raw)).toEqual([]);
      expect(body).not.toMatch(/@/);
    });

    it(`${slug}: 가상 예시·모두의 AI 안내·편집 원칙 링크·문제해결 표(증상|원인|해결)가 있다`, () => {
      expect(body).toContain('가상');
      expect(body).toContain('모두의 AI');
      expect(body).toContain('[편집 원칙](/editorial-policy)');
      const trouble = tableRows(body).find((r) => r[0] === '증상');
      expect(trouble).toEqual(['증상', '원인', '해결']);
    });

    it(`${slug}: 제목·설명이 보장·과장을 약속하지 않는다`, () => {
      for (const w of ['보장합니다', '무조건', '완벽']) {
        expect(fm.title, w).not.toContain(w);
        expect(fm.description, w).not.toContain(w);
      }
    });
  }

  it('5편은 다른 글에서 2회 이상 링크되고, 그중 기존 글에서도 1회 이상 들어온다', () => {
    for (const slug of SLUGS) {
      const from = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== slug && v.slice(0, 3).some((l) => l.slug === slug));
      expect(from.length, `${slug} inbound`).toBeGreaterThanOrEqual(2);
      expect(from.some(([k]) => !NEW.has(k)), `${slug}: 기존 글에서 들어오는 링크`).toBe(true);
    }
  });

  it('기존 글의 인바운드 최소선(ai-year-review-2026 = 4곳)은 그대로다', () => {
    const from = Object.entries(RELATED_GUIDES).filter(
      ([k, v]) => k !== 'ai-year-review-2026' && v.slice(0, 3).some((l) => l.slug === 'ai-year-review-2026'),
    );
    expect(from.map(([k]) => k).sort()).toEqual([
      'annual-goal-2027-monthly-action-plan',
      'my-user-manual-card',
      'newyear-goal-2027-weekly-plan',
      'yearend-thankyou-letter',
    ]);
  });
});

describe('ChatGPT·Claude·Gemini 업무 비교(ai-assistant-work-comparison)', () => {
  const { fm, body } = load('ai-assistant-work-comparison');

  it('요약·글쓰기·표 정리·코딩 보조 4개 작업과 비교표를 담는다', () => {
    for (const w of ['요약', '글쓰기', '표 정리', '코딩 보조']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '작업' && r.length === 4);
    expect(header).toEqual(['작업', '이런 요청에 강하다', '자주 나오는 실패 패턴', '확인·검증 방법']);
    expect(previewFor('ai-assistant-work-comparison')!.ko.table!.columns).toEqual([
      '작업',
      '강점으로 꼽히는 요청',
      '자주 나는 실패',
      '확인 방법',
    ]);
    expect(body).toContain('선택 기준표');
    expect(body).toContain('고치기 전');
    expect(body).toContain('고치기 후');
  });

  it('모델·버전이 바뀐다는 한계를 밝히고 특정 AI가 항상 낫다고 단정하지 않는다', () => {
    expect(fm.limits.join(' ')).toContain('특정 시점의 점수표가 아닙니다');
    expect(fm.limits.join(' ')).toContain('어느 AI가 항상 더 정확하다고 단정하지 않습니다');
    expect(body).toContain('같은 입력');
  });
});

describe('AI 프롬프트가 망하는 7가지 이유(ai-prompt-fail-7-reasons)', () => {
  const { body } = load('ai-prompt-fail-7-reasons');

  it('7가지 이유가 표에 모두 있다', () => {
    const reasons = tableRows(body).filter((r) => /^\d\. /.test(r[0]) && r.length === 4);
    expect(reasons.length).toBeGreaterThanOrEqual(7);
    for (const w of ['목표가 모호', '형식 누락', '자료 없음', '숫자 검증 누락', '금지 조건 없음', '한 번에 많이 시킴', '결과를 그대로 씀']) {
      expect(body, w).toContain(w);
    }
    expect(previewFor('ai-prompt-fail-7-reasons')!.ko.table!.columns).toEqual(['이유', '망하는 신호', '고치는 한 줄']);
    expect(previewFor('ai-prompt-fail-7-reasons')!.ko.table!.rows).toHaveLength(7);
  });

  it('고치기 전·후 예시와 6칸 점검표가 있다', () => {
    expect(body).toContain('고치기 전');
    expect(body).toContain('고치기 후');
    for (const w of ['역할', '목표', '자료', '형식', '금지', '검증']) expect(body, w).toContain(w);
    expect(body).toContain('6칸');
  });
});

describe('연말정산·세금·법률 AI 계산 안전(ai-tax-legal-calculation-safety)', () => {
  const { fm, body } = load('ai-tax-legal-calculation-safety');

  it('국세청·홈택스·국가법령정보센터 공식 교차 검증 루틴을 담는다', () => {
    for (const w of ['국세청', '홈택스', '국가법령정보센터', '위택스', '정부24', '대한법률구조공단']) expect(body, w).toContain(w);
    for (const url of ['https://www.nts.go.kr', 'https://www.hometax.go.kr', 'https://www.law.go.kr', 'https://www.gov.kr']) {
      expect(body, url).toContain(url);
    }
    expect(body).toContain('6단계 루틴');
    expect(body).toContain('교차 검증 체크리스트');
    const header = tableRows(body).find((r) => r[0] === '확인 단계');
    expect(header).toEqual(['확인 단계', '하는 일', '확인처', '완료 기준']);
    expect(previewFor('ai-tax-legal-calculation-safety')!.ko.table!.columns).toEqual(['확인 단계', '확인할 것', '확인처', '완료 기준']);
  });

  it('세무·법률 자문이 아님을 밝히고 기준일·전문가 확인을 요구한다', () => {
    expect(fm.limits.join(' ')).toContain('세무·법률 자문이 아닙니다');
    expect(fm.limits.join(' ')).toContain('기준일');
    expect(body).toContain('기준일');
    expect(body).toContain('세무사');
    expect(body).toContain('변호사');
  });
});

describe('가계부·영수증 AI 오류 검산법(ai-household-budget-receipt-errors)', () => {
  const { body } = load('ai-household-budget-receipt-errors');

  it('오류 5가지와 예시 산수가 맞는다', () => {
    for (const w of ['합계 불일치', '중복 집계', '분류 착각', '부호 반대', '이체 포함']) expect(body, w).toContain(w);
    expect(5_800 + 62_000 + 8_900 + 4_500 + 32_000).toBe(113_200);
    expect(113_200 - 5_000).toBe(108_200);
    expect(body).toContain('5,800 + 62,000 + 8,900 + 4,500 + 32,000 = 113,200');
    expect(body).toContain('113,200 − 5,000 = 108,200');
    expect(previewFor('ai-household-budget-receipt-errors')!.ko.table!.columns).toEqual(['구분', '원본 대조 전 (가상)', '검산 후 (가상)', '차이']);
  });

  it('검산 5단계와 원본 행 수·계산기 재계산을 요구한다', () => {
    expect(body).toContain('100% 검산법 5단계');
    expect(body).toContain('원본 줄 수');
    expect(body).toContain('계산기로');
    expect(body).toContain('거래 유형');
  });
});

describe('영어 비즈니스 메일 AI 번역(english-business-email-ai-translation)', () => {
  const { fm, body } = load('english-business-email-ai-translation');

  it('어색해지는 6가지 표현과 수정 공식을 담는다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && /^\d\. /.test(r[0]));
    expect(rows.length).toBeGreaterThanOrEqual(6);
    for (const w of ['공손함 과잉', '명령형 오역', '호칭·직책', '겸양·자기비하', '시간·압박', '맺음말']) expect(body, w).toContain(w);
    expect(previewFor('english-business-email-ai-translation')!.ko.table!.columns).toEqual(['표현 유형', '어색한 AI 번역 (가상)', '고친 문장 (가상)']);
    expect(previewFor('english-business-email-ai-translation')!.ko.table!.rows).toHaveLength(6);
  });

  it('4단 공식과 역번역 확인, 날짜 표기 주의를 담는다', () => {
    expect(body).toContain('4단 공식');
    expect(body).toContain('역번역');
    expect(body).toContain('Could you');
    expect(body).toContain('January 20');
    expect(fm.limits.join(' ')).toContain('전문가 검토');
  });
});

describe('편집 원칙(Editorial Policy)·소개(About) E-E-A-T 강화', () => {
  it('편집 원칙 ko·en 페이지와 화면이 있다', () => {
    expect(existsSync(join(ROOT, 'src/views/EditorialPolicyView.astro'))).toBe(true);
    expect(existsSync(join(ROOT, 'src/pages/editorial-policy.astro'))).toBe(true);
    expect(existsSync(join(ROOT, 'src/pages/en/editorial-policy.astro'))).toBe(true);
    expect(read('src/pages/editorial-policy.astro')).toContain('lang="ko"');
    expect(read('src/pages/en/editorial-policy.astro')).toContain('lang="en"');
  });

  it('편집 원칙이 운영 주체·AI 활용 투명성·검수·정정·광고 분리를 밝힌다', () => {
    const s = read('src/views/EditorialPolicyView.astro');
    for (const w of ['OPERATOR_NAME', 'OPERATOR_NAME_EN', 'OPERATOR_REPRESENTATIVE', 'CONTACT_EMAIL']) expect(s, w).toContain(w);
    for (const w of ['AI 활용 투명성', '검수 절차', '업데이트와 정정', '광고와 편집의 분리', '개인정보와 예시']) expect(s, w).toContain(w);
    for (const w of ['How we use AI', 'Review process', 'Updates and corrections', 'Ads kept apart from editing']) expect(s, w).toContain(w);
    expect(s).toContain("alternates={{ ko: '/editorial-policy', en: '/en/editorial-policy' }}");
  });

  it('소개 페이지가 편집 원칙·AI 투명성·업데이트 날짜를 연결한다', () => {
    const s = read('src/views/AboutView.astro');
    expect(s).toContain('id="editorial-policy"');
    expect(s).toContain('id="ai-transparency"');
    expect(s).toContain('href="/editorial-policy"');
    expect(s).toContain('href="/en/editorial-policy"');
    expect(s).toContain('최종 업데이트: 2026-12-31');
    expect(s).toContain('Last updated: 2026-12-31');
    expect(s).toContain('AI가 자동으로 게시하는 글은 없습니다');
  });
});
