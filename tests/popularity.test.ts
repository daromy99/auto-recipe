import { describe, expect, it, vi } from 'vitest';
import { parsePopularity, topRecipes } from '../src/lib/popularity';
import { fetchPopularity } from '../scripts/fetch-popularity';

const r = (id: string, title: string, reviewStatus = 'verified') => ({ id, data: { title, reviewStatus } });

describe('topRecipes', () => {
  const list = [r('a', '나', 'verified'), r('b', '가'), r('c', '다', 'draft'), r('d', '라'), r('e', '마')];
  it('데이터가 없으면 빈 배열', () => expect(topRecipes(list, { up: {} })).toEqual([]));
  it('draft 와 minUp 미만은 제외, 정렬은 👍 desc → 제목', () => {
    const out = topRecipes(list, { up: { a: 5, b: 5, c: 99, d: 2, e: 3 } });
    expect(out.map((x) => x.id)).toEqual(['b', 'a', 'e']);
  });
  it('n 으로 자른다', () => {
    expect(topRecipes(list, { up: { a: 9, b: 8, e: 7 } }, 2).map((x) => x.id)).toEqual(['a', 'b']);
  });
});

describe('parsePopularity / fetchPopularity', () => {
  it('형식 검증', () => {
    expect(parsePopularity({ up: { a: 2, b: 0 } })).toEqual({ up: { a: 2 } });
    expect(parsePopularity({ up: { 'Bad Slug': 1 } })).toBeNull();
    expect(parsePopularity({ up: { a: -1 } })).toBeNull();
    expect(parsePopularity({ up: { a: 1.5 } })).toBeNull();
    expect(parsePopularity(null)).toBeNull();
    expect(parsePopularity({})).toBeNull();
  });
  it('성공 / HTTP 오류 / 형식 오류 / 네트워크 오류', async () => {
    const mk = (res: () => Promise<Response>) => vi.fn(res) as unknown as typeof fetch;
    const ok = await fetchPopularity('https://site.test', mk(async () => new Response(JSON.stringify({ up: { a: 3 } }))));
    expect(ok).toEqual({ ok: true, data: { up: { a: 3 } } });
    expect((await fetchPopularity('https://site.test', mk(async () => new Response('x', { status: 500 })))).ok).toBe(false);
    expect((await fetchPopularity('https://site.test', mk(async () => new Response('{"up":[]}')))).ok).toBe(false);
    expect((await fetchPopularity('https://site.test', mk(async () => { throw new Error('boom'); }))).ok).toBe(false);
    expect((await fetchPopularity(undefined)).ok).toBe(false);
  });
});
