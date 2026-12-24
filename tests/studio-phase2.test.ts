// AutoRecipe Studio 개편 Phase 2 (dodonext-hq #93) 회귀 방지.
// - 문제해결 표 → <details> 아코디언: 모든 레시피에서 셀 내용이 HTML 까지 그대로 남는지 실제로 렌더해 대조한다
// - 입력·결과 예시 탭 · 실행 환경 접기 · /guides 필터
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';
import { costLevelFor } from '../src/lib/access';
import { extractBlanks, extractInputExamples } from '../src/lib/ai-prompt';
import { COSTS, EMPTY_FILTER, countByChip, matchesChips, parseQuery, selectedCount, serializeQuery } from '../src/lib/filter';
import { rehypeTablesPlugin } from '../src/lib/rehype-tables';
import { nextTabIndex } from '../src/lib/tabs';

const ROOT = resolve(__dirname, '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const bodyOf = (raw: string) => raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
const render = (md: string, plugin: boolean): string => {
  const out = markdownToHtml(md, plugin ? { hastPlugins: [rehypeTablesPlugin as never] } : {}) as { html: string };
  return out.html;
};
const all = (html: string, re: RegExp) => [...html.matchAll(re)].map((m) => m[1]);

const RECIPES = ['src/content/recipes', 'src/content/recipes-en'].flatMap((dir) =>
  readdirSync(join(ROOT, dir)).filter((f) => f.endsWith('.md')).map((f) => `${dir}/${f}`),
);

describe('문제해결 아코디언 (src/lib/rehype-trouble.ts)', () => {
  const TROUBLE_TABLE = /<table>\s*<thead>\s*<tr>\s*<th[^>]*>(?:증상|Symptom)<\/th>[\s\S]*?<\/table>/g;

  it.each(RECIPES)('%s: 셀 내용·순서가 그대로이고 나머지 본문은 바뀌지 않는다', (file) => {
    const md = bodyOf(read(file));
    const plain = render(md, false);
    const out = render(md, true);
    const tables = plain.match(TROUBLE_TABLE) ?? [];
    expect(tables.length).toBeGreaterThan(0);

    const cells = tables.flatMap((t) => all(t, /<td[^>]*>([\s\S]*?)<\/td>/g));
    const lists = all(out, /<div class="trouble-list">([\s\S]*?<\/details>)<\/div>/g);
    expect(lists).toHaveLength(tables.length);
    const moved = lists.flatMap((l) =>
      [...l.matchAll(/<span class="trouble__symptom">([\s\S]*?)<\/span><\/summary>|<dd>([\s\S]*?)<\/dd>/g)].map((m) => m[1] ?? m[2]),
    );
    expect(moved).toEqual(cells);

    // 묶음마다 첫 항목만 열려 있다
    for (const l of lists) {
      const opens = all(l, /<details([^>]*)>/g).map((attrs) => /\bopen\b/.test(attrs));
      expect(opens).toEqual(opens.map((_, i) => i === 0));
    }

    // 문제해결 표를 뺀 나머지 글자는 같다
    const strip = (h: string) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, '');
    expect(strip(out.replace(/<div class="trouble-list">[\s\S]*?<\/details><\/div>/g, ''))).toBe(strip(plain.replace(TROUBLE_TABLE, '')));
  });

  it('머리글이 다르거나 빈 칸이 있는 표는 일반 표로 남긴다', () => {
    const other = render('| 항목 | 원인 | 해결 |\n| - | - | - |\n| a | b | c |', true);
    const hole = render('| 증상 | 원인 | 해결 |\n| - | - | - |\n| a |  | c |', true);
    for (const h of [other, hole]) {
      expect(h).toContain('table-scroll');
      expect(h).not.toContain('<details');
    }
  });

  it('셀 안의 코드·링크를 유지하고 머리글을 라벨로 남긴다', () => {
    const h = render('| Symptom | Possible cause | Fix |\n| - | - | - |\n| `x` fails | **no** key | see [docs](https://example.com) |', true);
    expect(h).toContain('<code>x</code> fails');
    expect(h).toContain('<strong>no</strong> key');
    expect(h).toContain('<a href="https://example.com">docs</a>');
    for (const label of ['>Symptom<', '<dt>Possible cause</dt>', '<dt>Fix</dt>']) expect(h).toContain(label);
  });
});

describe('입력·결과 예시 탭', () => {
  const tabs = read('src/components/ExampleTabs.astro');

  it('button·role·aria 를 갖추고, 두 패널 모두 정적으로 렌더하며 고르지 않은 쪽만 hidden 이다', () => {
    expect(tabs.match(/<button type="button"[^>]*role="tab"/g)).toHaveLength(2);
    for (const k of ['input', 'result']) {
      expect(tabs).toMatch(new RegExp(`id="io-tab-${k}" aria-controls="io-panel-${k}"`));
      expect(tabs).toMatch(new RegExp(`role="tabpanel" id="io-panel-${k}" aria-labelledby="io-tab-${k}"`));
    }
    expect(tabs).toMatch(/id="io-panel-input"[^>]*\shidden>/);
    expect(tabs).not.toMatch(/id="io-panel-result"[^>]*\shidden>/);
  });

  it('JS 가 꺼져 있으면 hidden 패널을 펼치는 noscript 스타일이 있다', () => {
    expect(read('src/layouts/BaseLayout.astro')).toMatch(/<noscript><style is:inline>@layer theme\{\.io-tabs \[hidden\]\{display:block!important\}/);
  });

  it('좌우 화살표는 양 끝에서 돌고 Home·End 도 된다', () => {
    expect(nextTabIndex('ArrowRight', 0, 2)).toBe(1);
    expect(nextTabIndex('ArrowRight', 1, 2)).toBe(0);
    expect(nextTabIndex('ArrowLeft', 0, 2)).toBe(1);
    expect(nextTabIndex('Home', 1, 2)).toBe(0);
    expect(nextTabIndex('End', 0, 2)).toBe(1);
    expect(nextTabIndex('Enter', 0, 2)).toBeUndefined();
  });

  it('입력 예시는 [예: …] 로 밝힌 빈칸만 쓰고, 하나도 없으면 빈칸 전부를 쓴다', () => {
    const marked = '- 모든 줄 끝에: [근거 있음]\n- 내 별명: [예: 나(가상)]';
    expect(extractInputExamples(marked)).toEqual([{ label: '내 별명', example: '나(가상)' }]);
    expect(extractBlanks(marked)).toHaveLength(2);
    expect(extractInputExamples('- 분위기: [차분한, 따뜻한]')).toEqual([{ label: '분위기', example: '차분한, 따뜻한' }]);
  });
});

describe('실행 환경 및 비용 접기', () => {
  it('<details> 로 접고, 핵심 값은 summary 에 두며, 유료 레시피는 펼쳐 둔다', () => {
    const c = read('src/components/CollapsibleSection.astro');
    expect(c).toContain('<details data-collapsible open={open}>');
    expect(c.indexOf('<slot name="meta" />')).toBeLessThan(c.indexOf('</summary>'));
    const view = read('src/views/RecipeView.astro');
    expect(view).toMatch(/<CollapsibleSection id="run-env"[^>]*open=\{access\.tier === 'paid'\}>/);
    expect(view).toMatch(/<p slot="meta"[\s\S]*?r\.monthlyCost[\s\S]*?<CostBadge[\s\S]*?<\/p>/);
  });
});

describe('/guides 필터', () => {
  const item = { topics: ['money'], tools: ['chatgpt'], level: 'copy10', goals: ['daily-life'], cost: 'free-tier' };

  it('비용 필터: 그룹 간 AND, URL 왕복, 허용 값만', () => {
    expect(matchesChips(item, { ...EMPTY_FILTER, costs: ['free-tier'], topics: ['money'] })).toBe(true);
    expect(matchesChips(item, { ...EMPTY_FILTER, costs: ['paid'], topics: ['money'] })).toBe(false);
    const s = { ...EMPTY_FILTER, costs: ['free', 'free-tier'], tools: ['chatgpt'] };
    expect(parseQuery(serializeQuery(s))).toEqual(s);
    expect(parseQuery('?cost=free,evil').costs).toEqual(['free']);
    expect(selectedCount(s)).toBe(3);
    expect(countByChip([item, { ...item, cost: undefined }]).costs).toEqual({ free: 0, 'free-tier': 1, paid: 0 });
  });

  it('costLevelFor: 완전 무료 / 무료 한도 / 유료', () => {
    expect(costLevelFor({ tools: ['allai'] })).toBe('free');
    expect(costLevelFor({ tools: ['allai', 'chatgpt'] })).toBe('free-tier');
    expect(costLevelFor({ tools: ['claude-code'] })).toBe('paid');
    expect(costLevelFor({ tools: ['claude-code'], accessCost: 'free' })).toBe('free-tier');
    expect(COSTS).toHaveLength(3);
  });

  it('카테고리 → 실행 방식 → AI → 비용 순서이고, 필터 막대·빈 상태는 정적 HTML 에서 숨어 있다', () => {
    const view = read('src/views/GuidesIndexView.astro');
    expect(view).toContain("['topics', 'levels', 'tools', 'costs'] as const");
    expect(view).toMatch(/data-empty hidden>/);
    expect(view).toMatch(/data-empty hidden>[\s\S]*?data-reset/);
    expect(read('src/components/FilterBar.astro')).toMatch(/data-filter-bar data-unit=\{unit\} hidden>/);
    // 카드는 항상 보이는 상태로 렌더한다(숨기는 것은 JS 뿐)
    expect(read('src/components/RecipeCard.astro')).not.toMatch(/\bhidden\b/);
  });
});
