// 탭 전환([data-tabs]). 두 패널은 정적 HTML 에 이미 있고, 여기서는 hidden·aria-selected 만 바꾼다.
// JS 가 꺼져 있으면 BaseLayout 의 <noscript> 스타일이 모든 패널을 펼친다.
import { nextTabIndex } from '../lib/tabs';

for (const root of document.querySelectorAll<HTMLElement>('[data-tabs]')) {
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

  const select = (index: number, focus: boolean) => {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      // 선택된 탭만 Tab 키 순서에 둔다(나머지는 좌우 화살표로 간다).
      tab.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '');
      if (panel) panel.hidden = !on;
    });
    if (focus) tabs[index].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i, false));
    tab.addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const next = nextTabIndex(event.key, i, tabs.length);
      if (next === undefined) return;
      event.preventDefault();
      select(next, true);
    });
  });
}
