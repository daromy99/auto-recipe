// 콘솔 표 + 마크다운 보고서 생성.
import { linkFailures, type RecipeReport } from './pipeline';

function aiLabel(r: RecipeReport): string {
  const a = r.ai;
  if (a.state === 'skipped') return a.reason;
  return `${a.state}${a.cached ? ' (cache)' : ''}`;
}

function linkLabel(r: RecipeReport): string {
  if (!r.links) return '-';
  const fail = linkFailures(r.links).length;
  const warn = r.links.filter((l) => l.status === 'warn').length;
  return `${r.links.length - fail - warn} ok / ${warn} warn / ${fail} fail`;
}

function verdictLabel(r: RecipeReport): string {
  if (r.promoted) return 'PROMOTED';
  if (r.status === 'verified' && r.verdict === 'fail') return 'FAIL (regression: verified)';
  return r.verdict.toUpperCase();
}

function pad(s: string, n: number): string {
  // 한글은 폭이 2 칸이라 대략적으로만 맞춘다.
  const w = [...s].reduce((acc, c) => acc + (c.charCodeAt(0) > 0x2e80 ? 2 : 1), 0);
  return s + ' '.repeat(Math.max(0, n - w));
}

export function renderTable(reports: RecipeReport[]): string {
  const rows = [['slug', 'status', 'machine', 'links', 'ai', 'verdict'], ...reports.map((r) => [r.slug, r.status, r.machine.length ? `${r.machine.length} error` : 'ok', linkLabel(r), aiLabel(r), verdictLabel(r)])];
  const widths = rows[0].map((_, i) => Math.max(...rows.map((row) => [...row[i]].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 2 : 1), 0))));
  return rows.map((row) => row.map((c, i) => pad(c, widths[i])).join('  ').trimEnd()).join('\n');
}

/** 실패 사유 상세(콘솔용 줄 목록). */
export function renderDetails(reports: RecipeReport[]): string[] {
  const out: string[] = [];
  for (const r of reports) {
    const lines: string[] = [];
    for (const e of r.machine) lines.push(`[${e.check}] ${e.message}`);
    for (const l of r.links ?? []) if (l.status !== 'ok') lines.push(`[link ${l.status}] ${l.url} ${l.detail ?? ''}`.trimEnd());
    if (r.ai.state === 'fail') {
      if (r.ai.detail) lines.push(`[ai] ${r.ai.detail}`);
      for (const i of r.ai.issues) lines.push(`[ai ${i.kind}] "${i.quote}" - ${i.reason}`);
    } else if (r.ai.state === 'pass' && r.ai.detail) {
      lines.push(`[ai] ${r.ai.detail}`);
    }
    if (lines.length) out.push(`${r.slug}:`, ...lines.map((l) => `  ${l}`));
  }
  return out;
}

const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\n/g, ' ');

export function renderMarkdown(reports: RecipeReport[], opts: { mode: string; date: string; notes?: string[] }): string {
  const lines: string[] = [`## 레시피 품질 게이트 (${opts.mode}, ${opts.date})`, '', '| slug | 상태 | 기계 | 링크 | AI | 결과 |', '| --- | --- | --- | --- | --- | --- |'];
  for (const r of reports) {
    lines.push(`| ${esc(r.slug)} | ${r.status} | ${r.machine.length ? `${r.machine.length} error` : 'ok'} | ${linkLabel(r)} | ${esc(aiLabel(r))} | ${verdictLabel(r)} |`);
  }
  const details = renderDetails(reports);
  if (details.length) {
    lines.push('', '### 상세', '', '```text', ...details, '```');
  }
  if (opts.notes?.length) {
    lines.push('', '### 참고', '', ...opts.notes.map((n) => `- ${n}`));
  }
  return `${lines.join('\n')}\n`;
}
