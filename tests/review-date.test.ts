import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { reviewDateLabel } from '../src/lib/review-date';

const RECIPES = join(process.cwd(), 'src/content/recipes');

/** frontmatter 만 읽어 카드에 쓰는 최소 정보를 만든다. */
function beginnerFrontmatter(): Array<{ slug: string; reviewStatus: string; verifiedAt?: string }> {
  return readdirSync(RECIPES)
    .filter((f) => f.endsWith('.md'))
    .flatMap((f) => {
      const raw = readFileSync(join(RECIPES, f), 'utf8');
      const fm = raw.split('---')[1] ?? '';
      if (!/^track:\s*beginner\s*$/m.test(fm)) return [];
      const pick = (key: string) => new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, 'm').exec(fm)?.[1] ?? '';
      return [{ slug: f.replace(/\.md$/, ''), reviewStatus: pick('reviewStatus'), verifiedAt: pick('verifiedAt') || undefined }];
    });
}

describe('reviewDateLabel — 카드의 검수일은 frontmatter 값만 쓴다', () => {
  it('verified 는 verifiedAt 을 점 표기로 적는다', () => {
    expect(reviewDateLabel({ reviewStatus: 'verified', verifiedAt: '2026-12-10' })).toBe('검수일 2026.12.10');
    expect(reviewDateLabel({ reviewStatus: 'verified', verifiedAt: '2026-12-05' }, 'en')).toBe('Review date 2026.12.05');
  });

  it('초안은 날짜를 만들지 않고 검수 전이라고 적는다', () => {
    expect(reviewDateLabel({ reviewStatus: 'draft' })).toBe('검수 전');
    // 예전 검수일이 남아 있어도 초안이면 날짜를 보여 주지 않는다.
    expect(reviewDateLabel({ reviewStatus: 'draft', verifiedAt: '2026-12-10' })).toBe('검수 전');
    expect(reviewDateLabel({ reviewStatus: 'draft' }, 'en')).toBe('Not reviewed yet');
  });

  it('실제 입문 가이드의 검수일은 모두 frontmatter 와 일치한다', () => {
    const guides = beginnerFrontmatter();
    expect(guides.length).toBeGreaterThan(0);
    for (const guide of guides) {
      const label = reviewDateLabel({ reviewStatus: guide.reviewStatus === 'verified' ? 'verified' : 'draft', verifiedAt: guide.verifiedAt });
      if (guide.reviewStatus === 'verified') {
        expect(guide.verifiedAt).toBeTruthy();
        expect(label).toBe(`검수일 ${guide.verifiedAt!.replaceAll('-', '.')}`);
      } else {
        expect(label).toBe('검수 전');
      }
    }
  });
});
