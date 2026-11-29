import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');

function walk(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, exts));
    else if (exts.some((e) => name.endsWith(e))) out.push(p);
  }
  return out;
}

describe('branding', () => {
  it("src 와 public/**/*.svg 에 '한국형' 표현이 없다", () => {
    const files = [...walk(join(ROOT, 'src'), ['.astro', '.ts', '.json']), ...walk(join(ROOT, 'public'), ['.svg'])];
    expect(files.length).toBeGreaterThan(0);
    const hits = files.filter((f) => readFileSync(f, 'utf-8').includes('한국형'));
    expect(hits).toEqual([]);
  });
});
