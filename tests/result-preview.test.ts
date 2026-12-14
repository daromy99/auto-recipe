import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { RESULT_PREVIEWS, homePreviews, previewContent, previewFor } from '../src/data/result-previews';

const ROOT = resolve(__dirname, '..');
const koDir = join(ROOT, 'src/content/recipes');
const enDir = join(ROOT, 'src/content/recipes-en');

describe('result-previews 데이터', () => {
  it('슬러그가 겹치지 않는다', () => {
    const slugs = RESULT_PREVIEWS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  for (const spec of RESULT_PREVIEWS) {
    it(`${spec.slug}: 레시피 원문이 있고 모양이 맞는다`, () => {
      expect(existsSync(join(koDir, `${spec.slug}.md`))).toBe(true);
      expect(spec.ko.caption.length).toBeGreaterThan(0);
      expect(spec.ko.title.length).toBeGreaterThan(0);
      if (spec.kind === 'table') expect(spec.ko.table?.rows.length).toBeGreaterThan(0);
      if (spec.kind === 'calendar') expect(spec.ko.calendar?.cells.length).toBe(spec.ko.calendar?.dow.length);
      if (spec.kind === 'alert') expect(spec.ko.alert?.items.length).toBeGreaterThan(0);
      if (spec.kind === 'draft') expect(spec.ko.draft?.items.length).toBeGreaterThan(0);
    });

    it(`${spec.slug}: 영어 콘텐츠는 같은 모양이고 영어 가이드가 있을 때만`, () => {
      if (!spec.en) return;
      expect(existsSync(join(enDir, `${spec.slug}.md`))).toBe(true);
      expect(spec.en.title.length).toBeGreaterThan(0);
      if (spec.kind === 'table') {
        expect(spec.en.table?.columns.length).toBe(spec.ko.table?.columns.length);
        expect(spec.en.table?.rows.length).toBe(spec.ko.table?.rows.length);
      }
      if (spec.kind === 'draft') expect(spec.en.draft?.items.length).toBe(spec.ko.draft?.items.length);
    });
  }

  it('표 미리보기는 모든 행의 열 수가 같다', () => {
    for (const spec of RESULT_PREVIEWS) {
      if (spec.kind !== 'table') continue;
      const cols = spec.ko.table!.columns.length;
      for (const row of spec.ko.table!.rows) expect(row.length).toBe(cols);
    }
  });
});

describe('previewFor / homePreviews', () => {
  it('등록된 슬러그만 찾는다', () => {
    expect(previewFor('ai-household-budget-table')?.kind).toBe('table');
    expect(previewFor('no-such-recipe')).toBeUndefined();
  });

  it('홈은 한국어·영어 모두 3개를 고른다', () => {
    expect(homePreviews('ko')).toHaveLength(3);
    expect(homePreviews('en')).toHaveLength(3);
    for (const p of homePreviews('en')) expect(p.en).toBeTruthy();
  });

  it('영어 콘텐츠가 없으면 한국어로 대신한다', () => {
    const spec = previewFor('rss-gemini-telegram-digest')!;
    expect(previewContent(spec, 'en').content).toBe(spec.ko);
    expect(previewContent(previewFor('ai-weekly-plan-table')!, 'en').content.title).toBe('This week');
  });
});
