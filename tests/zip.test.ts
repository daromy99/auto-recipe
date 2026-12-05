import { describe, expect, it } from 'vitest';
import { crc32 as nodeCrc32 } from 'node:zlib';
import { buildZip, crc32 } from '../src/lib/zip';

/** 테스트용 최소 ZIP 해석기: 중앙 디렉터리를 읽어 이름·내용을 돌려준다. */
function readZip(zip: Uint8Array) {
  const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const eocd = zip.length - 22;
  expect(dv.getUint32(eocd, true)).toBe(0x06054b50);
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  const out: Record<string, { text: string; crc: number }> = {};
  for (let i = 0; i < count; i++) {
    expect(dv.getUint32(p, true)).toBe(0x02014b50);
    const crc = dv.getUint32(p + 16, true);
    const size = dv.getUint32(p + 24, true);
    const nameLen = dv.getUint16(p + 28, true);
    const lho = dv.getUint32(p + 42, true);
    const name = new TextDecoder().decode(zip.subarray(p + 46, p + 46 + nameLen));
    expect(dv.getUint32(lho, true)).toBe(0x04034b50);
    const lnLen = dv.getUint16(lho + 26, true);
    const start = lho + 30 + lnLen;
    out[name] = { text: new TextDecoder().decode(zip.subarray(start, start + size)), crc };
    p += 46 + nameLen;
  }
  return out;
}

describe('zip', () => {
  it('crc32 는 node:zlib 과 같다', () => {
    const b = new TextEncoder().encode('안녕하세요 hello 123');
    expect(crc32(b)).toBe(nodeCrc32(b));
    expect(crc32(new Uint8Array())).toBe(0);
  });
  it('한글 파일명·내용을 되읽을 수 있다', () => {
    const zip = buildZip([
      { name: 'README.txt', data: '읽어 보세요\n' },
      { name: 'skill/friendly-guide/SKILL.md', data: '---\nname: friendly-guide\n---\n' },
    ]);
    const r = readZip(zip);
    expect(Object.keys(r)).toEqual(['README.txt', 'skill/friendly-guide/SKILL.md']);
    expect(r['README.txt'].text).toBe('읽어 보세요\n');
    expect(r['README.txt'].crc).toBe(crc32(new TextEncoder().encode('읽어 보세요\n')));
  });
  it('같은 입력이면 같은 바이트', () => {
    const e = [{ name: 'a.txt', data: 'x' }];
    expect(Buffer.from(buildZip(e)).equals(Buffer.from(buildZip(e)))).toBe(true);
  });
  it('위험한 경로와 중복을 거부한다', () => {
    expect(() => buildZip([{ name: '../x', data: '' }])).toThrow();
    expect(() => buildZip([{ name: '/x', data: '' }])).toThrow();
    expect(() => buildZip([{ name: 'a\\b', data: '' }])).toThrow();
    expect(() => buildZip([{ name: 'a', data: '' }, { name: 'a', data: '' }])).toThrow();
  });
});
