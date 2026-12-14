// AiPromptButton 동작: 대상 AI 앱 선택(기억·페이지 안 동기화) + 선택한 앱용 지시문 복사.
import { copyText } from './clipboard';
import { buildShortPrompt, isAiTarget, type BlankField } from '../lib/ai-prompt';

interface TargetCfg {
  label: string;
  where: string;
  openUrl: string | null;
  prompt: string;
}
interface Config {
  lang: string;
  short?: { title: string; fields: BlankField[] };
  targets: Record<string, TargetCfg>;
  ui: {
    copy: string;
    copied: string;
    failed: string;
    okStatus: string;
    failStatus: string;
    open: string;
    shortCopy: string;
    shortCopied: string;
    shortCount: string;
  };
}

const STORE_KEY = 'ar.aiTarget';
const fill = (s: string, vars: Record<string, string>) => Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, v), s);

function readSaved(): string | null {
  try {
    return window.localStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
}
function save(v: string): void {
  try {
    window.localStorage.setItem(STORE_KEY, v);
  } catch {
    /* 저장소를 못 쓰는 브라우저는 기억하지 않는다 */
  }
}

function setup(root: HTMLElement): void {
  const cfgEl = root.querySelector<HTMLScriptElement>('script[data-aipb-config]');
  const btn = root.querySelector<HTMLButtonElement>('[data-aipb-copy]');
  const where = root.querySelector<HTMLElement>('[data-aipb-where]');
  const status = root.querySelector<HTMLElement>('[data-aipb-status]');
  const preview = root.querySelector<HTMLElement>('[data-aipb-preview]');
  const open = root.querySelector<HTMLAnchorElement>('[data-aipb-open]');
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  if (!cfgEl || !btn || !where || !status || !preview || !open || radios.length === 0) return;

  let cfg: Config;
  try {
    cfg = JSON.parse(cfgEl.textContent ?? '{}') as Config;
  } catch {
    return;
  }
  let current = radios.find((r) => r.checked)?.value ?? radios[0].value;
  let timer: number | undefined;

  // 짧은 문장: 입력값은 화면 메모리에만 두고 저장·전송하지 않는다(개인정보).
  const shortBox = root.querySelector<HTMLElement>('[data-aipb-short]');
  const shortPreview = root.querySelector<HTMLElement>('[data-aipb-short-preview]');
  const shortCount = root.querySelector<HTMLElement>('[data-aipb-short-count]');
  const shortBtn = root.querySelector<HTMLButtonElement>('[data-aipb-short-copy]');
  const shortStatus = root.querySelector<HTMLElement>('[data-aipb-short-status]');
  const shortInputs = shortBox ? [...shortBox.querySelectorAll<HTMLInputElement>('input[data-aipb-field]')] : [];
  const lang = cfg.lang === 'en' ? 'en' : 'ko';
  const shortText = (): string => {
    if (!cfg.short) return '';
    const fills: Record<string, string> = {};
    for (const inp of shortInputs) fills[inp.dataset.aipbField ?? ''] = inp.value;
    const target = isAiTarget(current) ? current : 'claude-app';
    return buildShortPrompt(cfg.short, target, lang, fills);
  };
  const renderShort = () => {
    if (!shortPreview || !shortCount) return;
    const text = shortText();
    shortPreview.textContent = text;
    shortCount.textContent = fill(cfg.ui.shortCount, { n: String(text.length) });
  };
  for (const inp of shortInputs) inp.addEventListener('input', renderShort);
  let shortTimer: number | undefined;
  shortBtn?.addEventListener('click', async () => {
    const ok = await copyText(shortText());
    if (shortStatus) shortStatus.textContent = ok ? '' : cfg.ui.failStatus;
    shortBtn.textContent = ok ? cfg.ui.shortCopied : cfg.ui.failed;
    window.clearTimeout(shortTimer);
    shortTimer = window.setTimeout(() => {
      shortBtn.textContent = cfg.ui.shortCopy;
    }, 2500);
  });

  const apply = (target: string, announce = false) => {
    const tc = cfg.targets[target];
    if (!tc) return;
    current = target;
    for (const r of radios) r.checked = r.value === target;
    btn.textContent = `🤖 ${fill(cfg.ui.copy, { target: tc.label })}`;
    where.textContent = tc.where;
    preview.textContent = tc.prompt;
    if (tc.openUrl) {
      open.hidden = false;
      open.href = tc.openUrl;
      open.textContent = `${fill(cfg.ui.open, { target: tc.label })} ↗`;
    } else {
      open.hidden = true;
    }
    if (!announce) status.textContent = '';
    renderShort();
  };

  const saved = readSaved();
  apply(saved && cfg.targets[saved] ? saved : current);

  for (const r of radios) {
    r.addEventListener('change', () => {
      if (!r.checked) return;
      save(r.value);
      apply(r.value);
      document.dispatchEvent(new CustomEvent('ar:ai-target', { detail: r.value }));
    });
  }
  document.addEventListener('ar:ai-target', (e) => {
    const v = (e as CustomEvent<string>).detail;
    if (v !== current) apply(v);
  });

  btn.addEventListener('click', async () => {
    const tc = cfg.targets[current];
    const ok = tc ? await copyText(tc.prompt) : false;
    status.textContent = ok ? fill(cfg.ui.okStatus, { target: tc.label, where: tc.where }) : cfg.ui.failStatus;
    const original = `🤖 ${fill(cfg.ui.copy, { target: tc?.label ?? '' })}`;
    btn.textContent = ok ? cfg.ui.copied : cfg.ui.failed;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      btn.textContent = original;
    }, 2500);
  });
}

for (const root of document.querySelectorAll<HTMLElement>('[data-aipb]')) setup(root);
