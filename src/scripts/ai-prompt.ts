import { copyText } from './clipboard';

function init() {
  const btn = document.querySelector<HTMLButtonElement>('[data-ai-prompt-btn]');
  const data = document.querySelector<HTMLScriptElement>('script[data-ai-prompt]');
  const status = document.querySelector<HTMLElement>('[data-ai-prompt-status]');
  if (!btn || !data || !status) return;
  const original = btn.textContent ?? '';
  let timer: number | undefined;

  btn.addEventListener('click', async () => {
    let prompt = '';
    try {
      prompt = JSON.parse(data.textContent ?? '""');
    } catch {
      prompt = '';
    }
    const ok = prompt ? await copyText(prompt) : false;
    status.textContent = ok
      ? 'AI 지시문을 복사했습니다. AI 코딩 도구의 채팅창에 붙여넣으세요.'
      : '복사하지 못했습니다. 브라우저 권한을 확인한 뒤 다시 시도해 주세요.';
    btn.textContent = ok ? '복사됨 ✓' : '복사 실패 — 다시 시도';
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      btn.textContent = original;
    }, 2500);
  });
}

init();
