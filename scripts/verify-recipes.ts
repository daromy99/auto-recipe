// 레시피 자동 품질 게이트 CLI. 로직은 scripts/lib/** 에 있다.
//   npm run verify:recipes -- --offline            기계 검증만(네트워크 없음). 실패 시 exit 1
//   npm run verify:recipes                          기계 + 링크 + AI. verified 레시피가 실패하면 exit 1
//   npm run verify:recipes -- --promote [slug...]   위 검사 후 통과한 draft 를 verified 로 승격
//   --report <path>                                 마크다운 보고서를 파일로도 저장
import { appendFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { todayKST } from '../src/lib/date';
import { createGemini } from './ai/gemini';
import { parseCache, serializeCache } from './lib/cache';
import { verifyRecipe, type PipelineContext, type RecipeReport } from './lib/pipeline';
import { promoteSource } from './lib/promote';
import { renderDetails, renderMarkdown, renderTable } from './lib/report';

const ROOT = process.cwd();
const RECIPES_DIR = join(ROOT, 'src/content/recipes');
const CACHE_PATH = join(ROOT, 'src/data/verify-cache.json');

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const reportIdx = args.indexOf('--report');
const reportPath = reportIdx >= 0 ? args[reportIdx + 1] : undefined;
const slugArgs = args.filter((a, i) => !a.startsWith('--') && !(reportIdx >= 0 && i === reportIdx + 1));

const offline = flag('--offline');
const promote = flag('--promote');
if (offline && promote) {
  console.error('--offline 과 --promote 는 함께 쓸 수 없습니다 (승격에는 링크·AI 검수가 필요합니다).');
  process.exit(2);
}

async function main() {
  const all = readdirSync(RECIPES_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => basename(f, '.md'))
    .sort();
  const unknown = slugArgs.filter((s) => !all.includes(s));
  if (unknown.length) {
    console.error(`알 수 없는 slug: ${unknown.join(', ')}`);
    process.exit(2);
  }
  const slugs = slugArgs.length ? slugArgs : all;

  let cache = {};
  try {
    cache = parseCache(readFileSync(CACHE_PATH, 'utf8'));
  } catch {
    cache = {};
  }

  const apiKey = process.env.GEMINI_API_KEY;
  const ctx: PipelineContext = {
    mode: offline ? 'offline' : 'online',
    gemini: !offline && apiKey ? createGemini({ apiKey }) : null,
    cache,
    now: () => new Date(),
    state: { quotaStopped: false, cacheDirty: false },
  };

  const reports: RecipeReport[] = [];
  const today = todayKST();
  for (const slug of slugs) {
    const file = join(RECIPES_DIR, `${slug}.md`);
    const text = readFileSync(file, 'utf8');
    const report = await verifyRecipe(slug, text, ctx);
    if (promote && report.status === 'draft' && report.verdict === 'pass') {
      writeFileSync(file, promoteSource(text, today));
      report.promoted = true;
    }
    reports.push(report);
  }

  if (ctx.state.cacheDirty) writeFileSync(CACHE_PATH, serializeCache(ctx.cache));

  console.log(renderTable(reports));
  const details = renderDetails(reports);
  if (details.length) console.log(`\n${details.join('\n')}`);
  if (ctx.state.quotaStopped) console.log('\nGemini 쿼터 한도에 도달해 남은 레시피의 AI 검수를 건너뛰었습니다.');

  const regressions = reports.filter((r) => r.status === 'verified' && r.verdict === 'fail');
  if (regressions.length) console.log(`\n주의: verified 레시피가 검증에 실패했습니다 (자동 강등하지 않음): ${regressions.map((r) => r.slug).join(', ')}`);
  const promoted = reports.filter((r) => r.promoted);
  if (promoted.length) console.log(`\n승격됨 (verifiedAt: ${today}): ${promoted.map((r) => r.slug).join(', ')}`);

  const md = renderMarkdown(reports, { mode: offline ? 'offline' : promote ? 'promote' : 'check', date: today });
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);
  if (reportPath) writeFileSync(reportPath, md);

  // offline: 하나라도 실패하면 실패. 그 외: 이미 verified 인 레시피가 실패할 때만 실패.
  const failed = offline ? reports.some((r) => r.verdict === 'fail') : regressions.length > 0;
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error((e as Error).message);
  process.exit(2);
});
