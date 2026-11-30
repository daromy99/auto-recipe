import { copyText } from './clipboard';

// /about 의 "AI에 연결하기" 박스: data-copy-text 값을 클립보드에 복사한다(네트워크 호출 없음).
function init() {
  document.querySelectorAll<HTMLButtonElement>('[data-llms-copy]').forEach((btn) => {
    const text = btn.dataset.copyText ?? '';
    const status = btn.parentElement?.querySelector<HTMLElement>('[data-llms-copy-status]');
    const original = btn.textContent ?? '';
    let timer: number | undefined;

    btn.addEventListener('click', async () => {
      const ok = text ? await copyText(text) : false;
      if (status) status.textContent = ok ? '주소를 복사했습니다.' : '복사하지 못했습니다. 주소를 직접 선택해 복사해 주세요.';
      btn.textContent = ok ? '복사됨 ✓' : '복사 실패';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        btn.textContent = original;
      }, 2500);
    });
  });
}

init();
