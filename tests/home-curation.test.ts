import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseFrontmatter } from '../src/lib/frontmatter';
import { HOME_PICKS } from '../src/data/home-curation';

const DIR = join(process.cwd(), 'src/content/recipes');
const TOOL_SETUP = ['android-gdrive-obsidian-sync', 'gmail-receipts-apps-script-sheet', 'macrodroid-card-alert-gmail'];

describe('홈 추천 편집 목록', () => {
  it('4편이고 중복이 없다', () => {
    expect(HOME_PICKS).toHaveLength(4);
    expect(new Set(HOME_PICKS).size).toBe(4);
  });
  for (const slug of HOME_PICKS) {
    it(`${slug}: 실제 입문 가이드(verified)이다`, () => {
      const file = join(DIR, `${slug}.md`);
      expect(existsSync(file)).toBe(true);
      const fm = parseFrontmatter(readFileSync(file, 'utf8')) as Record<string, unknown>;
      expect(fm.track).toBe('beginner');
      expect(fm.reviewStatus).toBe('verified');
    });
  }
  it('도구 세팅 계열 글은 홈 추천에 없다', () => {
    for (const slug of TOOL_SETUP) expect((HOME_PICKS as readonly string[]).includes(slug)).toBe(false);
  });
  it('영어 홈에서도 3편 이상 보인다(영어 가이드가 있는 추천)', () => {
    const EN = join(process.cwd(), 'src/content/recipes-en');
    const withEn = HOME_PICKS.filter((slug) => existsSync(join(EN, `${slug}.md`)));
    expect(withEn.length).toBeGreaterThanOrEqual(3);
  });
});
