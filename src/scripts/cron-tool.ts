// Cron 변환기 클라이언트 스크립트. 입력값은 브라우저 밖으로 전송하지 않는다(네트워크 호출 없음).
import { describeSpec, explainUtcCron, kstToUtcCron, nextRunsKst, type CronSpec } from '../lib/cron';

type Kind = CronSpec['kind'];

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
const selHour = $<HTMLSelectElement>('sel-hour');
const selMinute = $<HTMLSelectElement>('sel-minute');
const selDay = $<HTMLSelectElement>('sel-day');
const selN = $<HTMLSelectElement>('sel-n');
const kindButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-kind]'));
const dayButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-day]'));
const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-panel]'));

let kind: Kind = 'daily';

function selectedDays(): number[] {
  return dayButtons.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => Number(b.dataset.day));
}

function currentSpec(): CronSpec {
  const hour = Number(selHour?.value);
  const minute = Number(selMinute?.value);
  switch (kind) {
    case 'daily':
      return { kind, hour, minute };
    case 'weekly':
      return { kind, days: selectedDays(), hour, minute };
    case 'monthly':
      return { kind, day: Number(selDay?.value), hour, minute };
    case 'everyNHours':
      return { kind, n: Number(selN?.value), minuteOffset: minute };
  }
}

function setText(id: string, text: string): void {
  const el = $(id);
  if (el) el.textContent = text;
}

function fillList(id: string, items: string[], className?: string): void {
  const ul = $(id);
  if (!ul) return;
  ul.replaceChildren(
    ...items.map((t) => {
      const li = document.createElement('li');
      li.textContent = t;
      if (className) li.className = className;
      return li;
    }),
  );
}

function render(): void {
  panels.forEach((p) => {
    const which = p.dataset.panel;
    const show = which === 'time' ? kind !== 'everyNHours' : which === kind;
    p.hidden = !show;
    if (p.tagName === 'P') p.classList.toggle('hidden', !show);
  });
  setText('minute-label', kind === 'everyNHours' ? '실행 분' : '분');
  kindButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));

  const err = $('cron-error');
  try {
    const spec = currentSpec();
    const r = kstToUtcCron(spec);
    if (err) err.hidden = true;
    setText('cron-out', r.cron);
    setText('cron-desc', r.utcDescription);
    setText('yaml-out', `on:\n  schedule:\n    - cron: '${r.cron}'  # ${describeSpec(spec)}`);
    fillList('cron-warnings', r.warnings, 'notice');
    const runs = nextRunsKst(r.cron, new Date(), 5);
    fillList('next-runs', runs.length ? runs : ['다음 실행 시각을 계산하지 못했어요.']);
  } catch (e) {
    if (err) {
      err.textContent = e instanceof Error ? e.message : '입력값을 확인해 주세요.';
      err.hidden = false;
    }
    fillList('cron-warnings', []);
    fillList('next-runs', []);
  }
}

function applyPreset(id: string): void {
  const set = (h: number, m: number) => {
    if (selHour) selHour.value = String(h);
    if (selMinute) selMinute.value = String(m);
  };
  if (id === 'morning6') {
    kind = 'daily';
    set(6, 0);
  } else if (id === 'weekday9') {
    kind = 'weekly';
    dayButtons.forEach((b) => b.setAttribute('aria-pressed', String([1, 2, 3, 4, 5].includes(Number(b.dataset.day)))));
    set(9, 0);
  } else if (id === 'every6h') {
    kind = 'everyNHours';
    if (selN) selN.value = '6';
    set(0, 0);
  }
  render();
}

kindButtons.forEach((b) =>
  b.addEventListener('click', () => {
    kind = (b.dataset.kind as Kind) ?? 'daily';
    render();
  }),
);
dayButtons.forEach((b) =>
  b.addEventListener('click', () => {
    b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    render();
  }),
);
document.querySelectorAll<HTMLButtonElement>('button[data-preset]').forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.preset ?? '')));
[selHour, selMinute, selDay, selN].forEach((el) => el?.addEventListener('change', render));

// --- 복사 ---
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

document.querySelectorAll<HTMLButtonElement>('button[data-copy-target]').forEach((btn) => {
  const original = btn.textContent ?? '복사';
  btn.addEventListener('click', async () => {
    const target = $(btn.dataset.copyTarget ?? '');
    const ok = await copyText(target?.textContent ?? '');
    btn.textContent = ok ? '복사됨' : '복사 실패';
    btn.dataset.copied = String(ok);
    setTimeout(() => {
      btn.textContent = original;
      delete btn.dataset.copied;
    }, 1800);
  });
});

// --- 역방향 설명 ---
const explainIn = $<HTMLInputElement>('explain-in');
function renderExplain(): void {
  const value = explainIn?.value ?? '';
  const r = explainUtcCron(value);
  if (r.supported) {
    setText('explain-out', r.description);
    fillList('explain-notes', r.notes);
    fillList('explain-runs', nextRunsKst(value, new Date(), 5));
  } else {
    setText('explain-out', r.reason);
    fillList('explain-notes', []);
    fillList('explain-runs', []);
  }
}
explainIn?.addEventListener('input', renderExplain);

render();
renderExplain();
