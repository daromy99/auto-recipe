// 2026-12-31 [오토레시피 주제] 메일(분야: 업무) 신규 3편.
// 중복 판단:
// - 단가 인상 공지문: 기존 work-quote-comparison-table(견적서 3장 비교)·work-contract-renewal-diff-table(계약 갱신안 비교)는
//   비교표라, 거래처에 보낼 인상 공지문(제목·본문·예상 문의·답변 문장)과 입력·출력이 달라 별도 추가.
// - 채용 면접 질문·평가표: 기존 english-interview-self-intro-followup 은 지원자용 영어 답변표라,
//   면접관용 평가 항목·질문·좋은 답변 신호·점수 기준과 달라 별도 추가.
// - 고객 불만 답변 3종: 기존 english-delivery-damage-exchange-cs-replies 는 해외 고객 CS 영문 답변이라,
//   국내 고객 불만을 사과→확인→보상→재발 방지 세 상황 답변으로 쓰는 이 표와 달라 별도 추가.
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
  'work-price-increase-customer-notice': ['work'],
  'work-interview-question-scorecard': ['work'],
  'work-customer-complaint-reply-three-types': ['work'],
};
const SLUGS = Object.keys(TOPICS);
const NEW = new Set(SLUGS);
const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

describe('업무 신규 3편 공통 규격(2026-12-31)', () => {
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

    it(`${slug}: verified + verifiedAt(2026-12-31) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2026-12-31');
      expect(fm.updatedAt).toBe('2026-12-31');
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

  it('3편은 다른 글에서 2회 이상 링크되고, 그중 기존 글에서도 1회 이상 들어온다', () => {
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
});

describe('거래처 단가 인상 공지문(work-price-increase-customer-notice)', () => {
  const { fm, body } = load('work-price-increase-customer-notice');

  it('입력값 5개와 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['기존 단가', '새 단가', '적용일', '인상 사유', '기존 거래처 혜택']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '공지 제목');
    expect(header).toEqual(['공지 제목', '본문 문단', '예상 문의', '답변 문장']);
    expect(previewFor('work-price-increase-customer-notice')!.ko.table!.columns).toEqual([
      '공지 제목',
      '본문 문단',
      '예상 문의',
      '답변 문장',
    ]);
  });

  it('⑥ 예시 인상률 검산이 맞다', () => {
    expect((13_200 - 12_000) / 12_000).toBeCloseTo(0.1, 10);
    expect((12_000 * 11) / 10).toBe(13_200);
    expect(Math.round(12_000 * 1.1)).toBe(13_200);
    expect(body).toContain('(13,200 − 12,000) ÷ 12,000 × 100 = 10');
    expect(body).toContain('12,000 × 1.10 = 13,200원');
    expect(body).toContain('| 12,000원(가상) | 13,200원(가상) | (13,200 − 12,000) ÷ 12,000 × 100 = 10 | 10% |');
  });

  it('반발을 줄이는 문장 바꾸기와 보내기 전 확인 목록이 있고, 법적 판단을 단정하지 않는다', () => {
    expect(body).toContain('반발을 줄이는 문장 바꾸기');
    expect(body).toContain('보내기 전 확인 목록');
    expect(body).toContain('양해 바랍니다');
    expect(body).toContain('입력에 없음');
    expect(fm.limits.join(' ')).toContain('법적 판단을 하지 않습니다');
    expect(body).toContain('계약서와 한 칸씩 대조');
  });

  it('프롬프트가 없는 사유 지어내기 금지와 인상률 계산식을 요구한다', () => {
    expect(body).toContain('없는 숫자·통계·원자재 가격을 지어내지 않는다');
    expect(body).toContain('(새 단가 − 기존 단가) ÷ 기존 단가 × 100');
    expect(body).toContain('공지 제목 | 본문 문단 | 예상 문의 | 답변 문장');
  });
});

describe('채용 면접 질문·평가표(work-interview-question-scorecard)', () => {
  const { fm, body } = load('work-interview-question-scorecard');

  it('입력값 4개와 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['채용 직무', '핵심 업무', '지원자 주요 경력', '꼭 확인할 역량']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '평가 항목');
    expect(header).toEqual(['평가 항목', '면접 질문', '좋은 답변 신호', '점수 기준']);
    expect(previewFor('work-interview-question-scorecard')!.ko.table!.columns).toEqual([
      '평가 항목',
      '면접 질문',
      '좋은 답변 신호',
      '점수 기준',
    ]);
  });

  it('⑥ 예시에 평가 항목 4개와 5점·3점·1점 기준이 있다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && r[3].startsWith('5점:'));
    expect(rows.length).toBeGreaterThanOrEqual(4);
    expect(body).toContain('5점: 순서와 결과 숫자까지 / 3점: 경험만 설명 / 1점: 일반론만');
    expect(body).toContain('“재고 오차 2% 감소”');
    expect(body).toContain('면접관이 미리 정할 것');
  });

  it('개인 신상 질문을 금지하고 이력서 사실 확인을 요구한다', () => {
    expect(body).toContain('질문하면 안 되는 것 목록');
    expect(body).toContain('나이·결혼·출산·종교·출신지');
    expect(body).toContain('입력에 없음');
    expect(fm.limits.join(' ')).toContain('개인 신상 질문은 넣지 않습니다');
    expect(fm.limits.join(' ')).toContain('이력서·서류와 대조해야 합니다');
  });

  it('프롬프트가 이력서 경력만 쓰게 하고 점수 기준 3단을 요구한다', () => {
    expect(body).toContain('경력에 없는 일·숫자·회사명을 지어내지 않는다');
    expect(body).toContain('5점·3점·1점에 해당하는 답변 모양');
    expect(body).toContain('평가 항목 | 면접 질문 | 좋은 답변 신호 | 점수 기준');
  });
});

describe('고객 불만 답변 3종(work-customer-complaint-reply-three-types)', () => {
  const { fm, body } = load('work-customer-complaint-reply-three-types');

  it('입력값 4개와 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['고객 불만 내용', '확인된 사실', '가능한 보상', '재발 방지 조치']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '답변 상황');
    expect(header).toEqual(['답변 상황', '사과·조치 문장', '보상 안내', '피해야 할 표현']);
    expect(previewFor('work-customer-complaint-reply-three-types')!.ko.table!.columns).toEqual([
      '답변 상황',
      '사과·조치 문장',
      '보상 안내',
      '피해야 할 표현',
    ]);
  });

  it('⑥ 예시가 접수 직후·확인 결과·처리 완료 세 상황과 보상 금액을 담는다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && r[0].endsWith('(가상)') && r[0].startsWith('1. '));
    const rows2 = tableRows(body).filter((r) => r.length === 4 && r[0].startsWith('2. '));
    const rows3 = tableRows(body).filter((r) => r.length === 4 && r[0].startsWith('3. '));
    expect(rows.length).toBeGreaterThanOrEqual(1);
    expect(rows2.length).toBeGreaterThanOrEqual(1);
    expect(rows3.length).toBeGreaterThanOrEqual(1);
    expect(body).toContain('접수 직후 첫 답변 (가상)');
    expect(body).toContain('확인 결과·처리 안내 (가상)');
    expect(body).toContain('처리 완료·재발 방지 안내 (가상)');
    expect(body).toContain('배송비 3,000원 할인');
    expect(body).toContain('부분 환불 5,000원');
    expect(body).toContain('포장재를 두 겹으로 바꾸고');
  });

  it('확인 안 된 사실은 확인 중으로 적고 보상 금액을 임의로 올리지 않게 한다', () => {
    expect(body).toContain('확인 중');
    expect(body).toContain('피해야 할 표현');
    expect(fm.limits.join(' ')).toContain('임의로 금액을 올리거나 약속한 문장은 지웁니다');
    expect(fm.limits.join(' ')).toContain('법적 분쟁·소비자 분쟁 기준 해석은 이 가이드가 하지 않습니다');
  });

  it('프롬프트가 세 상황과 사과→확인→조치→다음 안내 순서를 요구한다', () => {
    expect(body).toContain('접수 직후 첫 답변');
    expect(body).toContain('확인 결과·처리 안내');
    expect(body).toContain('처리 완료·재발 방지 안내');
    expect(body).toContain('사과 → 확인한 사실 → 조치·보상 → 다음 안내');
    expect(body).toContain('답변 상황 | 사과·조치 문장 | 보상 안내 | 피해야 할 표현');
  });
});
