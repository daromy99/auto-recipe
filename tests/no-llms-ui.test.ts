import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// llms.txt 는 운영자 지시로 완전히 제거했다: 라우트·<head> 링크·화면 안내가 모두 없어야 한다.
describe('llms.txt 가 없다', () => {
  it('/llms.txt 라우트와 생성 로직이 없다', () => {
    expect(existsSync(join(ROOT, 'src/pages/llms.txt.ts'))).toBe(false);
    expect(existsSync(join(ROOT, 'src/lib/llms.ts'))).toBe(false);
  });
  it('BaseLayout <head> 에 llms 링크가 없다', () => {
    expect(readFileSync(join(ROOT, 'src/layouts/BaseLayout.astro'), 'utf8')).not.toMatch(/llms/i);
  });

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
