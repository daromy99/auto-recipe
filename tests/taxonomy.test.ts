import { describe, expect, it } from 'vitest';
import { TOPICS, TOPIC_ICONS, TOPIC_LABELS, TOPIC_LABELS_EN, TOPIC_SUMMARY, topicLabel } from '../src/lib/taxonomy';

describe('TOPICS', () => {
  it('8개이고 순서가 고정이다', () => {
    expect([...TOPICS]).toEqual(['money', 'english', 'work', 'invest', 'news', 'study', 'life', 'ai']);
  });
  it('라벨·아이콘·요약의 키가 TOPICS 와 같다', () => {
    const keys = [...TOPICS].sort();
    for (const map of [TOPIC_LABELS, TOPIC_LABELS_EN, TOPIC_ICONS, TOPIC_SUMMARY]) {
      expect(Object.keys(map).sort()).toEqual(keys);
    }
  });
  it('요약은 ko·en 모두 비어 있지 않다', () => {
    for (const k of TOPICS) {
      expect(TOPIC_SUMMARY[k].ko.length).toBeGreaterThan(0);
      expect(TOPIC_SUMMARY[k].en.length).toBeGreaterThan(0);
    }
  });
  it('topicLabel: ko/en', () => {
    expect(topicLabel('ko', 'money')).toBe('돈·가계');
    expect(topicLabel('en', 'money')).toBe('Money & budget');
    expect(topicLabel('ko', 'ai')).toBe('AI 다루기');
    expect(topicLabel('en', 'ai')).toBe('AI & automation');
  });
});
