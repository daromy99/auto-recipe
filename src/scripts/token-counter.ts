// 토큰 계산기 클라이언트 스크립트. 입력한 텍스트는 브라우저 밖으로 전송하지 않는다(네트워크 호출 없음).
import pricing from '../data/ai-pricing.json';
import { formatInt, formatKrw, formatUsd, priceChangeNote, type PricingEntry } from '../lib/cost';
import { classifyChars, compareTokenCosts, estimateTextTokens } from '../lib/tokens';
import { todayKST } from '../lib/date';

const entries = pricing as unknown as PricingEntry[];
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

const text = $<HTMLTextAreaElement>('text-in');
const outTokens = $<HTMLInputElement>('out-tokens');
const reqPerDay = $<HTMLInputElement>('req-per-day');
const days = $<HTMLInputElement>('days');
const krw = $<HTMLInputElement>('krw');
const coefKo = $<HTMLInputElement>('coef-ko');
const coefEn = $<HTMLInputElement>('coef-en');
const coefWs = $<HTMLInputElement>('coef-ws');
const coefSym = $<HTMLInputElement>('coef-sym');
const tbody = $<HTMLElement>('token-cost-body');

function num(el: HTMLInputElement | null): number {
  const v = el ? Number(el.value) : 0;
  return Number.isFinite(v) && v >= 0 ? v : 0;
}

function setText(id: string, value: string): void {
  const el = $(id);
  if (el) el.textContent = value;
}

function recalc(): void {
  const counts = classifyChars(text?.value ?? '');
  const inputTokens = estimateTextTokens(counts, {
    korean: num(coefKo),
    english: num(coefEn),
    whitespace: num(coefWs),
    symbol: num(coefSym),
  });
  setText('count-total', formatInt(counts.total));
  setText('count-lines', formatInt(counts.lines));
  setText('count-ko', formatInt(counts.korean));
  setText('count-en', formatInt(counts.english));
  setText('count-ws', formatInt(counts.whitespace));
  setText('count-sym', formatInt(counts.symbol));
  setText('token-est', formatInt(inputTokens));

  if (!tbody) return;
  const today = todayKST();
  const rows = compareTokenCosts(
    entries,
    { inputTokens, outputTokens: num(outTokens), requestsPerDay: num(reqPerDay), daysPerMonth: num(days) },
    today,
    num(krw),
  );
  rows.forEach((r) => {
    const tr = tbody.querySelector<HTMLTableRowElement>(`tr[data-id="${r.entry.id}"]`);
    if (!tr) return;
    const set = (role: string, value: string) => {
      const el = tr.querySelector<HTMLElement>(`[data-role="${role}"]`);
      if (el) el.textContent = value;
    };
    set('req-usd', formatUsd(r.requestUsd));
    set('req-krw', formatKrw(r.requestKrw));
    set('mon-usd', formatUsd(r.monthlyUsd));
    set('mon-krw', formatKrw(r.monthlyKrw));
    set('in-price', String(r.price.inputPerMTokUsd));
    set('out-price', String(r.price.outputPerMTokUsd));
    const note = priceChangeNote(r.entry, today);
    const noteEl = tr.querySelector<HTMLElement>('[data-role="change-note"]');
    if (noteEl) {
      noteEl.textContent = note ?? '';
      noteEl.hidden = !note;
    }
    const badge = tr.querySelector<HTMLElement>('[data-role="badge"]');
    if (badge) badge.hidden = !r.cheapest;
    tr.dataset.cheapest = r.cheapest ? 'true' : 'false';
    tbody.appendChild(tr); // 정렬 순서대로 재배치
  });
}

[text, outTokens, reqPerDay, days, krw, coefKo, coefEn, coefWs, coefSym].forEach((el) => el?.addEventListener('input', recalc));
$('text-clear')?.addEventListener('click', () => {
  if (text) {
    text.value = '';
    text.focus();
  }
  recalc();
});
recalc();
