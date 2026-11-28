import { describe, expect, it } from 'vitest';
import { parseFrontmatter } from '../src/lib/frontmatter';

describe('parseFrontmatter', () => {
  it('스칼라·인라인 배열·블록 리스트·불리언·숫자', () => {
    const fm = parseFrontmatter(
      ['---', 'title: "제목: 콜론 포함"', 'tools: [cloudflare, gemini]', 'goals:', '  - website', '  - zero-cost', 'featured: true', 'estimatedMinutes: 30', 'level: setup', '---', '본문'].join('\n'),
    );
    expect(fm.title).toBe('제목: 콜론 포함');
    expect(fm.tools).toEqual(['cloudflare', 'gemini']);
    expect(fm.goals).toEqual(['website', 'zero-cost']);
    expect(fm.featured).toBe(true);
    expect(fm.estimatedMinutes).toBe(30);
    expect(fm.level).toBe('setup');
  });
  it('frontmatter 가 없으면 빈 객체', () => expect(parseFrontmatter('본문')).toEqual({}));
});
