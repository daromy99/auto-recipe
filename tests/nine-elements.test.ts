import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RecipeSchema } from '../src/lib/schema';
import { checkSections, extractH2, NINE_ELEMENT_SECTIONS, parseRecipe, REQUIRED_SECTIONS } from '../scripts/lib/recipe';

const dir = join(process.cwd(), 'src/content/recipes');
const recipes = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const slug = f.replace(/\.md$/, '');
    const parsed = parseRecipe(readFileSync(join(dir, f), 'utf8'));
    return { slug, fm: parsed.frontmatter as Record<string, any>, body: parsed.body };
  });
const slugs = new Set(recipes.map((r) => r.slug));
const nine = recipes.filter((r) => r.fm.template === 'nine');
const NINE_FIELDS = ['template', 'problem', 'outcome', 'privacyTip', 'limits', 'relatedSlugs'];

describe('9요소 템플릿 레시피', () => {
  it('신규 5편이 template: nine 이다', () => {
    expect(nine.map((r) => r.slug).sort()).toEqual([
      'annual-goal-2027-monthly-action-plan',
      'card-spending-ratio-check-2026',
      'household-budget-2027-12-month-plan',
      'yearend-tax-2026-missed-deduction-checklist',
      'yearend-tax-2026-what-changed',
    ]);
  });

  for (const r of nine) {
    it(`${r.slug}: 9개 섹션을 순서대로 갖고 필수 필드가 있다`, () => {
      expect(checkSections(r.body)).toEqual([]);
      const h2 = extractH2(r.body);
      const idx = NINE_ELEMENT_SECTIONS.map((s) => h2.findIndex((h) => h === s || h.startsWith(`${s} `)));
      expect(idx.every((i) => i >= 0)).toBe(true);
      expect([...idx].sort((a, b) => a - b)).toEqual(idx);
      expect(RecipeSchema.safeParse(r.fm).success).toBe(true);
      for (const k of ['problem', 'outcome', 'privacyTip', 'limits']) expect(r.fm[k], `${r.slug}.${k}`).toBeTruthy();
      expect(r.fm.reviewStatus).toBe('draft');
      expect(r.fm.verifiedAt).toBeUndefined();
      expect(r.fm.reviewApproved).toBeUndefined();
    });

    it(`${r.slug}: relatedSlugs 는 실제 레시피 slug 이고 ⑨에 링크가 있다`, () => {
      expect(r.fm.relatedSlugs.length).toBeGreaterThanOrEqual(2);
      for (const s of r.fm.relatedSlugs) {
        expect(slugs.has(s), `${r.slug} → ${s}`).toBe(true);
        expect(r.body, `⑨ 링크 ${s}`).toContain(`/guides/${s}`);
      }
    });
  }
});

describe('기존 레시피 호환', () => {
  const legacy = recipes.filter((r) => r.fm.template === undefined);
  it('template 없는 레시피는 스키마를 통과하고 9요소 필드가 없다', () => {
    expect(legacy).toHaveLength(31);
    for (const r of legacy) {
      expect(RecipeSchema.safeParse(r.fm).success, r.slug).toBe(true);
      for (const k of NINE_FIELDS) expect(r.fm[k], `${r.slug}.${k}`).toBeUndefined();
    }
  });
});

describe('checkSections 두 형식', () => {
  const nineBody = NINE_ELEMENT_SECTIONS.map((s) => `## ${s}\n\n내용\n`).join('\n');
  const sevenBody = REQUIRED_SECTIONS.map((s) => `## ${s}\n\n내용\n`).join('\n');
  it('9요소 형식을 검사한다', () => {
    expect(checkSections(nineBody)).toEqual([]);
    expect(checkSections(nineBody.replace('## ④ 개인정보 보호 팁', '## 팁'))[0].message).toContain('④');
  });
  it('기존 7개 형식도 검사한다', () => {
    expect(checkSections(sevenBody)).toEqual([]);
    expect(checkSections(sevenBody.replace('## ⑦ 비용', '## 비용'))).toHaveLength(1);
  });
});
