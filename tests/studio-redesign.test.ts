// AutoRecipe Studio 톤 개편 Phase 1 (dodonext-hq #92) 회귀 방지.
// - 마크다운 표: 스크롤 래퍼 · 셀 data-label · 설명형 표 카드형 클래스 (원문 텍스트는 그대로)
// - 디자인 토큰 · 목록 카드 4요소/배지 2개 · 상세 3단(히어로 → 예시·설명 → 실행 환경 및 비용) + sticky 목차
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { enhanceTable, rehypeTablesPlugin, regionLabel, textOf, transformTable } from '../src/lib/rehype-tables';

const ROOT = resolve(__dirname, '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

type N = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: N[] };
const el = (tagName: string, children: N[] = [], properties: Record<string, unknown> = {}): N => ({ type: 'element', tagName, properties, children });
const txt = (value: string): N => ({ type: 'text', value });
const table = (head: string[], rows: string[][]): N =>
  el('table', [
    el('thead', [el('tr', head.map((h) => el('th', [txt(h)])))]),
    el('tbody', rows.map((r) => el('tr', r.map((c) => el('td', [txt(c)]))))),
  ]);
const allText = (n: N): string => textOf(n as never);

describe('마크다운 표 보강 (src/lib/rehype-tables.ts)', () => {
  const LONG = '계산 과정을 보여 달라고 하고, 최종 합계는 계산기로 구합니다.';

  it('설명형 3열 표(증상|원인|해결)는 카드형 클래스·data-label·ARIA role 을 받는다', () => {
    const t = table(['증상', '원인', '해결'], [['합계가 다름', 'AI가 틀림', LONG]]);
    expect(enhanceTable(t as never)).toBe(true);
    expect(t.properties?.className).toEqual(['table--stack']);
    expect(t.properties?.role).toBe('table');
    const tds = t.children![1].children![0].children!;
    expect(tds.map((c) => c.properties?.dataLabel)).toEqual(['증상', '원인', '해결']);
    expect(tds.map((c) => c.properties?.role)).toEqual(['cell', 'cell', 'cell']);
    expect(t.children![0].children![0].children!.every((c) => c.properties?.role === 'columnheader')).toBe(true);
  });

  it('짧은 셀만 있는 표·2열 표는 카드형으로 바꾸지 않는다(가로 스크롤만)', () => {
    const short = table(['항목', '상품 A', '상품 B'], [['총보수', '0.15%', '0.45%']]);
    expect(enhanceTable(short as never)).toBe(false);
    expect(short.properties?.className).toBeUndefined();
    const two = table(['항목', '내용'], [['설명', LONG]]);
    expect(enhanceTable(two as never)).toBe(false);
    // 그래도 셀 라벨은 붙는다
    expect(two.children![1].children![0].children![1].properties?.dataLabel).toBe('내용');
  });

  it('스크롤 래퍼로 감싸고, 셀 텍스트는 한 글자도 바꾸지 않는다', () => {
    const t = table(['증상', '원인', '해결'], [['합계가 다름', 'AI가 틀림', LONG]]);
    const before = allText(t);
    const out = transformTable(t as never) as N;
    expect(out.tagName).toBe('div');
    expect(out.properties?.className).toEqual(['table-scroll']);
    expect(out.properties?.role).toBe('region');
    expect(out.properties?.tabIndex).toBe(0);
    expect(out.properties?.ariaLabel).toBe('증상 · 원인 · 해결');
    expect(out.children![0].tagName).toBe('table');
    expect(allText(out)).toBe(before);
  });

  it('머리글이 없는 표도 깨지지 않는다', () => {
    const bare = el('table', [el('tr', [el('td', [txt('a')]), el('td', [txt('b')])])]);
    expect(enhanceTable(bare as never)).toBe(false);
    expect(regionLabel(bare as never)).toBe('table');
  });

  it('Sätteri hast 플러그인으로 table 만 골라 방문한다', () => {
    expect(rehypeTablesPlugin.name).toBe('auto-recipe-tables');
    expect(rehypeTablesPlugin.element.filter).toEqual(['table']);
  });

  it('astro.config 가 Astro 기본 처리기(Sätteri)에 플러그인만 더한다', () => {
    const cfg = read('astro.config.mjs');
    expect(cfg).toMatch(/processor:\s*satteri\(\{\s*hastPlugins:\s*\[rehypeTablesPlugin\]\s*\}\)/);
  });
});

describe('디자인 토큰 (src/styles/global.css)', () => {
  const css = read('src/styles/global.css');
  it.each([
    ['--color-canvas', '#f8f9fb'],
    ['--color-surface', '#ffffff'],
    ['--color-line', '#e2e6ec'],
    ['--color-ink', '#182230'],
    ['--color-muted', '#667085'],
    ['--color-primary', '#3458d4'],
    ['--color-subtle', '#f3f5f8'],
  ])('%s = %s', (name, value) => {
    expect(css).toMatch(new RegExp(`${name}:\\s*${value}\\b`, 'i'));
  });
  it('본문 16px · 행간 1.8 · 문단 16px', () => {
    expect(css).toMatch(/\.prose-kr \{\s*font-size: 1rem;\s*line-height: 1\.8;/);
    expect(css).toMatch(/\.prose-kr p \{\s*margin-block: 1rem;/);
  });
  it('설명형 표는 640px 이하에서 카드형으로 펼친다', () => {
    expect(css).toMatch(/@media \(max-width: 640px\) \{\s*\.prose-kr \.table-scroll:has\(> \.table--stack\)/);
    expect(css).toContain('content: attr(data-label)');
  });
  it('브라우저 theme-color 와 favicon.svg 도 Primary 색이다', () => {
    expect(read('src/layouts/BaseLayout.astro')).toContain('<meta name="theme-color" content="#3458d4" />');
    expect(read('public/favicon.svg')).toContain('fill="#3458d4"');
    expect(read('src/components/Header.astro')).toContain('fill="#3458d4"');
  });
  it('강한 그라데이션을 쓰지 않는다', () => {
    expect(css).not.toMatch(/linear-gradient|radial-gradient/);
  });
  it('목록 그리드는 모바일 1열 / 태블릿 2열 / PC 3열', () => {
    expect(css).toMatch(/\.card-list \{\s*display: grid;\s*gap: 1rem;\s*grid-template-columns: 1fr;/);
    expect(css).toMatch(/@media \(min-width: 640px\) \{\s*\.card-list \{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/);
    expect(css).toMatch(/@media \(min-width: 1024px\) \{\s*\.card-list \{\s*grid-template-columns: repeat\(3, minmax\(0, 1fr\)\);/);
  });
});

describe('목록 카드 밀도 (src/components/RecipeCard.astro)', () => {
  const card = read('src/components/RecipeCard.astro');
  const markup = card.slice(card.lastIndexOf('---') + 3);
  it('핵심 4요소: 주제 · 제목 · 한 줄 요약 · 소요시간/무료', () => {
    expect(markup).toContain('card__topic');
    expect(markup).toContain('card__title');
    expect(markup).toContain('card__summary');
    expect(markup).toContain('recipe.minutesTag');
    expect(markup).toContain('<CostBadge');
  });
  it('AI 서비스 나열·검수일·열람 무료 문구·난이도는 카드에서 뺐다', () => {
    expect(markup).not.toContain('toolLabel');
    expect(markup).not.toContain('cost.viewFree');
    expect(markup).not.toContain('reviewDate');
    expect(markup).not.toContain('<LevelBadge');
  });
  it('배지는 최대 2개(초안이면 소요시간 대신 초안 배지)', () => {
    const badges = (markup.match(/<ReviewBadge|tag--time|<CostBadge/g) ?? []).length;
    expect(badges).toBe(3);
    // ReviewBadge(초안) 와 소요시간은 서로 배타적이다
    expect(markup).toMatch(/\{draft && <ReviewBadge/);
    expect(markup).toMatch(/\{!draft && recipe\.estimatedMinutes &&/);
  });
});

describe('레시피 상세 3단 구조 (src/views/RecipeView.astro)', () => {
  const view = read('src/views/RecipeView.astro');
  const markup = view.slice(view.indexOf('<BaseLayout'));
  const pos = (s: string) => {
    const i = markup.indexOf(s);
    expect(i, s).toBeGreaterThan(-1);
    return i;
  };
  it('히어로(제목·요약·AI 복사) → 본문 → 실행 환경 및 비용 → 광고 순서다', () => {
    const order = ['class="exec-hero"', 'exec-hero__title', 'exec-hero__summary', '<AiPromptButton', 'data-recipe-body', 'id="run-env"', '<AdSlot'].map(pos);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
  it('월 유지비·필수 계정·PC 상시 가동(SpecBadges)·비용 상세·검수 정보는 하단 섹션에 있다', () => {
    const runEnv = pos('id="run-env"');
    const hero = pos('class="exec-hero"');
    const heroEnd = pos('</header>');
    for (const s of ['<SpecBadges', '<CostNotice', 'recipe.reviewInfo', 'recipe.updated']) {
      const i = pos(s);
      expect(i, s).toBeGreaterThan(runEnv);
      expect(i < hero || i > heroEnd, s).toBe(true);
    }
  });
  it('유료 레시피는 복사 버튼 바로 위에 비용 주의 표시를 둔다', () => {
    const paid = pos("access.tier === 'paid'");
    expect(paid).toBeLessThan(pos('<AiPromptButton'));
    expect(paid).toBeGreaterThan(pos('class="exec-hero"'));
  });
  it('데스크톱 우측 sticky 목차가 있다', () => {
    expect(markup).toContain('class="recipe-toc"');
    expect(read('src/styles/global.css')).toMatch(/@media \(min-width: 1280px\) \{[\s\S]*?\.recipe-toc \{\s*display: block;\s*position: sticky;/);
  });
  it('검수 완료가 아닌 글은 광고를 렌더하지 않는다(기존 규칙 유지)', () => {
    expect(markup).toContain('{verified && <AdSlot variant="recipe" slot="recipe-bottom" />}');
  });
});
