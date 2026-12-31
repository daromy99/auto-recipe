import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseFrontmatter } from '../src/lib/frontmatter';
import { TOPICS } from '../src/lib/taxonomy';

function load(dir: string) {
  const base = join(process.cwd(), dir);
  return readdirSync(base)
    .filter((f) => f.endsWith('.md'))
    .map((f) => ({ slug: f.replace(/\.md$/, ''), fm: parseFrontmatter(readFileSync(join(base, f), 'utf8')) as Record<string, any> }));
}

const ko = load('src/content/recipes');
const en = load('src/content/recipes-en');

function countTopics(list: typeof ko) {
  const counts: Record<string, number> = Object.fromEntries(TOPICS.map((t) => [t, 0]));
  for (const r of list) for (const t of new Set<string>(r.fm.topics)) counts[t]++;
  return counts;
}

describe('주제(topics) 매핑', () => {
  it('모든 편에 topics 가 있고 값이 TOPICS 안에 있다', () => {
    for (const r of [...ko, ...en]) {
      expect(Array.isArray(r.fm.topics) && r.fm.topics.length > 0, `${r.slug}: topics 없음`).toBe(true);
      for (const t of r.fm.topics) expect((TOPICS as readonly string[]).includes(t), `${r.slug}: ${t}`).toBe(true);
    }
  });
  it('한국어 주제별 편수', () => {
    expect(ko).toHaveLength(104);
    expect(countTopics(ko)).toEqual({ money: 19, english: 16, work: 22, invest: 13, news: 8, study: 12, life: 22, ai: 20 });
  });
  it('영어 가이드 10편에도 topics 가 있고 한국어 짝과 같다', () => {
    expect(en).toHaveLength(10);
    for (const r of en) {
      const twin = ko.find((k) => k.slug === r.slug);
      expect(twin, `${r.slug}: 한국어 짝 없음`).toBeTruthy();
      expect(r.fm.topics).toEqual(twin!.fm.topics);
      expect(r.fm.series).toEqual(twin!.fm.series);
    }
  });
  it('series 는 2편 이상인 묶음만 존재한다', () => {
    const bySeries = new Map<string, number>();
    for (const r of ko) if (r.fm.series) bySeries.set(r.fm.series, (bySeries.get(r.fm.series) ?? 0) + 1);
    expect(bySeries.size).toBeGreaterThan(0);
    for (const [name, n] of bySeries) expect(n, `series ${name}`).toBeGreaterThanOrEqual(2);
  });
});
