// 빌드 결과(dist)의 텍스트 파일에 깨진 문자(U+FFFD)가 없는지 검사한다.
//   npm run build && npm run check:encoding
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

const files = walk(DIST).filter((f) => /\.(html|xml|json|txt|js|css)$/.test(f));
let html = 0;
let bad = 0;
for (const f of files) {
  if (f.endsWith('.html')) html++;
  const count = readFileSync(f, 'utf8').split('�').length - 1;
  if (count > 0) {
    bad++;
    console.error(`${relative(DIST, f)}: ${count}건`);
  }
}
if (bad > 0) {
  console.error(`U+FFFD 가 있는 파일 ${bad}개`);
  process.exit(1);
}
console.log(`빌드 HTML ${html}개 포함 텍스트 파일 ${files.length}개 검사 — U+FFFD 0건`);
