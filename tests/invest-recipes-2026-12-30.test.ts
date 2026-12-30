// 2026-12-30 [오토레시피 주제] 메일(분야: 투자 — 공시·제도 확인형) 신규 3편.
// 중복 판단:
// - 상장사 현금배당 공시 확인표: 기존 invest-dividend-stock-compare-table 은 두 회사의 최근 5년 배당 이력·배당성향을 비교하는 표라
//   단일 '현금·현물배당 결정 공시'의 배당기준일·지급 예정일을 확인하는 이 표와 입력·출력이 달라 별도 추가.
// - 감사보고서 감사의견 확인표: 기존 invest-annual-report-risk-table 은 사업보고서의 위험 문장 요약표라 문서(감사보고서)와 항목(감사의견·강조사항·계속기업 불확실성)이 달라 별도 추가.
// 금지어(주식·종목·매수·매도·배당금 등) 때문에 '회사명'·'기업명'·'1주당 배당'·'산 날/판 날' 표현을 쓴다.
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
  'invest-cash-dividend-disclosure-checklist': ['invest'],
  'invest-overseas-capital-gains-tax-summary': ['invest'],
  'invest-audit-report-opinion-checklist': ['invest'],
};
const SLUGS = Object.keys(TOPICS);
const NEW = new Set(SLUGS);
const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const dow = (y: number, m: number, d: number) => '일월화수목금토'[new Date(y, m - 1, d).getDay()];

describe('투자 신규 3편 공통 규격(2026-12-30)', () => {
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

    it(`${slug}: verified + verifiedAt(2026-12-30) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2026-12-30');
      expect(fm.updatedAt).toBe('2026-12-30');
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
      expect(body).not.toMatch(/주식|종목|매수|매도|수익률|배당금|공모주/);
    });

    it(`${slug}: 금융·투자 원칙 문구와 프롬프트 금지 규칙이 있다`, () => {
      for (const word of ['원문 원칙', '검산 원칙', '민감정보 미입력 원칙', '투자 권유가 아닙니다', '원금 손실']) {
        expect(body, word).toContain(word);
      }
      expect(fm.limits.join(' ')).toContain('투자 권유가 아닙니다');
      expect(fm.limits.join(' ')).toContain('원금 손실');
      expect(body).toContain('계산기');
      const prompt = /```text\n([\s\S]*?)```/.exec(body.slice(body.indexOf('## ⑤')))![1];
      expect(prompt).toMatch(/권하지 않/);
      expect(prompt).toMatch(/예측|전망|점수/);
      expect(prompt).toMatch(/추천/);
    });

    it(`${slug}: 제목·설명이 추천·보장·수익을 약속하지 않는다`, () => {
      for (const w of ['추천합니다', '추천드립니다', '보장합니다', '무조건', '수익']) {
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

describe('현금배당 결정 공시 확인표(invest-cash-dividend-disclosure-checklist)', () => {
  const { fm, body } = load('invest-cash-dividend-disclosure-checklist');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['회사명', '공시 원문', '공시일·기준일', '배당 구분', '검산용 가상 수량']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '배당기준일');
    expect(header).toEqual(['배당기준일', '1주당 배당', '지급 예정일', '공시에서 다시 확인할 항목']);
  });

  it('⑥ 예시 날짜 요일과 검산 산수가 맞다', () => {
    expect(dow(2027, 1, 15)).toBe('금');
    expect(dow(2027, 2, 5)).toBe('금');
    expect(body).toContain('2027-01-15(금)');
    expect(body).toContain('2027-02-05(금)');
    expect(500 * 1_800_000).toBe(900_000_000);
    expect(550 * 200_000).toBe(110_000_000);
    expect(900_000_000 + 110_000_000).toBe(1_010_000_000);
    expect(100 * 500).toBe(50_000);
    expect(body).toContain('| 보통주 배당 합계 | 500원 × 1,800,000주 | 900,000,000원 |');
    expect(body).toContain('| 우선주 배당 합계 | 550원 × 200,000주 | 110,000,000원 |');
    expect(body).toContain('| 표의 합계 | 900,000,000 + 110,000,000 | 1,010,000,000원 |');
    expect(body).toContain('| 검산용 가상 수량 100주(보통주) | 100 × 500원 | 50,000원 |');
  });

  it('지급 예정일은 예정일이고 실제 입금일은 증권사 안내로 확인하게 한다', () => {
    expect(body).toContain('지급 예정일’은 예정일이고 실제 입금일은 증권사 처리 일정에 따라 다를 수 있습니다');
    expect(body).toContain('공시에 없음');
    expect(body).toContain('자사주');
    expect(fm.limits.join(' ')).toContain('‘지급 예정일’은 예정일이고 실제 입금일은 증권사 처리 일정에 따라 다를 수 있습니다');
  });

  it('프롬프트가 원문 대조와 사실·해석 분리를 요구한다', () => {
    expect(body).toContain('사실(원문 숫자)과 해석(가능한 읽기)을 나눠 쓴다');
    expect(body).toContain('"더 좋다·유리하다" 같은 평가나 점수는 쓰지 않는다');
    expect(body).toContain('내가 계산기로 검산할 것');
    expect(body).toContain('공시 원문에서 다시 확인할 것');
  });
});

describe('해외 상장 기업 양도소득세 정리표(invest-overseas-capital-gains-tax-summary)', () => {
  const { fm, body } = load('invest-overseas-capital-gains-tax-summary');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['증권사 거래내역서', '거래한 기업과 거래일', '수량·단가·수수료', '적용 환율', '신고 연도']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '기업명·거래일');
    expect(header).toEqual(['기업명·거래일', '취득가액(원화 환산)', '양도가액·필요경비', '신고 전 누락 확인']);
  });

  it('⑥ 예시 원화 환산·차익 계산이 맞다', () => {
    expect(10 * 120 * 1300).toBe(1_560_000);
    expect(10 * 150 * 1380).toBe(2_070_000);
    expect(2_070_000 - 1_560_000 - 15_000).toBe(495_000);
    expect(5 * 200 * 1320).toBe(1_320_000);
    expect(5 * 180 * 1400).toBe(1_260_000);
    expect(1_260_000 - 1_320_000 - 12_000).toBe(-72_000);
    expect(20 * 50 * 1350).toBe(1_350_000);
    expect(20 * 65 * 1450).toBe(1_885_000);
    expect(1_885_000 - 1_350_000 - 20_000).toBe(515_000);
    expect(495_000 - 72_000 + 515_000).toBe(938_000);
    expect(body).toContain('10주 × $120 × 1,300원 = 1,560,000원');
    expect(body).toContain('10주 × $150 × 1,380원 = 2,070,000원');
    expect(body).toContain('| 가상기업 A | 2,070,000 − 1,560,000 − 15,000 | 495,000원 |');
    expect(body).toContain('| 가상기업 B | 1,260,000 − 1,320,000 − 12,000 | −72,000원 |');
    expect(body).toContain('| 가상기업 C | 1,885,000 − 1,350,000 − 20,000 | 515,000원 |');
    expect(body).toContain('495,000 − 72,000 + 515,000 = 938,000원');
  });

  it('세율·공제·기한·환율 기준을 단정하지 않고 국세청 안내 확인으로 남긴다', () => {
    expect(body).toContain('국세청 안내 확인 필요');
    expect(body).toContain('"국세청 안내 확인 필요"');
    expect(body).toContain('손실 거래를 차익과 합칠 수 있는지');
    expect(body).toContain('한국은행');
    expect(fm.limits.join(' ')).toContain('세법 자문도 아닙니다');
    expect(fm.limits.join(' ')).toContain('국세청·한국은행 공식 안내를 직접 확인하세요');
  });

  it('프롬프트가 환율 지어내기 금지와 사실·해석 분리를 요구한다', () => {
    expect(body).toContain('사실(원문 숫자)과 해석(가능한 읽기)을 나눠 쓴다');
    expect(body).toContain('내가 주지 않은 환율은 지어내지 않는다');
    expect(body).toContain('"유리하다·절세된다" 같은 평가나 점수는 쓰지 않는다');
    expect(body).toContain('내가 계산기로 검산할 것');
    expect(body).toContain('신고 전 추가로 확인할 것');
  });
});

describe('감사보고서 감사의견 확인표(invest-audit-report-opinion-checklist)', () => {
  const { fm, body } = load('invest-audit-report-opinion-checklist');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['회사명', '감사보고서 원문', '회계연도·기준일', '전년도 감사보고서 문단']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '감사의견 종류');
    expect(header).toEqual(['감사의견 종류', '강조사항 핵심 문구', '전년 대비 달라진 점', '원문에서 확인할 위치']);
  });

  it('⑥ 예시에 의견 종류·계속기업 불확실성·한정의견·원문 위치가 있다', () => {
    for (const w of ['적정의견 (가상)', '한정의견 (가상)', '계속기업과 관련된 중요한 불확실성', '‘강조사항’ 문단', '‘감사의견의 근거’ 문단', 'p.42', 'p.41', 'p.35']) {
      expect(body, w).toContain(w);
    }
    const rows = tableRows(body).filter((r) => r.length === 4 && r[0].endsWith('(가상)') && /^p\.\d+/.test(r[3].split(', ').pop()!.replace(' (가상)', '')));
    expect(rows.length).toBeGreaterThanOrEqual(3);
  });

  it('계속기업 불확실성 문단과 감사의견 종류를 섞지 않게 한다', () => {
    expect(body).toContain('의견 종류와 불확실성 문단은 따로 적는다');
    expect(body).toContain('감사의견 종류가 바뀐 것처럼 쓰지 않는다');
    expect(body).toContain('전년 자료 없음');
    expect(fm.limits.join(' ')).toContain('의견 종류를 추정하거나 바꿔 적을 수 있으니 원문과 한 글자씩 대조하세요');
  });

  it('프롬프트가 원문 인용과 사실·해석 분리, 질문 5개를 요구한다', () => {
    expect(body).toContain('사실(원문 문장)과 해석(가능한 읽기)을 나눠 쓴다');
    expect(body).toContain('"위험하다·심각하다" 같은 평가나 점수는 쓰지 않는다');
    expect(body).toContain('내가 원문에서 다시 확인할 것');
    expect(body).toContain('회사·감사인에게 물어볼 질문 5개');
    expect(body).toContain('감사보고서에 없음');
  });
});
