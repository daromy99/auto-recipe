import { describe, expect, it } from 'vitest';
import { buildRedirects, recipePath, topicIndexPath, topicPath, trackFromRaw, trackIndexPath } from '../src/lib/routes';

describe('routes', () => {
  it('recipePath: 트랙·언어별 경로', () => {
    expect(recipePath('a', 'dev')).toBe('/dev/a');
    expect(recipePath('a', 'beginner')).toBe('/guides/a');
    expect(recipePath('a', 'beginner', 'en')).toBe('/en/guides/a');
    expect(recipePath('a', 'dev', 'en')).toBe('/dev/a'); // 개발자용은 한국어 원문만
    expect(trackIndexPath('dev')).toBe('/dev');
    expect(trackIndexPath('beginner', 'en')).toBe('/en/guides');
  });
  it('topicIndexPath / topicPath: 언어별 주제 경로', () => {
    expect(topicIndexPath('ko')).toBe('/topics');
    expect(topicIndexPath('en')).toBe('/en/topics');
    expect(topicPath('money', 'ko')).toBe('/topics/money');
    expect(topicPath('money', 'en')).toBe('/en/topics/money');
    expect(topicPath('ai')).toBe('/topics/ai');
  });
  it('trackFromRaw: 기본은 dev, beginner 만 인식', () => {
    expect(trackFromRaw('---\ntitle: x\n---\n')).toBe('dev');
    expect(trackFromRaw('---\ntrack: beginner\n---\n')).toBe('beginner');
    expect(trackFromRaw('---\ntrack: "beginner" # 입문\n---\n')).toBe('beginner');
    expect(trackFromRaw('---\ntrack: dev\n---\n')).toBe('dev');
    expect(trackFromRaw('---\ntitle: x\n---\ntrack: beginner')).toBe('dev');
  });
  it('buildRedirects: 옛 /recipes 주소를 301 로 보낸다', () => {
    const txt = buildRedirects([
      { slug: 'b-dev', track: 'dev' },
      { slug: 'a-guide', track: 'beginner' },
    ]);
    expect(txt.split('\n')).toEqual(['/recipes /dev 301', '/recipes/a-guide /guides/a-guide 301', '/recipes/b-dev /dev/b-dev 301', '']);
  });
});
