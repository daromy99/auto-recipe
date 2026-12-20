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

describe('파비콘', () => {
  // 네이버 서치어드바이저 사이트 진단은 <link rel="icon"> 과 무관하게 /favicon.ico 를 직접 요청한다.
  // 이전에는 public/favicon.svg 만 있어 /favicon.ico 가 404 로 잡혔다 (2026-12-20).
  const ico = readFileSync(join(ROOT, 'public', 'favicon.ico'));

  it('public/favicon.ico 는 16·32·48 멀티사이즈 ICO 다', () => {
    expect(ico.readUInt16LE(0), 'reserved').toBe(0);
    expect(ico.readUInt16LE(2), 'type=icon').toBe(1);
    const count = ico.readUInt16LE(4);
    expect(count).toBe(3);
    const sizes: string[] = [];
    for (let i = 0; i < count; i += 1) {
      const off = 6 + i * 16;
      const width = ico.readUInt8(off);
      const height = ico.readUInt8(off + 1);
      const bpp = ico.readUInt16LE(off + 6);
      const bytes = ico.readUInt32LE(off + 8);
      const dataOff = ico.readUInt32LE(off + 12);
      expect(bpp, '32-bit').toBe(32);
      expect(dataOff + bytes, '파일 범위 안').toBeLessThanOrEqual(ico.length);
      expect(ico.subarray(dataOff, dataOff + 4).toString('hex'), 'PNG 서명').toBe('89504e47');
      sizes.push(`${width}x${height}`);
    }
    expect(sizes.sort()).toEqual(['16x16', '32x32', '48x48']);
  });

  it('head 가 /favicon.ico 와 /favicon.svg 를 모두 가리킨다', () => {
    const layout = readFileSync(join(ROOT, 'src/layouts/BaseLayout.astro'), 'utf8');
    expect(layout).toContain('<link rel="icon" href="/favicon.ico" sizes="any" />');
    expect(layout).toContain('<link rel="icon" href="/favicon.svg" type="image/svg+xml" />');
  });
});
