// 비용 계산기 클라이언트 스크립트. 입력값은 브라우저 밖으로 전송하지 않는다(네트워크 호출 없음).
import pricing from '../data/ai-pricing.json';
import {
  CHARS_PER_A4_PAGE,
  compareAll,
  formatInt,
  formatKrw,
  formatUsd,
  pagesToChars,
  priceChangeNote,
  type PricingEntry,
} from '../lib/cost';
import { todayKST } from '../lib/date';

const entries = pricing as unknown as PricingEntry[];
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

const inAmount = $<HTMLInputElement>('in-amount');
const outAmount = $<HTMLInputElement>('out-amount');
const reqPerDay = $<HTMLInputElement>('req-per-day');
const days = $<HTMLInputElement>('days');
const krw = $<HTMLInputElement>('krw');
const tpc = $<HTMLInputElement>('tpc');
const tbody = $<HTMLElement>('cost-body');
const summary = $<HTMLElement>('token-summary');
const modeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-mode]'));

let mode: 'chars' | 'pages' = 'chars';

function num(el: HTMLInputElement | null, fallback = 0): number {
  const v = el ? Number(el.value) : fallback;
  return Number.isFinite(v) && v >= 0 ? v : 0;
}

function recalc(): void {
  if (!tbody || !inAmount || !outAmount) return;
  const toChars = (v: number) => (mode === 'pages' ? pagesToChars(v) : v);
  const usage = {
    inputChars: toChars(num(inAmount)),
    outputChars: toChars(num(outAmount)),
    requestsPerDay: num(reqPerDay),
    daysPerMonth: num(days),
    tokensPerChar: num(tpc),
  };
  const today = todayKST();
  const rows = compareAll(entries, usage, today, num(krw));

  rows.forEach((r) => {
    const tr = tbody.querySelector<HTMLTableRowElement>(`tr[data-id="${r.entry.id}"]`);
    if (!tr) return;
    const set = (role: string, text: string) => {
      const el = tr.querySelector<HTMLElement>(`[data-role="${role}"]`);
      if (el) el.textContent = text;
    };
    set('usd', formatUsd(r.usd));
    set('krw', formatKrw(r.krw));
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
    const bar = tr.querySelector<HTMLElement>('[data-role="bar"]');
    if (bar) bar.style.width = `${(r.ratio * 100).toFixed(1)}%`;
    tbody.appendChild(tr); // 정렬 순서대로 재배치
  });

  if (summary && rows[0]) {
    summary.textContent = `월 입력 약 ${formatInt(rows[0].inputTokens)} 토큰 · 출력 약 ${formatInt(rows[0].outputTokens)} 토큰 (추정)`;
  }
}

function setMode(next: 'chars' | 'pages'): void {
  if (next === mode || !inAmount || !outAmount) return;
  const convert = (el: HTMLInputElement) => {
    const v = num(el);
    el.value = String(next === 'pages' ? Math.round((v / CHARS_PER_A4_PAGE) * 100) / 100 : pagesToChars(v));
  };
  convert(inAmount);
  convert(outAmount);
  mode = next;
  modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  document.querySelectorAll<HTMLElement>('[data-unit]').forEach((el) => {
    el.textContent = mode === 'pages' ? '페이지' : '글자';
  });
  recalc();
}

modeButtons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode === 'pages' ? 'pages' : 'chars')));
[inAmount, outAmount, reqPerDay, days, krw, tpc].forEach((el) => el?.addEventListener('input', recalc));
recalc();
