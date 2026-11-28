// 레시피 본문의 모든 pre 코드블록에 복사 버튼을 붙인다.

function fallbackCopy(text: string): boolean {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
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

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallthrough */
  }
  return fallbackCopy(text);
}

function init(): void {
  const live = document.createElement('div');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('role', 'status');
  live.className = 'sr-only';
  document.body.appendChild(live);

  document.querySelectorAll<HTMLPreElement>('.prose-kr pre').forEach((pre) => {
    if (pre.parentElement?.classList.contains('code-block')) return;
    const wrap = document.createElement('div');
    wrap.className = 'code-block';
    pre.parentNode?.insertBefore(wrap, pre);
    wrap.appendChild(pre);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = '복사';
    btn.setAttribute('aria-label', '코드 복사');
    let timer: number | undefined;
    btn.addEventListener('click', async () => {
      const code = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
      const ok = await copyText(code);
      btn.textContent = ok ? '복사됨' : '복사 실패';
      btn.dataset.copied = ok ? 'true' : 'false';
      live.textContent = ok ? '코드를 클립보드에 복사했습니다' : '복사에 실패했습니다. 직접 선택해 복사하세요';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        btn.textContent = '복사';
        delete btn.dataset.copied;
        live.textContent = '';
      }, 2000);
    });
    wrap.appendChild(btn);
  });
}

init();
