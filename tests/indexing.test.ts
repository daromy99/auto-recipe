import { describe, expect, it } from 'vitest';
import { isRecipeIndexable } from '../src/lib/indexing';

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
