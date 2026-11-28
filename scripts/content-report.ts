// 레시피 frontmatter 를 집계해 칩별 개수·빈 칩·검수 현황을 출력한다. (npm run content:report)
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseFrontmatter } from '../src/lib/frontmatter';
import { RecipeSchema } from '../src/lib/schema';
import { countByChip } from '../src/lib/filter';
import { GOALS, GOAL_LABELS, LEVELS, LEVEL_LABELS, TOOLS, TOOL_LABELS } from '../src/lib/taxonomy';

const dir = join(process.cwd(), 'src/content/recipes');
const files = readdirSync(dir).filter((f) => f.endsWith('.md'));

const recipes: Array<ReturnType<typeof RecipeSchema.parse> & { slug: string }> = [];
let invalid = 0;
for (const f of files) {
  const parsed = RecipeSchema.safeParse(parseFrontmatter(readFileSync(join(dir, f), 'utf8')));
  if (parsed.success) recipes.push({ ...parsed.data, slug: f.replace(/\.md$/, '') });
  else {
    invalid++;
    console.error(`[invalid] ${f}: ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  }
}

const counts = countByChip(recipes);
const zero: string[] = [];

function table(title: string, keys: readonly string[], labels: Record<string, string>, group: 'tools' | 'levels' | 'goals') {
  console.log(`\n[${title}]`);
  for (const k of keys) {
    const n = counts[group][k];
    if (n === 0) zero.push(`${title}:${k}`);
    console.log(`  ${k.padEnd(20)} ${String(n).padStart(3)}  ${labels[k]}${n === 0 ? '  <- 빈 칩' : ''}`);
  }
}

console.log(`레시피 ${recipes.length}개 (스키마 오류 ${invalid}개)`);
table('도구', TOOLS, TOOL_LABELS, 'tools');
table('난이도', LEVELS, LEVEL_LABELS, 'levels');
table('목적', GOALS, GOAL_LABELS, 'goals');

const byStatus = { draft: 0, verified: 0 };
for (const r of recipes) byStatus[r.reviewStatus]++;
console.log(`\n[검수 현황] verified ${byStatus.verified} / draft ${byStatus.draft}`);
console.log(`[빈 칩] ${zero.length ? zero.join(', ') : '없음'}`);
if (invalid) process.exitCode = 1;
