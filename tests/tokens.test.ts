import { describe, expect, it } from 'vitest';
import { KOREAN_TOKENS_PER_CHAR, effectivePrice, type PricingEntry } from '../src/lib/cost';
import {
  DEFAULT_COEFFICIENTS,
  ENGLISH_TOKENS_PER_CHAR,
  SYMBOL_TOKENS_PER_CHAR,
  classifyChars,
  compareTokenCosts,
  estimateTextTokens,
} from '../src/lib/tokens';
import pricing from '../src/data/ai-pricing.json';

const entries = pricing as unknown as PricingEntry[];

describe('classifyChars', () => {
  it('빈 문자열은 모두 0', () => {
    expect(classifyChars('')).toEqual({ korean: 0, english: 0, whitespace: 0, symbol: 0, total: 0, lines: 0 });
  });

  it('한글·영문·숫자·공백·기호를 나눠 센다', () => {
    const c = classifyChars('안녕 Hello 123!');
    expect(c.korean).toBe(2);
    expect(c.english).toBe(8); // Hello + 123
    expect(c.whitespace).toBe(2);
    expect(c.symbol).toBe(1);
    expect(c.total).toBe(13);
    expect(c.lines).toBe(1);
  });

  it('코드 문자열: 괄호·세미콜론은 기호, 줄 수 계산', () => {
    const c = classifyChars('const a = (1);\nreturn a;\n');
    expect(c.symbol).toBe(5); // = ( ) ; ;
    expect(c.lines).toBe(2);
  });

  it('한글 자모·음절을 모두 한글로 본다', () => {
    expect(classifyChars('가ㅎㅏ').korean).toBe(3);
  });

  it('CRLF 줄바꿈도 한 줄로 센다', () => {
    expect(classifyChars('a\r\nb\r\nc').lines).toBe(3);
  });
});

describe('estimateTextTokens', () => {
  it('기본 계수: 한글은 cost.ts 값, 영문 0.25, 기호 0.5, 공백 0', () => {
    expect(DEFAULT_COEFFICIENTS.korean).toBe(KOREAN_TOKENS_PER_CHAR);
    expect(DEFAULT_COEFFICIENTS.english).toBe(ENGLISH_TOKENS_PER_CHAR);
    expect(DEFAULT_COEFFICIENTS.symbol).toBe(SYMBOL_TOKENS_PER_CHAR);
    expect(DEFAULT_COEFFICIENTS.whitespace).toBe(0);
    const counts = classifyChars('안녕 Hello 123!'); // 한2 영8 공2 기1
    expect(estimateTextTokens(counts)).toBeCloseTo(2 * KOREAN_TOKENS_PER_CHAR + 8 * 0.25 + 0 + 1 * 0.5, 10);
  });

  it('사용자 계수를 반영하고 음수·NaN은 0으로 본다', () => {
    const counts = classifyChars('가나 ab');
    expect(estimateTextTokens(counts, { korean: 2, english: 1, whitespace: 1, symbol: 0 })).toBe(2 * 2 + 2 * 1 + 1);
    expect(estimateTextTokens(counts, { korean: -1, english: Number.NaN, whitespace: 0, symbol: 0 })).toBe(0);
  });
});

describe('compareTokenCosts', () => {
  const usage = { inputTokens: 1_000_000, outputTokens: 0, requestsPerDay: 10, daysPerMonth: 30 };

  it('effectivePrice 로 요청 1회·월 비용을 계산한다', () => {
    const today = '2026-11-29';
    const rows = compareTokenCosts(entries, usage, today, 1400);
    expect(rows).toHaveLength(entries.length);
    for (const r of rows) {
      const p = effectivePrice(r.entry, today);
      expect(r.price).toEqual(p);
      expect(r.requestUsd).toBeCloseTo(p.inputPerMTokUsd, 10);
      expect(r.monthlyUsd).toBeCloseTo(p.inputPerMTokUsd * 300, 8);
      expect(r.monthlyKrw).toBeCloseTo(r.monthlyUsd * 1400, 6);
    }
  });

  it('월 비용 오름차순으로 정렬한다', () => {
    const rows = compareTokenCosts(entries, usage, '2026-11-29', 1400);
    for (let i = 1; i < rows.length; i++) expect(rows[i].monthlyUsd).toBeGreaterThanOrEqual(rows[i - 1].monthlyUsd);
  });

  it('출력 토큰은 출력 단가로 더해진다', () => {
    const e: PricingEntry = { id: 'x', provider: 'openai', model: 'x', label: 'x', inputPerMTokUsd: 2, outputPerMTokUsd: 10, sourceUrl: 'https://example.com', verifiedAt: '2026-11-29' };
    const [r] = compareTokenCosts([e], { inputTokens: 1_000_000, outputTokens: 500_000, requestsPerDay: 1, daysPerMonth: 1 }, '2026-11-29', 1000);
    expect(r.requestUsd).toBeCloseTo(7, 10);
  });

  it('가격 변경 예정일 이후에는 변경된 가격을 쓴다', () => {
    const e: PricingEntry = {
      id: 'y', provider: 'google', model: 'y', label: 'y', inputPerMTokUsd: 1, outputPerMTokUsd: 2, sourceUrl: 'https://example.com', verifiedAt: '2026-11-29',
      priceChanges: [{ effectiveFrom: '2027-01-01', inputPerMTokUsd: 3, outputPerMTokUsd: 4 }],
    };
    const u = { inputTokens: 1_000_000, outputTokens: 0, requestsPerDay: 1, daysPerMonth: 1 };
    expect(compareTokenCosts([e], u, '2026-12-31', 1400)[0].requestUsd).toBeCloseTo(1, 10);
    expect(compareTokenCosts([e], u, '2027-01-01', 1400)[0].requestUsd).toBeCloseTo(3, 10);
  });
});
