// robots.txt 생성기 클라이언트 스크립트. 입력값은 브라우저 밖으로 전송하지 않는다(네트워크 호출 없음).
import { AI_CRAWLERS, PRESETS, buildRobotsTxt, parsePathsText, presetBots, type BotAction, type PresetId } from '../lib/robots';
import { copyText } from './clipboard';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
const out = $<HTMLElement>('robots-out');
const err = $<HTMLElement>('robots-error');
const paths = $<HTMLTextAreaElement>('disallow-paths');
const sitemap = $<HTMLInputElement>('sitemap-url');
const searchOk = $<HTMLInputElement>('allow-search');
const toggles = Array.from(document.querySelectorAll<HTMLInputElement>('input[data-bot]'));
const presetButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-preset]'));

function currentBots(): Record<string, BotAction> {
  const bots: Record<string, BotAction> = {};
  toggles.forEach((t) => {
    bots[t.dataset.bot ?? ''] = t.checked ? 'block' : 'allow';
  });
  return bots;
}

function render(): void {
  if (!out) return;
  try {
    out.textContent = buildRobotsTxt(
      {
        allowSearchEngines: searchOk?.checked ?? true,
        bots: currentBots(),
        disallowPaths: parsePathsText(paths?.value ?? ''),
        sitemapUrl: sitemap?.value ?? '',
      },
      AI_CRAWLERS,
    );
    if (err) err.hidden = true;
  } catch (e) {
    if (err) {
      err.textContent = e instanceof Error ? e.message : '입력값을 확인해 주세요.';
      err.hidden = false;
    }
  }
  // 현재 상태와 일치하는 프리셋 표시
  const bots = currentBots();
  presetButtons.forEach((b) => {
    const p = presetBots((b.dataset.preset as PresetId) ?? 'allow-all', AI_CRAWLERS);
    b.setAttribute('aria-pressed', String(AI_CRAWLERS.every((c) => p[c.id] === bots[c.id])));
  });
}

function applyPreset(id: PresetId): void {
  const p = presetBots(id, AI_CRAWLERS);
  toggles.forEach((t) => {
    t.checked = p[t.dataset.bot ?? ''] === 'block';
  });
  render();
}

presetButtons.forEach((b) => b.addEventListener('click', () => applyPreset((PRESETS.find((p) => p.id === b.dataset.preset)?.id ?? 'allow-all') as PresetId)));
toggles.forEach((t) => t.addEventListener('change', render));
searchOk?.addEventListener('change', render);
paths?.addEventListener('input', render);
sitemap?.addEventListener('input', render);

const copyBtn = $<HTMLButtonElement>('robots-copy');
const live = $<HTMLElement>('copy-status');
copyBtn?.addEventListener('click', async () => {
  if (err && !err.hidden) {
    if (live) live.textContent = '입력 오류를 먼저 고쳐 주세요.';
    return;
  }
  const ok = await copyText(out?.textContent ?? '');
  const original = copyBtn.dataset.label ?? '복사';
  copyBtn.textContent = ok ? '복사됨' : '복사 실패';
  if (live) live.textContent = ok ? 'robots.txt 내용을 복사했어요.' : '복사에 실패했어요. 직접 선택해서 복사해 주세요.';
  setTimeout(() => {
    copyBtn.textContent = original;
  }, 1800);
});

render();
