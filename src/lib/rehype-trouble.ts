// 문제해결 표(증상 | 원인 | 해결)를 <details>/<summary> 아코디언으로 바꾼다 (dodonext-hq #93).
//
// - 원문 마크다운은 그대로 두고 표현 계층만 바꾼다. 셀 안의 노드(코드·링크·굵게)는 통째로 옮기므로 글자가 줄거나 바뀌지 않는다.
// - 표 머리글(증상·원인·해결)은 각 항목의 라벨로 HTML 에 남긴다.
// - <details> 는 JS 없이 열리고, 접힌 본문도 정적 HTML 에 그대로 있다. 첫 항목은 기본으로 열어 둔다.
// - 모양이 조금이라도 다르면(열 수·머리글·빈 셀) 건드리지 않고 기존 표 처리(rehype-tables)로 넘긴다.
import { cellsOf, rowsOf, textOf, type HastNode } from './rehype-tables.ts';

const HEADS = [/^(?:증상|symptom)$/i, /^(?:(?:가능한 )?원인|(?:possible |likely )?cause)$/i, /^(?:해결|fix)$/i];

const clean = (n: HastNode) => textOf(n).replace(/\s+/g, ' ').trim();

/** 머리글이 증상 | 원인 | 해결 이고 모든 행이 3칸을 채운 표인가 */
export function isTroubleTable(table: HastNode): boolean {
  const { head, body } = rowsOf(table);
  if (head.length !== 1 || body.length === 0) return false;
  const labels = cellsOf(head[0]).map(clean);
  if (labels.length !== HEADS.length || !HEADS.every((re, i) => re.test(labels[i]))) return false;
  return body.every((tr) => {
    const cells = cellsOf(tr);
    return cells.length === HEADS.length && cells.every((c) => clean(c) !== '');
  });
}

const el = (tagName: string, className: string | undefined, children: HastNode[]): HastNode => ({
  type: 'element',
  tagName,
  properties: className ? { className: [className] } : {},
  children,
});
const text = (value: string): HastNode => ({ type: 'text', value });

/** 문제해결 표 하나를 아코디언 묶음으로 바꾼 새 노드. isTroubleTable 이 true 인 표에만 쓴다. */
export function troubleAccordion(table: HastNode): HastNode {
  const { head, body } = rowsOf(table);
  const labels = cellsOf(head[0]).map(clean);
  const items = body.map((tr, i) => {
    const [symptom, ...rest] = cellsOf(tr);
    const summary = el('summary', 'trouble__summary', [
      el('span', 'trouble__label', [text(labels[0])]),
      text(' '),
      el('span', 'trouble__symptom', symptom.children ?? []),
    ]);
    const answers = rest.map((cell, j) =>
      el('div', 'trouble__row', [el('dt', undefined, [text(labels[j + 1])]), text(' '), el('dd', undefined, cell.children ?? [])]),
    );
    const details = el('details', 'trouble', [summary, el('dl', 'trouble__body', answers)]);
    if (i === 0) details.properties!.open = true;
    return details;
  });
  return el('div', 'trouble-list', items);
}
