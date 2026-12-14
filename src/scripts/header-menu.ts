// 모바일 헤더 메뉴 토글. 800px 이상에서는 CSS 가 메뉴를 항상 펼쳐 두므로 이 스크립트는 열고 닫기만 한다.
const header = document.querySelector<HTMLElement>('[data-site-header]');
const toggle = header?.querySelector<HTMLButtonElement>('[data-menu-toggle]');
const panel = header?.querySelector<HTMLElement>('[data-menu-panel]');

function setOpen(open: boolean): void {
  if (!header || !toggle) return;
  header.dataset.menuOpen = open ? 'true' : 'false';
  toggle.setAttribute('aria-expanded', String(open));
}

if (header && toggle && panel) {
  setOpen(false);
  toggle.addEventListener('click', () => setOpen(header.dataset.menuOpen !== 'true'));
  // 메뉴 안의 링크를 누르면 닫는다(같은 페이지 안 이동 포함).
  panel.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) setOpen(false);
  });
  // 바깥을 누르거나 Esc 를 누르면 닫는다.
  document.addEventListener('click', (event) => {
    if (header.dataset.menuOpen !== 'true') return;
    if (event.target instanceof Node && !header.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.dataset.menuOpen === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
  // 창을 넓히면(데스크톱 레이아웃) 접힘 상태를 초기화한다.
  window.matchMedia('(min-width: 800px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}
