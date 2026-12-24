// 마크다운 표 렌더링 보강 (Sätteri hast 플러그인). 원문 마크다운과 셀 텍스트는 그대로 두고, 표현 계층만 바꾼다.
//
// 1. 모든 <table> 을 가로 스크롤 래퍼(div.table-scroll)로 감싼다. 표가 화면보다 넓어도 페이지가 옆으로 넘치지 않는다.
// 2. 각 <td> 에 같은 열의 머리글 텍스트를 data-label 로 붙인다(텍스트 노드는 늘리지 않는다 — 색인 본문 불변).
// 3. '설명형' 표(3열 이상 + 긴 문장 셀)는 class="table--stack" 을 붙인다. 모바일(≤640px)에서 CSS 가 각 행을
//    카드로 펼치고 data-label 을 라벨처럼 보여 준다(global.css). 블록으로 바뀌어도 표 의미가 남도록 ARIA role 을 붙인다.
// 4. 문제해결 표(증상 | 원인 | 해결)는 표 대신 <details> 아코디언으로 그린다(src/lib/rehype-trouble.ts).
//
// Astro 7 기본 마크다운 처리기(Sätteri)의 hast 플러그인이다. 외부 의존성은 없다.
import { isTroubleTable, troubleAccordion } from './rehype-trouble.ts';

export interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

/** 이 길이 이상인 셀이 하나라도 있으면 '긴 문장 셀'로 본다. */
export const STACK_MIN_CELL_CHARS = 20;
/** 카드형 전환 최소 열 수. */
export const STACK_MIN_COLUMNS = 3;

const isEl = (n: HastNode | undefined, tag?: string): n is HastNode =>
  Boolean(n && n.type === 'element' && (tag ? n.tagName === tag : true));

const kids = (n: HastNode, tag: string): HastNode[] => (n.children ?? []).filter((c) => isEl(c, tag));

export function textOf(n: HastNode): string {
  if (n.type === 'text') return n.value ?? '';
  return (n.children ?? []).map(textOf).join('');
}

export function rowsOf(table: HastNode): { head: HastNode[]; body: HastNode[] } {
  const head = kids(table, 'thead').flatMap((s) => kids(s, 'tr'));
  const body = kids(table, 'tbody').flatMap((s) => kids(s, 'tr'));
  // thead/tbody 없이 tr 만 있는 표(직접 쓴 HTML)도 받아 준다.
  const bare = kids(table, 'tr');
  return { head, body: [...body, ...bare] };
}

export const cellsOf = (tr: HastNode) => (tr.children ?? []).filter((c) => isEl(c, 'td') || isEl(c, 'th'));

function addClass(n: HastNode, cls: string) {
  const props = (n.properties ??= {});
  const prev = props.className;
  const list = Array.isArray(prev) ? prev.map(String) : typeof prev === 'string' ? prev.split(/\s+/).filter(Boolean) : [];
  if (!list.includes(cls)) list.push(cls);
  props.className = list;
}

/** 표 하나를 보강한다. 반환값은 카드형(stack) 여부. */
export function enhanceTable(table: HastNode): boolean {
  const { head, body } = rowsOf(table);
  const headerCells = head[0] ? cellsOf(head[0]) : [];
  const labels = headerCells.map((c) => textOf(c).replace(/\s+/g, ' ').trim());
  const columns = labels.length;
  const longCell = body.some((tr) => cellsOf(tr).some((c) => textOf(c).trim().length >= STACK_MIN_CELL_CHARS));
  const stack = columns >= STACK_MIN_COLUMNS && longCell && labels.every((l) => l.length > 0);

  for (const tr of body) {
    cellsOf(tr).forEach((cell, i) => {
      const label = labels[i];
      if (label) (cell.properties ??= {}).dataLabel = label;
    });
  }

  if (stack) {
    addClass(table, 'table--stack');
    (table.properties ??= {}).role = 'table';
    for (const section of [...kids(table, 'thead'), ...kids(table, 'tbody')]) (section.properties ??= {}).role = 'rowgroup';
    for (const tr of [...head, ...body]) {
      (tr.properties ??= {}).role = 'row';
      for (const cell of cellsOf(tr)) {
        const inHead = head.includes(tr);
        (cell.properties ??= {}).role = inHead ? 'columnheader' : cell.tagName === 'th' ? 'rowheader' : 'cell';
      }
    }
  }
  return stack;
}

/** 스크롤 영역의 접근 가능한 이름. 언어와 무관하게 머리글 텍스트로 만든다. */
export function regionLabel(table: HastNode): string {
  const { head } = rowsOf(table);
  const labels = head[0] ? cellsOf(head[0]).map((c) => textOf(c).replace(/\s+/g, ' ').trim()).filter(Boolean) : [];
  return labels.join(' · ') || 'table';
}

function wrap(table: HastNode): HastNode {
  return {
    type: 'element',
    tagName: 'div',
    properties: { className: ['table-scroll'], role: 'region', ariaLabel: regionLabel(table), tabIndex: 0 },
    children: [table],
  };
}

/** Sätteri 가 넘겨 주는 (지연 생성) 노드를 평범한 hast 객체로 복사한다. */
export function toPlain(n: HastNode): HastNode {
  const out: HastNode = { type: n.type };
  if (n.tagName !== undefined) out.tagName = n.tagName;
  if (n.value !== undefined) out.value = n.value;
  if (n.properties) out.properties = { ...n.properties };
  if (n.children) out.children = n.children.map(toPlain);
  return out;
}

/** 표 노드 하나를 보강해 스크롤 래퍼로 감싼 새 노드를 돌려준다. */
export function transformTable(node: HastNode): HastNode {
  const table = toPlain(node);
  enhanceTable(table);
  return wrap(table);
}

/**
 * Sätteri hast 플러그인(Astro 7 기본 마크다운 처리기). astro.config 의
 * markdown.processor = satteri({ hastPlugins: [rehypeTablesPlugin] }) 로 넣는다.
 */
export const rehypeTablesPlugin = {
  name: 'auto-recipe-tables',
  element: {
    filter: ['table'],
    visit(node: HastNode) {
      const plain = toPlain(node);
      return isTroubleTable(plain) ? troubleAccordion(plain) : transformTable(plain);
    },
  },
};
