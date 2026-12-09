import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// llms.txt 는 화면에 안내·복사 버튼으로 내놓지 않는다(파일 자체는 /llms.txt 로만 제공).
describe('화면에 llms.txt 안내가 없다', () => {
  const uiFiles = [...walk(join(ROOT, 'src/views')), ...walk(join(ROOT, 'src/components')), ...walk(join(ROOT, 'src/scripts')), join(ROOT, 'src/i18n/ui.ts')];
  it('views·components·scripts·i18n 에 llms 문구가 없다', () => {
    const hits = uiFiles.filter((f) => /llms/i.test(readFileSync(f, 'utf8')));
    expect(hits).toEqual([]);
  });
  it("어떤 화면에도 '/about#ai' 링크가 남아 있지 않다", () => {
    const hits = [...walk(join(ROOT, 'src/pages')), ...uiFiles].filter((f) => readFileSync(f, 'utf8').includes('about#ai'));
    expect(hits).toEqual([]);
  });
});
