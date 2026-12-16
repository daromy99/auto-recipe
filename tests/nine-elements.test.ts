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

describe('인코딩 깨짐 검사', () => {
  it('레시피 파일에 대체 문자(U+FFFD)가 없다', () => {
    for (const sub of ['recipes', 'recipes-en']) {
      const d = join(process.cwd(), 'src/content', sub);
      for (const f of readdirSync(d).filter((n) => n.endsWith('.md'))) {
        const raw = readFileSync(join(d, f), 'utf8');
        expect(raw.includes('\ufffd'), `${sub}/${f} 에 깨진 문자(U+FFFD)가 있습니다`).toBe(false);
      }
    }
  });
});

describe('뮤즈 검수 반영(2026-12-17)', () => {
  const text = (slug: string) => readFileSync(join(dir, `${slug}.md`), 'utf8');

  it('연말정산 1·3번: 예체능 학원비 기준일·교육비납입증명서, 2017년생 제외, 고향사랑기부금 공제율', () => {
    for (const slug of ['yearend-tax-2026-missed-deduction-checklist', 'yearend-tax-2026-what-changed']) {
      const t = text(slug);
      expect(t, `${slug}: 12월 31일 기준`).toContain('12월 31일');
      expect(t, `${slug}: 교육비납입증명서`).toContain('교육비납입증명서');
      expect(t, `${slug}: 기본공제 대상 아이`).toContain('기본공제 대상 아이');
      expect(t, `${slug}: 2026-01-01 기준 6세 이하`).toContain('2026-01-01');
      expect(t, `${slug}: 인적공제 별도`).toContain('인적공제');
      expect(t, `${slug}: 2017년생 제외`).toContain('2017년생');
      expect(t, `${slug}: 주말부부 총급여 8,000만원`).toContain('총급여 8,000만원');
      expect(t, `${slug}: 결혼세액공제 50만원`).toMatch(/50만원/);
      expect(t, `${slug}: 생애 1회`).toContain('생애 1회');
      expect(t, `${slug}: 고향사랑기부금 110분의 100`).toContain('110분의 100');
      expect(t, `${slug}: 고향사랑기부금 20만원 초과 15%`).toContain('20만원 초과');
    }
  });

  it('카드 비율 2번: 부분집합 입력·min 구조·비율 산수', () => {
    const t = text('card-spending-ratio-check-2026');
    expect(t).toContain('부분집합');
    expect(t).toContain('작은 금액(min)');
    expect(t).toContain('| 신용카드 | 1,000만원 | 50% |');
    expect(t).toContain('| 체크카드 | 800만원 | 40% |');
    expect(t).toContain('| 현금영수증 | 200만원 | 10% |');
    expect(t).not.toContain('70%');
  });

  it('가계부 4번: 누적 잔액 열·큰 지출 제외·저축 목표 조정', () => {
    const t = text('household-budget-2027-12-month-plan');
    expect(t).toContain('누적 잔액');
    expect(t).toContain('큰 지출을 뺀');
    expect(t).toContain('저축 목표를 낮추는');
  });

  it('연간 목표 5번: 월 총합 시간·주간 체크 전체 3개 이하·완료 기준/쉬는 주간/바쁜 달 입력', () => {
    const t = text('annual-goal-2027-monthly-action-plan');
    expect(t).toContain('월 총합 시간');
    expect(t).toContain('모든 목표를 합쳐 전체 3개 이하');
    expect(t).toContain('목표별 완료 기준');
    expect(t).toContain('쉬는 주간');
    expect(t).toContain('바쁜 달');
    expect(t).toContain('1월 8시간');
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
