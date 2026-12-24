// 목록 필터(/dev·/guides). 카드는 서버에서 전부 렌더되어 있고, JS 는 hidden 토글과 URL 동기화만 한다.
import {
  EMPTY_FILTER,
  FILTER_GROUPS,
  isEmptyFilter,
  matchesChips,
  matchesQuery,
  parseQuery,
  selectedCount,
  serializeQuery,
  toggleChip,
  type FilterGroup,
  type FilterState,
} from '../lib/filter';

const bar = document.querySelector<HTMLElement>('[data-filter-bar]');
const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-recipe-card]'));
const empty = document.querySelector<HTMLElement>('[data-empty]');
const countEl = document.querySelector<HTMLElement>('[data-count]');
const resetBtns = Array.from(document.querySelectorAll<HTMLElement>('[data-reset]'));
const panel = document.querySelector<HTMLDetailsElement>('[data-filter-panel]');
const selectedEl = document.querySelector<HTMLElement>('[data-selected-count]');
const qInput = document.querySelector<HTMLInputElement>('[data-q]');
const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-chip]'));
const ads = Array.from(document.querySelectorAll<HTMLElement>('[data-list-ad]'));

// 목록 이름(레시피·가이드)은 화면이 정한다.
const unit = bar?.dataset.unit || '레시피';

const split = (s: string | undefined) => (s ? s.split(',') : []);

function cardMatches(card: HTMLElement, s: FilterState): boolean {
  const item = {
    topics: split(card.dataset.topics),
    tools: split(card.dataset.tools),
    goals: split(card.dataset.goals),
    level: card.dataset.level ?? '',
    cost: card.dataset.cost,
  };
  if (!matchesChips(item, s)) return false;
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
  for (const btn of resetBtns) btn.hidden = !filtering;
  if (selectedEl) {
    const n = selectedCount(state);
    selectedEl.textContent = n > 0 ? `${n}개 선택` : '';
  }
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
  // 화면에 칩이 없는 URL 값은 무시한다(예: 가이드 목록의 ?tool=notion). 끌 수 없는 필터가 걸리지 않게 한다.
  for (const group of FILTER_GROUPS) {
    state[group] = state[group].filter((v) => chips.some((chip) => chip.dataset.group === group && chip.dataset.value === v));
  }
  // 넓은 화면이거나 URL 로 필터가 걸려 왔으면 필터를 펼쳐 둔다. 휴대폰에서는 접어 목록이 먼저 보이게 한다.
  if (panel) panel.open = selectedCount(state) > 0 || window.matchMedia('(min-width: 640px)').matches;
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
  for (const btn of resetBtns) {
    btn.addEventListener('click', () => {
      state = { ...EMPTY_FILTER };
      render();
      // 누른 버튼이 사라지므로 키보드 포커스를 검색창으로 옮긴다. 터치에서는 자판이 뜨지 않게 그대로 둔다.
      if (btn.matches(':focus-visible')) qInput?.focus();
    });
  }
  render();
}

init();
