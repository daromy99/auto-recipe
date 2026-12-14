import { describe, expect, it } from 'vitest';
import { accessFor, accessForRecipe, accessTierLabelKey, toolPricing } from '../src/lib/access';

describe('toolPricing', () => {
  it('tools.json 의 pricing 을 등급으로 옮긴다', () => {
    expect(toolPricing('claude-code')).toBe('paid');
    expect(toolPricing('gemini')).toBe('free-tier');
    expect(toolPricing('github-actions')).toBe('free-tier');
    expect(toolPricing('python')).toBe('free');
    expect(toolPricing('telegram')).toBe('free');
  });
});

describe('accessFor', () => {
  it('무료 도구만 쓰면 free', () => {
    const a = accessFor(['python', 'telegram']);
    expect(a.tier).toBe('free');
    expect(a.paidTools).toEqual([]);
    expect(a.allFree).toBe(true);
  });

  it('무료 티어 도구는 free 이지만 freeTierTools 에 남는다', () => {
    const a = accessFor(['gemini', 'github-actions']);
    expect(a.tier).toBe('free');
    expect(a.freeTierTools).toEqual(['gemini', 'github-actions']);
    expect(a.allFree).toBe(false);
  });

  it('유료 도구가 하나라도 있으면 paid', () => {
    const a = accessFor(['claude-code', 'python']);
    expect(a.tier).toBe('paid');
    expect(a.paidTools).toEqual(['claude-code']);
  });

  it('frontmatter accessCost 로 유추값을 덮어쓴다', () => {
    expect(accessFor(['claude-code'], 'free').tier).toBe('free');
    expect(accessFor(['python'], 'paid').tier).toBe('paid');
    // 덮어써도 도구 목록은 그대로 남는다(안내 문구에 쓰인다).
    expect(accessFor(['claude-code'], 'free').paidTools).toEqual(['claude-code']);
  });

  it('accessForRecipe 는 frontmatter 모양 그대로 받는다', () => {
    expect(accessForRecipe({ tools: ['gemini', 'claude-code'], accessCost: 'free' }).tier).toBe('free');
    expect(accessForRecipe({ tools: ['gemini', 'claude-code'] }).tier).toBe('paid');
  });

  it('배지 문구 키는 등급별로 다르다', () => {
    expect(accessTierLabelKey('free')).toBe('cost.tierFree');
    expect(accessTierLabelKey('paid')).toBe('cost.tierPaid');
  });
});
