import { describe, expect, it } from 'vitest';
import tools from '../src/data/tools.json';
import { TOOLS } from '../src/lib/taxonomy';

const PRICING = ['무료 티어 있음', '유료', '무료'];
const table = tools as Record<string, { name: string; summary: string; pricing: string; url: string; isAffiliate: boolean }>;

describe('tools.json', () => {
  it('TOOLS 의 모든 id 가 있고 추가 키는 없다', () => {
    expect(Object.keys(table).sort()).toEqual([...TOOLS].sort());
  });

  it.each([...TOOLS])('%s 항목이 유효하다', (id) => {
    const t = table[id];
    expect(t.name.length).toBeGreaterThan(0);
    expect(t.summary.length).toBeGreaterThan(0);
    expect(t.url.startsWith('https://')).toBe(true);
    expect(PRICING).toContain(t.pricing);
    expect(typeof t.isAffiliate).toBe('boolean');
  });
});
