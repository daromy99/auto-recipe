// 빌드 결과(dist)의 HTML 본문에 굵게 표시 기호 `**` 가 글자 그대로 남았는지 검사한다.
//   npm run build && npm run check:render
// CommonMark 는 `**처방전(…)**이` 처럼 닫는 `**` 앞이 문장부호이고 뒤에 한글이 붙으면
// 굵게를 닫지 못해 `**` 를 글자로 보여 준다. 코드 블록(<pre>·<code>) 안의 원문 마크다운은
// 일부러 남기는 것이라 검사에서 뺀다.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const DIST = resolve(process.argv[2] ?? 'dist');
if (!existsSync(DIST)) {
  console.error(`dist 폴더가 없습니다: ${DIST} (먼저 npm run build)`);
  process.exit(2);
}

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

/** HTML 에서 코드 블록·스크립트·스타일·주석을 뺀 '화면에 보이는 본문 글자'만 꺼낸다. */
function visibleTexts(html: string): string[] {
  const stripped = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code[\s\S]*?<\/code>/gi, ' ');
  return [...stripped.matchAll(/>([^<>]*)</g)].map((m) => m[1]);
}

const files = walk(DIST).filter((f) => f.endsWith('.html'));
let hits = 0;
let filesWithHits = 0;
for (const f of files) {
  const bad = visibleTexts(readFileSync(f, 'utf8')).filter((t) => t.includes('**'));
  if (bad.length === 0) continue;
  filesWithHits++;
  hits += bad.length;
  for (const t of bad) {
    const text = t.replace(/\s+/g, ' ').trim();
    console.error(`${relative(DIST, f)}: ${text.length > 160 ? `${text.slice(0, 160)}…` : text}`);
  }
}
if (hits > 0) {
  console.error(`\n본문에 ** 가 글자로 남은 곳 ${hits}건 (${filesWithHits}개 파일)`);
  process.exit(1);
}
console.log(`빌드 HTML ${files.length}개 검사 — 본문에 남은 ** 0건`);
