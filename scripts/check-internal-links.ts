// 빌드 결과(dist)의 내부 링크·이미지·다운로드·#앵커가 실제로 있는지 검사한다.
//   npm run build && npm run check:links
// 정적 파일 규칙(Cloudflare Workers Static Assets, html_handling 기본값)을 따른다:
//   /a → a.html 또는 a/index.html, /_redirects 의 원본 주소는 존재하는 것으로 본다.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const DIST = resolve(process.argv[2] ?? 'dist');
if (!existsSync(DIST)) {
  console.error(`dist 폴더가 없습니다: ${DIST} (먼저 npm run build)`);
  process.exit(2);
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const redirectSources = new Set<string>();
const redirectsFile = join(DIST, '_redirects');
if (existsSync(redirectsFile)) {
  for (const line of readFileSync(redirectsFile, 'utf8').split('\n')) {
    const src = line.trim().split(/\s+/)[0];
    if (src && src.startsWith('/')) redirectSources.add(src);
  }
}

function resolveTarget(pathname: string): string | null {
  const p = decodeURIComponent(pathname);
  const candidates = [p, `${p}.html`, join(p, 'index.html')];
  for (const c of candidates) {
    const f = join(DIST, c);
    if (existsSync(f) && statSync(f).isFile()) return f;
  }
  return null;
}

const idCache = new Map<string, Set<string>>();
function idsOf(file: string): Set<string> {
  let s = idCache.get(file);
  if (!s) {
    s = new Set([...readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    idCache.set(file, s);
  }
  return s;
}

const problems: string[] = [];
let checked = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const page = '/' + relative(DIST, file).replaceAll('\\', '/');
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const raw = m[1];
    if (!raw.startsWith('/') || raw.startsWith('//')) continue; // 외부·mailto·#앵커만
    const u = new URL(raw, 'https://x.test');
    if (u.pathname.startsWith('/api/')) continue; // Worker 가 응답한다
    checked++;
    const target = resolveTarget(u.pathname);
    if (!target) {
      if (!redirectSources.has(u.pathname)) problems.push(`${page}: ${raw} → 대상 없음`);
      continue;
    }
    if (u.hash && target.endsWith('.html') && !idsOf(target).has(decodeURIComponent(u.hash.slice(1)))) {
      problems.push(`${page}: ${raw} → #${u.hash.slice(1)} 앵커 없음`);
    }
  }
  // 같은 페이지 안 앵커
  for (const m of html.matchAll(/\shref="#([^"]+)"/g)) {
    checked++;
    if (m[1] !== '' && !idsOf(file).has(m[1])) problems.push(`${page}: #${m[1]} 앵커 없음`);
  }
}

console.log(`HTML ${htmlFiles.length}개, 내부 링크 ${checked}개 검사`);
if (problems.length) {
  console.error(`문제 ${problems.length}건:`);
  for (const p of [...new Set(problems)]) console.error(`  - ${p}`);
  process.exit(1);
}
console.log('내부 링크 이상 없음');
