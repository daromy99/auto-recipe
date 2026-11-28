// OG 기본 이미지 생성: SVG 템플릿 → PNG (sharp). 결과물은 public/og/ 에 커밋한다.
// 사용: npx tsx scripts/make-og.ts   (한글 폰트가 설치된 환경에서 실행)
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const OUT = join(resolve(dirname(fileURLToPath(import.meta.url)), '..'), 'public/og');
mkdirSync(OUT, { recursive: true });

const items: Array<[string, string, string, string]> = [
  ['default', '한국형 AI 자동화 레시피', '복붙으로 돌리는 설정 · 무료 툴 2종', '#0f766e'],
];

const FONT = 'Malgun Gothic, Apple SD Gothic Neo, Noto Sans CJK KR, sans-serif';

for (const [name, title, sub, color] of items) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${color}"/>
  <rect x="860" y="145" width="260" height="260" rx="56" fill="#fff" fill-opacity=".14"/>
  <path d="M930 235 L890 275 L930 315 M1050 235 L1090 275 L1050 315" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,55)"/>
  <path d="M1005 225 L975 365" stroke="#fcd34d" stroke-width="16" stroke-linecap="round"/>
  <text x="80" y="230" font-family="${FONT}" font-size="30" font-weight="700" fill="#fff" fill-opacity=".85">오토레시피</text>
  <text x="80" y="330" font-family="${FONT}" font-size="68" font-weight="800" fill="#fff">${title}</text>
  <text x="80" y="410" font-family="${FONT}" font-size="34" fill="#fff" fill-opacity=".9">${sub}</text>
  <text x="80" y="560" font-family="${FONT}" font-size="24" fill="#fff" fill-opacity=".75">Claude Code · Gemini · GitHub Actions · Cloudflare</text>
</svg>`;
  writeFileSync(join(OUT, `${name}.svg`), svg);
  await sharp(Buffer.from(svg)).png().toFile(join(OUT, `${name}.png`));
  console.log('og', name);
}
