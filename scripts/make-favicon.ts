// public/favicon.svg 로 public/favicon.ico(16·32·48px, 32비트 PNG 항목)를 다시 만든다.
// 로고 색을 바꾸면 SVG 를 고친 뒤 `npm run favicon` 을 돌린다. tests/branding.test.ts 가 ICO 구조를 검사한다.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SIZES = [16, 32, 48];
const svg = readFileSync(join(ROOT, 'public/favicon.svg'));

const pngs = await Promise.all(SIZES.map((s) => sharp(svg, { density: 384 }).resize(s, s).png().toBuffer()));

// ICONDIR(6바이트) + ICONDIRENTRY(16바이트 × n) + PNG 데이터
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(SIZES.length, 4);
let offset = 6 + 16 * SIZES.length;
const entries = SIZES.map((s, i) => {
  const e = Buffer.alloc(16);
  e.writeUInt8(s, 0); // width
  e.writeUInt8(s, 1); // height
  e.writeUInt8(0, 2); // palette
  e.writeUInt8(0, 3); // reserved
  e.writeUInt16LE(1, 4); // color planes
  e.writeUInt16LE(32, 6); // bits per pixel
  e.writeUInt32LE(pngs[i].length, 8);
  e.writeUInt32LE(offset, 12);
  offset += pngs[i].length;
  return e;
});
writeFileSync(join(ROOT, 'public/favicon.ico'), Buffer.concat([header, ...entries, ...pngs]));
console.log(`public/favicon.ico: ${SIZES.join('/')}px, ${offset} bytes`);
