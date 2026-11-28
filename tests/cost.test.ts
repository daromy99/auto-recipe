import { describe, expect, it } from 'vitest';
import {
  CHARS_PER_A4_PAGE,
  compareAll,
  effectivePrice,
  estimateTokens,
  monthlyCost,
  pagesToChars,
  priceChangeNote,
  type PricingEntry,
} from '../src/lib/cost';
import pricing from '../src/data/ai-pricing.json';

const entries = pricing as unknown as PricingEntry[];
const sonnet = entries.find((e) => e.id === 'claude-sonnet-5-5')!;
const flash = entries.find((e) => e.id === 'gemini-3.8-flash')!;
const usage = { inputChars: 1000, outputChars: 500, requestsPerDay: 100, daysPerMonth: 30, tokensPerChar: 1 };

describe('estimateTokens', () => {
  it('글자 수 × 글자당 토큰', () => {
    expect(estimateTokens(1000, 1)).toBe(1000);
    expect(estimateTokens(1000, 1.5)).toBe(1500);
    expect(estimateTokens(-5, 1)).toBe(0);
  });
});

describe('monthlyCost', () => {
  it('Sonnet 2/10: 입력 3M 토큰 + 출력 1.5M 토큰 = $21', () => {
    const r = monthlyCost(usage, effectivePrice(sonnet, '2026-11-29'), 1400);
    expect(r.inputTokens).toBe(3_000_000);
    expect(r.outputTokens).toBe(1_500_000);
    expect(r.usd).toBeCloseTo(21, 10);
    expect(r.krw).toBeCloseTo(29_400, 6);
  });

  it('요청이 0이면 비용도 0', () => {
    expect(monthlyCost({ ...usage, requestsPerDay: 0 }, { inputPerMTokUsd: 2, outputPerMTokUsd: 10 }, 1400).usd).toBe(0);
  });
});

describe('A4 환산', () => {
  it('페이지 → 글자', () => {
    expect(pagesToChars(1)).toBe(CHARS_PER_A4_PAGE);
    expect(pagesToChars(2.5)).toBe(4500);
  });
});

describe('effectivePrice (priceChanges)', () => {
  it('2027-01-01 전에는 기존 가격', () => {
    expect(effectivePrice(flash, '2026-12-31')).toEqual({ inputPerMTokUsd: 0.75, outputPerMTokUsd: 3.75 });
  });
  it('2027-01-01 당일부터 변경 가격', () => {
    expect(effectivePrice(flash, '2027-01-01')).toEqual({ inputPerMTokUsd: 1.5, outputPerMTokUsd: 7.5 });
    expect(effectivePrice(flash, '2027-06-01')).toEqual({ inputPerMTokUsd: 1.5, outputPerMTokUsd: 7.5 });
  });
  it('변경이 없는 모델은 그대로', () => {
    expect(effectivePrice(sonnet, '2030-01-01')).toEqual({ inputPerMTokUsd: 2, outputPerMTokUsd: 10 });
  });
  it('안내 문구', () => {
    expect(priceChangeNote(flash, '2026-11-29')).toContain('2027-01-01부터 가격 인상 예정');
    expect(priceChangeNote(flash, '2027-02-01')).toContain('적용 중');
    expect(priceChangeNote(sonnet, '2026-11-29')).toBeNull();
  });
});

describe('compareAll', () => {
  const rows = compareAll(entries, usage, '2026-11-29', 1400);
  it('월 USD 오름차순이고 최저가 동률 모델은 모두 cheapest', () => {
    for (let i = 1; i < rows.length; i++) expect(rows[i].usd).toBeGreaterThanOrEqual(rows[i - 1].usd);
    // Haiku 5.5 와 GPT-6 Luna 는 단가가 같아 둘 다 최저가
    const cheapest = rows.filter((r) => r.cheapest).map((r) => r.entry.id).sort();
    expect(cheapest).toEqual(['claude-haiku-5-5', 'gpt-6-luna']);
    expect(rows.filter((r) => !r.cheapest).every((r) => r.usd > rows[0].usd)).toBe(true);
  });
  it('모든 모델이 같은 금액이면 최저가 표시 없음', () => {
    const zero = compareAll(entries, { ...usage, requestsPerDay: 0 }, '2026-11-29', 1400);
    expect(zero.some((r) => r.cheapest)).toBe(false);
  });
  it('최저가는 입력 0.1 / 출력 0.5 모델(Haiku 5.5, GPT-6 Luna)이고 값은 $1.05', () => {
    // 3M × 0.1/M + 1.5M × 0.5/M = 0.3 + 0.75
    expect(rows[0].usd).toBeCloseTo(1.05, 10);
    expect(['claude-haiku-5-5', 'gpt-6-luna']).toContain(rows[0].entry.id);
  });
  it('가장 비싼 모델의 ratio 는 1', () => {
    expect(rows[rows.length - 1].ratio).toBe(1);
    expect(rows[0].ratio).toBeLessThan(1);
  });
  it('날짜에 따라 Gemini 3.8 Flash 비용이 달라진다', () => {
    const before = compareAll(entries, usage, '2026-12-31', 1400).find((r) => r.entry.id === 'gemini-3.8-flash')!;
    const after = compareAll(entries, usage, '2027-01-01', 1400).find((r) => r.entry.id === 'gemini-3.8-flash')!;
    expect(after.usd).toBeCloseTo(before.usd * 2, 10);
  });
});

describe('ai-pricing.json', () => {
  it('모든 항목에 출처와 확인일이 있다', () => {
    for (const e of entries) {
      expect(e.sourceUrl).toMatch(/^https:\/\//);
      expect(e.verifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
