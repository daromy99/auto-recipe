// 텍스트 토큰 추정 (순수 함수). 글자 종류별 계수로 어림하는 **추정치**이며 실제 토크나이저와 다르다.
import { KOREAN_TOKENS_PER_CHAR, effectivePrice, type Price, type PricingEntry } from './cost';

/** 영문·숫자 글자당 토큰 수 기본값. 추정치(대략 4글자 = 1토큰 경험칙). 모델마다 토크나이저가 달라 실제 값은 다르다. */
export const ENGLISH_TOKENS_PER_CHAR = 0.25;
/** 기호·코드 기타 글자당 토큰 수 기본값. 추정치. 모델마다 토크나이저가 달라 실제 값은 다르다. */
export const SYMBOL_TOKENS_PER_CHAR = 0.5;
/** 공백 글자당 토큰 수 기본값. 추정치(대부분 단어에 붙어 따로 세지 않는다고 보고 0). */
export const WHITESPACE_TOKENS_PER_CHAR = 0;

export interface TokenCoefficients {
  korean: number;
  english: number;
  whitespace: number;
  symbol: number;
}

export const DEFAULT_COEFFICIENTS: TokenCoefficients = {
  korean: KOREAN_TOKENS_PER_CHAR,
  english: ENGLISH_TOKENS_PER_CHAR,
  whitespace: WHITESPACE_TOKENS_PER_CHAR,
  symbol: SYMBOL_TOKENS_PER_CHAR,
};

export interface CharCounts {
  korean: number;
  english: number;
  whitespace: number;
  symbol: number;
  /** 전체 글자 수(유니코드 코드포인트 기준) */
  total: number;
  lines: number;
}

function isHangul(cp: number): boolean {
  return (
    (cp >= 0xac00 && cp <= 0xd7a3) || // 음절
    (cp >= 0x1100 && cp <= 0x11ff) || // 자모
    (cp >= 0x3130 && cp <= 0x318f) || // 호환 자모
    (cp >= 0xa960 && cp <= 0xa97f) || // 자모 확장 A
    (cp >= 0xd7b0 && cp <= 0xd7ff) // 자모 확장 B
  );
}

function isAsciiAlnum(cp: number): boolean {
  return (cp >= 0x30 && cp <= 0x39) || (cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a);
}

/** 글자를 한글 / 영문·숫자 / 공백 / 기호·기타 로 나눠 센다. 줄 수는 빈 문자열이면 0, 끝의 줄바꿈 하나는 새 줄로 세지 않는다. */
export function classifyChars(text: string): CharCounts {
  const c: CharCounts = { korean: 0, english: 0, whitespace: 0, symbol: 0, total: 0, lines: 0 };
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    c.total++;
    if (isHangul(cp)) c.korean++;
    else if (isAsciiAlnum(cp)) c.english++;
    else if (/\s/.test(ch)) c.whitespace++;
    else c.symbol++;
  }
  if (text.length > 0) {
    const parts = text.split(/\r\n|\r|\n/);
    c.lines = parts.length > 1 && parts[parts.length - 1] === '' ? parts.length - 1 : parts.length;
  }
  return c;
}

function nonNeg(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** 글자 종류별 계수로 어림한 토큰 수(소수). 추정치. */
export function estimateTextTokens(counts: CharCounts, coef: TokenCoefficients = DEFAULT_COEFFICIENTS): number {
  return (
    counts.korean * nonNeg(coef.korean) +
    counts.english * nonNeg(coef.english) +
    counts.whitespace * nonNeg(coef.whitespace) +
    counts.symbol * nonNeg(coef.symbol)
  );
}

export interface RequestUsage {
  /** 요청 1회 입력 토큰 */
  inputTokens: number;
  /** 요청 1회 예상 출력 토큰(기본 0) */
  outputTokens: number;
  requestsPerDay: number;
  daysPerMonth: number;
}

export interface TokenCostRow {
  entry: PricingEntry;
  price: Price;
  /** 요청 1회 비용 */
  requestUsd: number;
  requestKrw: number;
  monthlyUsd: number;
  monthlyKrw: number;
  cheapest: boolean;
}

/** 요청 1회 비용과 월 비용을 모델별로 계산해 월 USD 오름차순으로 돌려준다. 가격은 todayYmd 시점 기준(effectivePrice). */
export function compareTokenCosts(entries: PricingEntry[], usage: RequestUsage, todayYmd: string, krwPerUsd: number): TokenCostRow[] {
  const calls = nonNeg(usage.requestsPerDay) * nonNeg(usage.daysPerMonth);
  const krw = nonNeg(krwPerUsd);
  const rows: TokenCostRow[] = entries.map((entry) => {
    const price = effectivePrice(entry, todayYmd);
    const requestUsd =
      (nonNeg(usage.inputTokens) / 1_000_000) * price.inputPerMTokUsd + (nonNeg(usage.outputTokens) / 1_000_000) * price.outputPerMTokUsd;
    const monthlyUsd = requestUsd * calls;
    return { entry, price, requestUsd, requestKrw: requestUsd * krw, monthlyUsd, monthlyKrw: monthlyUsd * krw, cheapest: false };
  });
  rows.sort((a, b) => a.monthlyUsd - b.monthlyUsd);
  const min = rows.length > 0 ? rows[0].monthlyUsd : 0;
  const max = rows.reduce((m, r) => Math.max(m, r.monthlyUsd), 0);
  rows.forEach((r) => {
    r.cheapest = rows.length > 1 && max > min && Math.abs(r.monthlyUsd - min) < 1e-9;
  });
  return rows;
}
