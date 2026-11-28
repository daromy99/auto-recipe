// AI API 비용 계산 (순수 함수). 가격 데이터는 src/data/ai-pricing.json 에서 온다.

export type Provider = 'anthropic' | 'google' | 'openai';

export interface PriceChange {
  /** YYYY-MM-DD (KST 기준으로 비교) */
  effectiveFrom: string;
  inputPerMTokUsd: number;
  outputPerMTokUsd: number;
}

export interface PricingEntry {
  id: string;
  provider: Provider;
  model: string;
  label: string;
  inputPerMTokUsd: number;
  outputPerMTokUsd: number;
  notes?: string;
  sourceUrl: string;
  verifiedAt: string;
  priceChanges?: PriceChange[];
}

export interface Price {
  inputPerMTokUsd: number;
  outputPerMTokUsd: number;
}

/**
 * 한글 1글자당 토큰 수 기본값. **추정치**다. 모델·토크나이저마다 다르고,
 * 영문·코드는 이보다 훨씬 적게 나온다. 화면의 "글자당 토큰 수(고급)"에서 사용자가 바꿀 수 있다.
 */
export const KOREAN_TOKENS_PER_CHAR = 1.0;

/** A4 한 페이지(공백 포함 한글 기준)의 글자 수 **추정치**. */
export const CHARS_PER_A4_PAGE = 1800;

export const DEFAULT_KRW_PER_USD = 1400;

export function pagesToChars(pages: number): number {
  return Math.round(pages * CHARS_PER_A4_PAGE);
}

export function charsToPages(chars: number): number {
  return chars / CHARS_PER_A4_PAGE;
}

export function estimateTokens(chars: number, tokensPerChar: number = KOREAN_TOKENS_PER_CHAR): number {
  return Math.max(0, chars) * Math.max(0, tokensPerChar);
}

function sortedChanges(entry: PricingEntry): PriceChange[] {
  return [...(entry.priceChanges ?? [])].sort((a, b) => (a.effectiveFrom < b.effectiveFrom ? -1 : a.effectiveFrom > b.effectiveFrom ? 1 : 0));
}

/** today(YYYY-MM-DD) 시점에 적용되는 가격. effectiveFrom ≤ today 인 가장 늦은 변경을 쓴다. */
export function effectivePrice(entry: PricingEntry, todayYmd: string): Price {
  let price: Price = { inputPerMTokUsd: entry.inputPerMTokUsd, outputPerMTokUsd: entry.outputPerMTokUsd };
  for (const c of sortedChanges(entry)) {
    if (c.effectiveFrom <= todayYmd) price = { inputPerMTokUsd: c.inputPerMTokUsd, outputPerMTokUsd: c.outputPerMTokUsd };
  }
  return price;
}

/** 모델 아래에 보여 줄 가격 변경 안내. 없으면 null. */
export function priceChangeNote(entry: PricingEntry, todayYmd: string): string | null {
  const changes = sortedChanges(entry);
  const fmt = (p: Price) => `입력 $${p.inputPerMTokUsd} / 출력 $${p.outputPerMTokUsd}`;
  const next = changes.find((c) => c.effectiveFrom > todayYmd);
  if (next) {
    const cur = effectivePrice(entry, todayYmd);
    const up = next.inputPerMTokUsd + next.outputPerMTokUsd > cur.inputPerMTokUsd + cur.outputPerMTokUsd;
    return `${next.effectiveFrom}부터 ${up ? '가격 인상' : '가격 변경'} 예정 (${fmt(next)})`;
  }
  const applied = [...changes].reverse().find((c) => c.effectiveFrom <= todayYmd);
  if (applied) return `${applied.effectiveFrom}부터 변경된 가격 적용 중 (${fmt(applied)})`;
  return null;
}

export interface UsageInput {
  /** 요청 1회당 입력 글자 수 */
  inputChars: number;
  /** 요청 1회당 출력 글자 수 */
  outputChars: number;
  requestsPerDay: number;
  daysPerMonth: number;
  tokensPerChar: number;
}

export interface MonthlyCost {
  inputTokens: number;
  outputTokens: number;
  usd: number;
  krw: number;
}

/** 월 비용. 토큰은 한 달 총합(요청당 × 하루 요청 × 월 일수). */
export function monthlyCost(input: UsageInput, price: Price, krwPerUsd: number): MonthlyCost {
  const calls = Math.max(0, input.requestsPerDay) * Math.max(0, input.daysPerMonth);
  const inputTokens = estimateTokens(input.inputChars, input.tokensPerChar) * calls;
  const outputTokens = estimateTokens(input.outputChars, input.tokensPerChar) * calls;
  const usd = (inputTokens / 1_000_000) * price.inputPerMTokUsd + (outputTokens / 1_000_000) * price.outputPerMTokUsd;
  return { inputTokens, outputTokens, usd, krw: usd * Math.max(0, krwPerUsd) };
}

export interface ComparisonRow extends MonthlyCost {
  entry: PricingEntry;
  price: Price;
  cheapest: boolean;
  /** 가장 비싼 모델 대비 비율 0..1 (막대 길이용) */
  ratio: number;
}

/** 모든 모델을 월 USD 오름차순으로 비교한다. 최저 금액과 같은 모델(동률 포함)에 cheapest 표시. */
export function compareAll(entries: PricingEntry[], input: UsageInput, todayYmd: string, krwPerUsd: number): ComparisonRow[] {
  const rows: ComparisonRow[] = entries.map((entry) => {
    const price = effectivePrice(entry, todayYmd);
    return { entry, price, ...monthlyCost(input, price, krwPerUsd), cheapest: false, ratio: 0 };
  });
  rows.sort((a, b) => a.usd - b.usd);
  const max = rows.reduce((m, r) => Math.max(m, r.usd), 0);
  const min = rows.length > 0 ? rows[0].usd : 0;
  rows.forEach((r) => {
    r.ratio = max > 0 ? r.usd / max : 0;
    r.cheapest = rows.length > 1 && max > min && Math.abs(r.usd - min) < 1e-9;
  });
  return rows;
}

function withCommas(n: number, digits: number): string {
  return n.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatUsd(n: number): string {
  return `$${withCommas(n, n < 1 ? 4 : 2)}`;
}

export function formatKrw(n: number): string {
  return `${withCommas(Math.round(n), 0)}원`;
}

export function formatInt(n: number): string {
  return withCommas(Math.round(n), 0);
}
