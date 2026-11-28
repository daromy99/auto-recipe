// KST ↔ UTC cron 변환 (순수 함수). GitHub Actions 의 schedule 은 UTC 기준이다.
// KST = UTC+9 (서머타임 없음) 이므로 시각은 항상 9시간 차이가 난다.

const KST_HOURS = 9;
const DAY_NAMES = ['일', '월', '화', '수', '목', '금', '토'] as const;

export type CronSpec =
  | { kind: 'daily'; hour: number; minute: number }
  | { kind: 'weekly'; days: number[]; hour: number; minute: number }
  | { kind: 'monthly'; day: number; hour: number; minute: number }
  | { kind: 'everyNHours'; n: number; minuteOffset: number };

export interface CronResult {
  cron: string;
  warnings: string[];
  utcDescription: string;
}

export class CronInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CronInputError';
  }
}

const MINUTE_ZERO_WARNING = '정각(분 0)은 GitHub 혼잡으로 지연될 수 있어요. 분을 7·23처럼 살짝 비켜 두세요.';

function assertInt(value: number, min: number, max: number, label: string): void {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new CronInputError(`${label}은(는) ${min}~${max} 사이의 정수여야 해요.`);
  }
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** 정렬된 숫자 배열 → "1-5" / "1,3" / "0,2-4" 처럼 3개 이상 연속이면 범위로 합친다. */
export function collapseRuns(sorted: number[]): string {
  const parts: string[] = [];
  let i = 0;
  while (i < sorted.length) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    if (j - i >= 2) parts.push(`${sorted[i]}-${sorted[j]}`);
    else for (let k = i; k <= j; k++) parts.push(String(sorted[k]));
    i = j + 1;
  }
  return parts.join(',');
}

/** 오전 6시 / 오후 3시 30분 */
export function formatKstTime(hour: number, minute: number): string {
  const ampm = hour < 12 ? '오전' : '오후';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${ampm} ${h12}시${minute ? ` ${minute}분` : ''}`;
}

function daysText(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  const key = sorted.join(',');
  if (key === '1,2,3,4,5') return '평일(월~금)';
  if (key === '0,6') return '주말(토·일)';
  const names = sorted.map((d) => DAY_NAMES[d]);
  if (sorted.length >= 3 && sorted[sorted.length - 1] - sorted[0] === sorted.length - 1) {
    return `${names[0]}~${names[names.length - 1]}요일`;
  }
  return `${names.join('·')}요일`;
}

/** YAML 주석·화면 설명용 한국어 문구. */
export function describeSpec(spec: CronSpec): string {
  switch (spec.kind) {
    case 'daily':
      return `매일 KST ${pad2(spec.hour)}:${pad2(spec.minute)}`;
    case 'weekly':
      return `매주 ${daysText(spec.days)} KST ${pad2(spec.hour)}:${pad2(spec.minute)}`;
    case 'monthly':
      return `매월 ${spec.day}일 KST ${pad2(spec.hour)}:${pad2(spec.minute)}`;
    case 'everyNHours':
      return `${spec.n}시간마다 (KST 0시 기준, ${spec.minuteOffset}분)`;
  }
}

export function kstToUtcCron(spec: CronSpec): CronResult {
  const warnings: string[] = [];

  if (spec.kind === 'everyNHours') {
    assertInt(spec.n, 1, 12, '간격(시간)');
    if (24 % spec.n !== 0) throw new CronInputError('간격은 24의 약수(1·2·3·4·6·8·12시간)만 쓸 수 있어요. 그래야 매일 같은 시각에 실행돼요.');
    assertInt(spec.minuteOffset, 0, 59, '분');
    if (spec.minuteOffset === 0) warnings.push(MINUTE_ZERO_WARNING);
    const utcHours: number[] = [];
    for (let h = 0; h < 24; h += spec.n) utcHours.push((((h - KST_HOURS) % 24) + 24) % 24);
    utcHours.sort((a, b) => a - b);
    const hourField = spec.n === 1 ? '*' : utcHours.join(',');
    return {
      cron: `${spec.minuteOffset} ${hourField} * * *`,
      warnings,
      utcDescription: spec.n === 1 ? `UTC 매시간 ${spec.minuteOffset}분` : `UTC ${utcHours.map(pad2).join('·')}시 ${spec.minuteOffset}분`,
    };
  }

  assertInt(spec.hour, 0, 23, '시');
  assertInt(spec.minute, 0, 59, '분');
  if (spec.minute === 0) warnings.push(MINUTE_ZERO_WARNING);

  const rawUtcHour = spec.hour - KST_HOURS;
  const rollover = rawUtcHour < 0;
  const utcHour = rollover ? rawUtcHour + 24 : rawUtcHour;
  const hm = `UTC ${pad2(utcHour)}:${pad2(spec.minute)}`;

  if (spec.kind === 'daily') {
    return { cron: `${spec.minute} ${utcHour} * * *`, warnings, utcDescription: `${hm} 매일` };
  }

  if (spec.kind === 'weekly') {
    if (!Array.isArray(spec.days) || spec.days.length === 0) throw new CronInputError('요일을 하나 이상 선택하세요.');
    spec.days.forEach((d) => assertInt(d, 0, 6, '요일'));
    const shifted = [...new Set(spec.days.map((d) => (rollover ? (d + 6) % 7 : d)))].sort((a, b) => a - b);
    const dowField = shifted.length === 7 ? '*' : collapseRuns(shifted);
    const note = rollover ? ' (UTC로는 하루 앞 요일)' : '';
    return {
      cron: `${spec.minute} ${utcHour} * * ${dowField}`,
      warnings,
      utcDescription: `${hm} ${shifted.length === 7 ? '매일' : `${daysText(shifted)}`}${note}`,
    };
  }

  // monthly
  assertInt(spec.day, 1, 31, '일');
  let domField: string;
  if (rollover && spec.day === 1) {
    domField = '28-31';
    warnings.push(
      'KST 09:00 이전의 매월 1일은 UTC로는 "전월 말일"이라 cron 하나로 정확히 쓸 수 없어요. 28~31일에 실행되도록 두고 스크립트 안에서 KST 날짜가 1일인지 확인하거나, 시각을 KST 09:00 이후로 바꾸세요.',
    );
  } else {
    const utcDay = rollover ? spec.day - 1 : spec.day;
    domField = String(utcDay);
    if (utcDay > 28) warnings.push(`${spec.day}일이 없는 달에는 실행되지 않아요.`);
  }
  return {
    cron: `${spec.minute} ${utcHour} ${domField} * *`,
    warnings,
    utcDescription: `${hm} 매월 ${domField}일`,
  };
}

// ---------------------------------------------------------------------------
// 필드 파서 (explainUtcCron / nextRunsKst 공용)
// ---------------------------------------------------------------------------

interface ParsedField {
  values: number[];
  wildcard: boolean;
}

function parseField(raw: string, min: number, max: number, allowStep: boolean, label: string): ParsedField | { error: string } {
  if (raw === '*') {
    return { values: range(min, max, 1), wildcard: true };
  }
  const out = new Set<number>();
  for (const part of raw.split(',')) {
    const m = /^(\*|\d+|\d+-\d+)(?:\/(\d+))?$/.exec(part);
    if (!m) return { error: `${label} 필드의 "${raw}" 표현은 지원하지 않아요.` };
    const [, base, stepRaw] = m;
    if (stepRaw !== undefined && !allowStep) return { error: `${label} 필드의 간격(/) 표현은 지원하지 않아요.` };
    const step = stepRaw === undefined ? 1 : Number(stepRaw);
    if (step < 1) return { error: `${label} 필드의 간격은 1 이상이어야 해요.` };
    let lo: number;
    let hi: number;
    if (base === '*') {
      lo = min;
      hi = max;
    } else if (base.includes('-')) {
      [lo, hi] = base.split('-').map(Number);
    } else {
      lo = Number(base);
      hi = stepRaw === undefined ? lo : max;
    }
    if (lo < min || hi > max || lo > hi) return { error: `${label} 필드 값은 ${min}~${max} 범위여야 해요 ("${part}").` };
    for (const v of range(lo, hi, step)) out.add(v);
  }
  return { values: [...out].sort((a, b) => a - b), wildcard: false };
}

function range(lo: number, hi: number, step: number): number[] {
  const r: number[] = [];
  for (let v = lo; v <= hi; v += step) r.push(v);
  return r;
}

interface ParsedCron {
  minute: ParsedField;
  hour: ParsedField;
  dom: ParsedField;
  month: ParsedField;
  dow: ParsedField;
}

function parseCron(expr: string): ParsedCron | { error: string } {
  const trimmed = expr.trim();
  if (trimmed.startsWith('@')) return { error: '@daily 같은 매크로 표현은 지원하지 않아요. 5개 필드로 써 주세요.' };
  const f = trimmed.split(/\s+/);
  if (f.length !== 5) return { error: `필드가 ${trimmed === '' ? 0 : f.length}개예요. "분 시 일 월 요일" 5개 필드가 필요해요.` };
  const minute = parseField(f[0], 0, 59, true, '분');
  if ('error' in minute) return minute;
  const hour = parseField(f[1], 0, 23, true, '시');
  if ('error' in hour) return hour;
  const dom = parseField(f[2], 1, 31, false, '일');
  if ('error' in dom) return dom;
  const month = parseField(f[3], 1, 12, false, '월');
  if ('error' in month) return month;
  const dow = parseField(f[4], 0, 6, false, '요일');
  if ('error' in dow) return dow;
  return { minute, hour, dom, month, dow };
}

// ---------------------------------------------------------------------------
// UTC cron → KST 설명
// ---------------------------------------------------------------------------

export type CronExplanation = { supported: true; description: string; notes: string[] } | { supported: false; reason: string };

function listJoin(items: string[]): string {
  return items.join(', ');
}

function evenStep(sortedHours: number[]): number | null {
  if (sortedHours.length < 2) return null;
  const step = 24 / sortedHours.length;
  if (!Number.isInteger(step)) return null;
  for (let i = 0; i < sortedHours.length; i++) {
    if (sortedHours[(i + 1) % sortedHours.length] !== (sortedHours[i] + step) % 24) return null;
  }
  return step;
}

function timePhrase(kstHours: number[], minutes: number[]): string {
  const hs = [...kstHours].sort((a, b) => a - b);
  if (hs.length === 24) {
    if (minutes.length === 60) return '매분';
    return `매시 ${minutes.join('·')}분`;
  }
  if (minutes.length === 60) return `${listJoin(hs.map((h) => formatKstTime(h, 0)))} 동안 매분`;
  if (minutes.length === 1) {
    const list = listJoin(hs.map((h) => formatKstTime(h, minutes[0])));
    const step = evenStep(hs);
    return step ? `${step}시간마다 (${list})` : list;
  }
  return `${listJoin(hs.map((h) => formatKstTime(h, 0).replace(/ 0분$/, '')))}의 ${minutes.join('·')}분`;
}

function domText(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  const runs = collapseRuns(sorted)
    .split(',')
    .map((p) => (p.includes('-') ? `${p.replace('-', '~')}일` : `${p}일`));
  return listJoin(runs);
}

export function explainUtcCron(expr: string): CronExplanation {
  const parsed = parseCron(expr);
  if ('error' in parsed) return { supported: false, reason: parsed.error };
  const { minute, hour, dom, month, dow } = parsed;
  const notes: string[] = [];

  const hasDay = !dom.wildcard || !dow.wildcard;
  const monthPrefix = month.wildcard ? '' : `${collapseRuns(month.values).replace(/-/g, '~').replace(/,/g, ', ')}월 `;

  const entries = hour.values.map((h) => ({ kstHour: (h + KST_HOURS) % 24, shift: h + KST_HOURS >= 24 ? 1 : 0, utcHour: h }));

  // 요일·날짜 조건이 없으면 하루가 넘어가도 의미가 같으므로 하나로 합친다.
  const groups: Array<{ shift: number; hours: number[] }> = [];
  if (!hasDay) {
    groups.push({ shift: 0, hours: entries.map((e) => e.kstHour) });
  } else {
    for (const shift of [0, 1]) {
      const hrs = entries.filter((e) => e.shift === shift).map((e) => e.kstHour);
      if (hrs.length) groups.push({ shift, hours: hrs });
    }
  }

  const phrases = groups.map((g) => {
    let day: string;
    if (!hasDay) {
      day = '매일';
    } else {
      const parts: string[] = [];
      if (!dow.wildcard) {
        const days = [...new Set(dow.values.map((d) => (d + g.shift) % 7))].sort((a, b) => a - b);
        parts.push(`매주 ${daysText(days)}`);
      }
      if (!dom.wildcard) {
        const days = dom.values.map((d) => d + g.shift);
        if (days.some((d) => d > 31 || (g.shift && d > 28))) {
          notes.push('UTC 월말(28일 이후)은 달마다 KST 날짜가 달라져서, 해당 달의 실제 날짜를 직접 확인하세요.');
        }
        parts.push(`매월 ${domText(days.map((d) => (d > 31 ? 1 : d)))}`);
      }
      day = parts.join(' 또는 ');
    }
    return `${monthPrefix}${day} ${timePhrase(g.hours, minute.values)}`.trim();
  });

  if (!dom.wildcard && !dow.wildcard) {
    notes.push('날짜와 요일을 둘 다 지정하면 둘 중 하나만 맞아도 실행돼요(cron 표준 동작).');
  }
  for (const e of entries) {
    if (e.shift) {
      notes.push(`UTC ${pad2(e.utcHour)}시는 한국 시간으로 다음 날 ${pad2(e.kstHour)}시예요.${hasDay ? ' 요일·날짜도 하루 뒤로 밀려요.' : ''}`);
      break;
    }
  }

  return { supported: true, description: `${phrases.join(' 그리고 ')} (한국 시간)`, notes };
}

// ---------------------------------------------------------------------------
// 다음 실행 시각
// ---------------------------------------------------------------------------

export function formatKstDate(date: Date): string {
  const k = new Date(date.getTime() + KST_HOURS * 3600_000);
  const y = k.getUTCFullYear();
  return `${y}.${pad2(k.getUTCMonth() + 1)}.${pad2(k.getUTCDate())}(${DAY_NAMES[k.getUTCDay()]}) ${pad2(k.getUTCHours())}:${pad2(k.getUTCMinutes())}`;
}

/**
 * UTC cron 의 다음 실행 시각 count 개를 KST 문자열로 돌려준다.
 * 지원하지 않는 표현이면 빈 배열.
 */
export function nextRunsKst(cron: string, fromDate: Date, count = 5): string[] {
  const p = parseCron(cron);
  if ('error' in p) return [];
  const minutes = new Set(p.minute.values);
  const hours = new Set(p.hour.values);
  const doms = new Set(p.dom.values);
  const months = new Set(p.month.values);
  const dows = new Set(p.dow.values);

  const dayMatches = (d: Date): boolean => {
    if (!months.has(d.getUTCMonth() + 1)) return false;
    const domOk = doms.has(d.getUTCDate());
    const dowOk = dows.has(d.getUTCDay());
    if (p.dom.wildcard && p.dow.wildcard) return true;
    if (p.dom.wildcard) return dowOk;
    if (p.dow.wildcard) return domOk;
    return domOk || dowOk;
  };

  // 다음 분(초 이하 버림 후 +1분)부터 탐색
  let t = Math.floor(fromDate.getTime() / 60_000) * 60_000 + 60_000;
  const results: string[] = [];
  for (let guard = 0; guard < 200_000 && results.length < count; guard++) {
    const d = new Date(t);
    if (!dayMatches(d)) {
      t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
    } else if (!hours.has(d.getUTCHours())) {
      t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours() + 1);
    } else if (!minutes.has(d.getUTCMinutes())) {
      t += 60_000;
    } else {
      results.push(formatKstDate(d));
      t += 60_000;
    }
  }
  return results;
}
