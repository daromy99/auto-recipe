// 재발 방지: 마크다운을 HTML 로 렌더했을 때 본문에 굵게 기호 `**` 가 글자로 남으면 실패한다.
// (예: `**처방전(…)**이` 처럼 닫는 `**` 앞이 문장부호이고 뒤에 한글이 붙으면 CommonMark 가 굵게를 닫지 못한다.)
// 코드 블록(<pre>·<code>) 안의 원문 마크다운은 일부러 그대로 두는 것이라 검사에서 뺀다.
// 빌드 산출물 전체(dist) 검사는 `npm run check:render`(scripts/check-literal-bold.ts)가 맡는다.
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { markdownToHtml } from 'satteri';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const bodyOf = (raw: string) => raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
const render = (md: string) => (markdownToHtml(md, {}) as { html: string }).html;

/** 렌더된 HTML 에서 코드 블록·스크립트·스타일을 뺀 화면 본문 글자만 꺼낸다. */
function visibleTexts(html: string): string[] {
  const stripped = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code[\s\S]*?<\/code>/gi, ' ');
  return [...stripped.matchAll(/>([^<>]*)</g)].map((m) => m[1]);
}

const RECIPES = ['src/content/recipes', 'src/content/recipes-en'].flatMap((dir) =>
  readdirSync(join(ROOT, dir))
    .filter((f) => f.endsWith('.md'))
    .map((f) => `${dir}/${f}`),
);

describe('마크다운 굵게 렌더링', () => {
  it('레시피가 있다', () => {
    expect(RECIPES.length).toBeGreaterThan(0);
  });

  it.each(RECIPES)('%s: 본문에 ** 가 글자로 남지 않는다', (file) => {
    const html = render(bodyOf(readFileSync(join(ROOT, file), 'utf8')));
    const bad = visibleTexts(html).filter((t) => t.includes('**'));
    expect(bad).toEqual([]);
  });
});
