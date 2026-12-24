// #주소로 접힌 구역(예: #run-env)에 가면 그 안의 접기를 열어 준다. 접기 자체는 <details> 라 JS 없이도 동작한다.
function openFor(hash: string): void {
  if (hash.length < 2) return;
  let id: string;
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    return;
  }
  const target = document.getElementById(id);
  if (!target) return;
  const own = target.querySelector<HTMLDetailsElement>(':scope > details[data-collapsible]');
  if (own) own.open = true;
  for (let d = target.closest('details'); d; d = d.parentElement?.closest('details') ?? null) d.open = true;
}

openFor(location.hash);
window.addEventListener('hashchange', () => openFor(location.hash));
// 이미 같은 #주소에 있을 때 다시 누르면 hashchange 가 오지 않으므로 클릭도 본다.
document.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
  if (link) openFor(link.hash);
});
