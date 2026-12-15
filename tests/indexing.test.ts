import { describe, expect, it } from 'vitest';
import { emptyTopicHubPaths, isRecipeIndexable, topicsFromRaw } from '../src/lib/indexing';

const doc = (v: string) => `---\ntitle: x\nreviewStatus: ${v}\n---\n본문`;

describe('isRecipeIndexable', () => {
  it('verified (따옴표 유무 무관) 만 인덱싱 가능', () => {
    expect(isRecipeIndexable(doc('verified'))).toBe(true);
    expect(isRecipeIndexable(doc('"verified"'))).toBe(true);
    expect(isRecipeIndexable(doc("'verified'"))).toBe(true);
    expect(isRecipeIndexable(doc('verified # 검수 완료'))).toBe(true);
    expect(isRecipeIndexable(doc('draft'))).toBe(false);
    expect(isRecipeIndexable(doc('"unverified"'))).toBe(false);
    expect(isRecipeIndexable('---\r\ntitle: x\r\nreviewStatus: verified\r\n---\r\n')).toBe(true);
  });
  it('필드 누락·frontmatter 없음·본문 속 문자열은 불가', () => {
    expect(isRecipeIndexable('---\ntitle: x\n---\n본문')).toBe(false);
    expect(isRecipeIndexable('reviewStatus: verified')).toBe(false);
    expect(isRecipeIndexable('---\ntitle: x\n---\nreviewStatus: verified')).toBe(false);
  });
});

describe('topicsFromRaw', () => {
  it('인라인 배열을 읽는다', () => {
    expect(topicsFromRaw('---\ntitle: x\ntopics: [money]\n---\n')).toEqual(['money']);
    expect(topicsFromRaw('---\ntopics: [ai, work] # 분류\n---\n')).toEqual(['ai', 'work']);
    expect(topicsFromRaw('---\ntopics: ["money"]\n---\n')).toEqual(['money']);
  });
  it('블록 리스트를 읽는다', () => {
    expect(topicsFromRaw('---\ntopics:\n  - money\n  - news\n---\n')).toEqual(['money', 'news']);
  });
  it('없거나 frontmatter 가 없으면 빈 배열', () => {
    expect(topicsFromRaw('---\ntitle: x\n---\n')).toEqual([]);
    expect(topicsFromRaw('topics: [money]')).toEqual([]);
  });
});

describe('emptyTopicHubPaths', () => {
  it('0편인 주제만 한국어 허브 경로로 돌려준다', () => {
    const counts = { money: 5, english: 0, work: 2, invest: 0, news: 5, study: 1, life: 1, ai: 17 };
    expect(emptyTopicHubPaths(counts)).toEqual(['/topics/english', '/topics/invest']);
    expect(emptyTopicHubPaths({})).toHaveLength(8);
  });
});
