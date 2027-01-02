// 2027-01-02 [오토레시피 주제] 메일(분야: 영어) 신규 2편.
// 채택:
// - 영문 계약서 독소조항 체크표: 해외 클라이언트의 영문 계약서 전문·내 역할(수급자/발주자)·가장 걱정되는 조항을 넣어
//   조항 원문·쉬운 뜻·내게 불리한 점·수정 요청 영문 문장 표를 만든다. 기존 work-contract-renewal-diff-table 은
//   두 한국어 계약서의 달라진 조항 비교표라서, 영문 계약서 원문 해석·수정 요청 영문 문장과는 입력·출력이 달라 별도 추가(짝으로 연결).
// - 해외 판매 상품 상세페이지 영문 카피·FAQ: 상품 특징·사용법·배송 기간·반품·교환 조건으로
//   섹션 | 영문 문장 | 강조 포인트 | 피해야 할 표현 문장표를 만든다. 기존 english-delivery-damage-exchange-cs-replies 는
//   고객 문의에 답하는 CS 영문 답변이라 달라 별도 추가(짝으로 연결).
// 중복 제외: 오픽 돌발질문 소재표(기존 english-opic-surprise-1min-skeleton·opic-mock-test-feedback 과 중복).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRecipe } from '../scripts/lib/recipe';
import { isRecipeIndexable } from '../src/lib/indexing';
import { previewFor } from '../src/data/result-previews';
import { curatedRelated, RELATED_GUIDES } from '../src/data/related-guides';
import { scanContentSafety } from '../src/lib/content-safety';

const DIR = join(process.cwd(), 'src/content/recipes');
const load = (slug: string) => {
  const raw = readFileSync(join(DIR, `${slug}.md`), 'utf8');
  const r = parseRecipe(raw);
  return { raw, fm: (r.frontmatter ?? {}) as Record<string, any>, body: r.body };
};

const TOPICS: Record<string, string[]> = {
  'english-contract-red-flag-checklist': ['english', 'work'],
  'english-product-page-copy-faq': ['english', 'work'],
};
const SLUGS = Object.keys(TOPICS);
const NEW = new Set(SLUGS);
const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

describe('영어 신규 2편 공통 규격(2027-01-02)', () => {
  for (const slug of SLUGS) {
    const { raw, fm, body } = load(slug);

    it(`${slug}: 입문 9요소 레시피이고 4대 AI 도구(모두의 AI 포함)를 지원한다`, () => {
      expect(fm.track).toBe('beginner');
      expect(fm.template).toBe('nine');
      expect(fm.tools).toEqual(['claude-app', 'chatgpt', 'gemini-app', 'allai']);
      expect(fm.topics).toEqual(TOPICS[slug]);
      expect(fm.monthlyCost).toBe('0원(무료 AI 사용 시)');
      expect(fm.level).toBe('copy10');
      expect(fm.goals).toContain('zero-cost');
      expect(fm.series).toBeUndefined();
    });

    it(`${slug}: 제목 90자 이내, 설명 160자 이내, 첫 120자에 무료·소요시간이 있다`, () => {
      expect(fm.title).toContain('｜');
      expect(fm.title).toContain('(Claude 앱·ChatGPT·Gemini·모두의 AI)');
      expect(fm.title.length).toBeLessThanOrEqual(90);
      expect(fm.description.length).toBeLessThanOrEqual(160);
      const head = fm.description.slice(0, 120);
      expect(head).toContain('무료');
      expect(head).toMatch(/준비 \d+분/);
      expect(head).toContain(`준비 ${fm.estimatedMinutes}분`);
    });

    it(`${slug}: verified + verifiedAt(2027-01-02) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2027-01-02');
      expect(fm.updatedAt).toBe('2027-01-02');
      expect(fm.reviewApproved).toBeUndefined();
      expect(isRecipeIndexable(raw)).toBe(true);
    });

    it(`${slug}: 결과 미리보기와 내부 링크 짝 3개가 있고 짝은 relatedSlugs 와 같다`, () => {
      expect(previewFor(slug), `${slug} 미리보기`).toBeTruthy();
      const links = curatedRelated(slug, 3);
      expect(links).toHaveLength(3);
      expect(links.map((l) => l.slug).sort()).toEqual([...fm.relatedSlugs].sort());
    });

    it(`${slug}: 빈칸 예시([예: …])와 흔한 막힘 해결법, 모두의 AI 안내가 있다`, () => {
      expect(body).toMatch(/\[예: [^\]]+\]/);
      expect(body).toContain('흔한 막힘 해결법');
      expect(body).toContain('모두의 AI');
      expect(body).toMatch(/\*\*짧게 보낼 때\*\*: /);
    });

    it(`${slug}: 콘텐츠 안전 검사(금지어·개인정보)를 통과하고 이메일 주소가 없다`, () => {
      expect(scanContentSafety(raw)).toEqual([]);
      expect(body).not.toMatch(/@/);
    });

    it(`${slug}: 제목·설명이 보장·과장을 약속하지 않는다`, () => {
      for (const w of ['보장합니다', '무조건', '완벽']) {
        expect(fm.title, w).not.toContain(w);
        expect(fm.description, w).not.toContain(w);
      }
    });
  }

  it('2편은 다른 글에서 2회 이상 링크되고, 그중 기존 글에서도 1회 이상 들어온다', () => {
    for (const slug of SLUGS) {
      const from = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== slug && v.slice(0, 3).some((l) => l.slug === slug));
      expect(from.length, `${slug} inbound`).toBeGreaterThanOrEqual(2);
      expect(from.some(([k]) => !NEW.has(k)), `${slug}: 기존 글에서 들어오는 링크`).toBe(true);
    }
  });

  it('relatedSlugs 는 모두 실제 레시피이고, ⑨ 본문에 링크가 있다', () => {
    for (const slug of SLUGS) {
      const { fm, body } = load(slug);
      for (const s of fm.relatedSlugs) {
        expect(readFileSync(join(DIR, `${s}.md`), 'utf8').length).toBeGreaterThan(0);
        expect(body, `${slug} → ${s}`).toContain(`(/guides/${s})`);
      }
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

  it('짝을 교체한 기존 글의 인바운드도 2회 이상 남아 있다', () => {
    for (const s of ['labor-contract-annual-leave-check', 'english-hotel-cancellation-refund-email', 'ai-message-reply-drafts', 'work-quote-comparison-table']) {
      const n = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== s && v.slice(0, 3).some((l) => l.slug === s)).length;
      expect(n, `${s} inbound`).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('영문 계약서 독소조항 체크표(english-contract-red-flag-checklist)', () => {
  const { fm, body } = load('english-contract-red-flag-checklist');

  it('입력값(계약서 전문·내 역할·걱정 조항)과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['영문 계약서 전문', '내 역할', '가장 걱정되는 조항', '수급자', '발주자']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '조항 원문');
    expect(header).toEqual(['조항 원문', '쉬운 뜻', '내게 불리한 점', '수정 요청 영문 문장']);
    expect(previewFor('english-contract-red-flag-checklist')!.ko.table!.columns).toEqual([
      '조항 원문',
      '쉬운 뜻',
      '내게 불리한 점',
      '수정 요청 영문 문장',
    ]);
    expect(tableRows(body).filter((r) => r.length === 4 && /^\d+\.\d+ /.test(r[0])).length).toBeGreaterThanOrEqual(5);
  });

  it('법률 자문이 아님과 서명 전 전문가 확인을 limits·본문에 분명히 적는다', () => {
    expect(fm.limits.join(' ')).toContain('법률 자문이 아닙니다');
    expect(fm.limits.join(' ')).toContain('전문가의 확인');
    expect(body).toContain('법률 자문이 아니며');
    expect(body).toContain('서명 전에는 전문가 확인이 필요합니다');
    expect(body).toContain('전문가에게 물어볼 질문 5개');
    expect(body).toContain('서명 전 최종 확인 체크리스트');
  });

  it('기밀·개인정보 가림(가린 사본·가명)을 privacyTip 과 본문에 적는다', () => {
    expect(fm.privacyTip).toContain('가린 사본');
    expect(fm.privacyTip).toContain('Client A');
    expect(body).toContain('가린 사본');
    expect(body).toContain('Company A');
    expect(body).toContain('금액 X(가상)');
  });

  it('프롬프트가 원문 인용·지어내기 금지·해석 확인 필요·수정 요청 문장을 요구한다', () => {
    expect(body).toContain('조항 원문 | 쉬운 뜻 | 내게 불리한 점 | 수정 요청 영문 문장');
    expect(body).toContain('없는 조항·번호·금액·날짜를 지어내지 않는다');
    expect(body).toContain('해석 확인 필요');
    expect(body).toContain('수정 요청 영문 문장');
    expect(body).toContain('Could we');
    expect(body).toContain('법률 자문이 아니야');
  });

  it('⑥ 예시 계약서가 가상이며 조항 원문과 수정 문장이 짝을 이룬다', () => {
    expect(body).toContain('가상의 프리랜서 용역 계약서');
    expect(body).toContain('4.2 Client shall pay the total fee of USD 3,000 within 90 days');
    expect(body).toContain('6.1 Contractor assigns all intellectual property rights');
    expect(body).toContain('8.3 Contractor shall indemnify Client against any and all claims');
    expect(body).toContain('9.1 Client may terminate this Agreement at any time without cause');
    expect(body).toContain('11.4 This Agreement automatically renews');
    expect(body).toContain('Could we cap the Contractor');
  });
});

describe('해외 판매 상품 상세페이지 영문 카피·FAQ(english-product-page-copy-faq)', () => {
  const { fm, body } = load('english-product-page-copy-faq');

  it('입력값(특징·사용법·배송 기간·반품 조건)과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['상품 특징과 사용법', '배송 기간', '반품·교환 조건', '판매 채널과 대상 국가', '셀링 포인트']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '섹션');
    expect(header).toEqual(['섹션', '영문 문장', '강조 포인트', '피해야 할 표현']);
    expect(previewFor('english-product-page-copy-faq')!.ko.table!.columns).toEqual([
      '섹션',
      '영문 문장',
      '강조 포인트',
      '피해야 할 표현',
    ]);
    expect(tableRows(body).filter((r) => ['헤드라인', '핵심 특징', '사용법', '배송 안내', '반품·교환 안내', 'FAQ', 'CTA'].includes(r[0])).length).toBe(7);
  });

  it('과장·효능 보증 표현 금지와 판매자 본인 확인을 limits·본문에 적는다', () => {
    expect(fm.limits.join(' ')).toContain('판매자 본인이 확인');
    expect(fm.limits.join(' ')).toContain('과장·효능 보증 표현');
    expect(body).toContain('과장·효능 보증 표현');
    expect(body).toContain('100% 보장');
    expect(body).toContain('판매자 본인이 최종 확인');
    expect(body).toContain('게시 전 확인 목록');
  });

  it('고객 정보 비입력(가명·가상 후기)을 privacyTip 과 본문에 적는다', () => {
    expect(fm.privacyTip).toContain('Customer A');
    expect(fm.privacyTip).toContain('Order A1234(가상)');
    expect(body).toContain('실제 고객 후기를 AI에 통째로 붙여넣지 않습니다');
  });

  it('프롬프트가 내가 준 정보만 쓰기·없는 수치 금지·FAQ 5개를 요구한다', () => {
    expect(body).toContain('섹션 | 영문 문장 | 강조 포인트 | 피해야 할 표현');
    expect(body).toContain('없는 사양·인증·수치·후기를 지어내지 않는다');
    expect(body).toContain('"확인 후 안내"로 적는다');
    expect(body).toContain('FAQ 5개');
    expect(body).toContain('경쟁 상품이나 회사 이름을 쓰지 않는다');
  });

  it('⑥ 예시가 가상 상품이며 배송·반품 문장에 내가 준 숫자만 들어간다', () => {
    expect(body).toContain('가상의 상품');
    expect(body).toContain('Orders ship within 2 business days.');
    expect(body).toContain('Returns are accepted within 14 days of delivery');
    expect(body).toContain('Import duties and taxes may apply');
    expect(body).toContain('Q: Can I put it in the dishwasher?');
  });
});
