// 목록 필터(/dev·/guides). 카드는 서버에서 전부 렌더되어 있고, JS 는 hidden 토글과 URL 동기화만 한다.
import {
  EMPTY_FILTER,
  isEmptyFilter,
  matchesQuery,
  parseQuery,
  serializeQuery,
  toggleChip,
  type FilterGroup,
  type FilterState,
} from '../lib/filter';

const bar = document.querySelector<HTMLElement>('[data-filter-bar]');
const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-recipe-card]'));
const empty = document.querySelector<HTMLElement>('[data-empty]');
const countEl = document.querySelector<HTMLElement>('[data-count]');
const resetBtn = document.querySelector<HTMLElement>('[data-reset]');
const qInput = document.querySelector<HTMLInputElement>('[data-q]');
const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-chip]'));
const ads = Array.from(document.querySelectorAll<HTMLElement>('[data-list-ad]'));

// 목록 이름(레시피·가이드)은 화면이 정한다.
const unit = bar?.dataset.unit || '레시피';

const split = (s: string | undefined) => (s ? s.split(',') : []);

function cardMatches(card: HTMLElement, s: FilterState): boolean {
  const topics = split(card.dataset.topics);
  const tools = split(card.dataset.tools);
  const goals = split(card.dataset.goals);
  if (s.topics.length && !topics.some((p) => s.topics.includes(p))) return false;
  if (s.tools.length && !tools.some((t) => s.tools.includes(t))) return false;
  if (s.levels.length && !s.levels.includes(card.dataset.level ?? '')) return false;
  if (s.goals.length && !goals.some((g) => s.goals.includes(g))) return false;
  return matchesQuery(card.dataset.search ?? '', s.q);
}

let state: FilterState = { ...EMPTY_FILTER };

function render(): void {
  let visible = 0;
  for (const card of cards) {
    const show = cardMatches(card, state);
    card.hidden = !show;
    if (show) visible++;
  }
  // 광고는 필터가 없을 때만 보여 레이아웃이 어긋나지 않게 한다.
  const filtering = !isEmptyFilter(state);
  for (const ad of ads) ad.hidden = filtering;
  if (empty) empty.hidden = visible > 0;
  if (countEl) countEl.textContent = filtering ? `${visible}개 ${unit} (전체 ${cards.length}개)` : `총 ${unit} ${cards.length}개`;
  if (resetBtn) resetBtn.hidden = !filtering;
  for (const chip of chips) {
    const group = chip.dataset.group as FilterGroup;
    chip.setAttribute('aria-pressed', String(state[group].includes(chip.dataset.value ?? '')));
  }
  if (qInput && qInput.value !== state.q) qInput.value = state.q;
  const url = `${location.pathname}${serializeQuery(state)}${location.hash}`;
  history.replaceState(null, '', url);
}

function init(): void {
  if (!bar) return;
  bar.hidden = false;
  state = parseQuery(location.search);
  // 화면에 없는 그룹의 URL 값은 무시한다(예: 가이드 목록의 ?tool=...).
  for (const group of ['topics', 'tools', 'levels', 'goals'] as const) {
    if (!chips.some((chip) => chip.dataset.group === group)) state[group] = [];
  }
  for (const chip of chips) {
    chip.addEventListener('click', () => {
      state = toggleChip(state, chip.dataset.group as FilterGroup, chip.dataset.value ?? '');
      render();
    });
  }
  qInput?.addEventListener('input', () => {
    state = { ...state, q: qInput.value.slice(0, 100) };
    render();
  });
  resetBtn?.addEventListener('click', () => {
    state = { ...EMPTY_FILTER };
    render();
  });
  render();
}

init();
