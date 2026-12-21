// 레시피 상세 우측 sticky 목차(데스크톱 1280px~)에서 지금 읽는 절을 강조한다.
// 목차가 화면에 보이지 않으면(모바일·태블릿) 아무것도 하지 않는다. 링크 이동 자체는 앵커라 스크립트 없이도 된다.
const list = document.querySelector<HTMLElement>('[data-toc]');
if (list && list.offsetParent !== null && 'IntersectionObserver' in window) {
  const links = Array.from(list.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const byId = new Map<string, HTMLAnchorElement>();
  const targets: HTMLElement[] = [];
  for (const a of links) {
    const id = decodeURIComponent(a.hash.slice(1));
    const el = document.getElementById(id);
    if (el) {
      byId.set(id, a);
      targets.push(el);
    }
  }
  const visible = new Set<string>();
  const mark = () => {
    // 화면 위쪽에 보이는 절 중 문서 순서상 첫 번째를 강조한다.
    const current = targets.find((el) => visible.has(el.id));
    if (!current) return;
    for (const a of links) a.removeAttribute('aria-current');
    byId.get(current.id)?.setAttribute('aria-current', 'true');
  };
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target.id);
        else visible.delete(e.target.id);
      }
      mark();
    },
    { rootMargin: '0px 0px -65% 0px' },
  );
  targets.forEach((el) => io.observe(el));
}
