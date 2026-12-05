import { describe, expect, it } from 'vitest';
import { buildLlmsTxt } from '../src/lib/llms';

const input = {
  siteName: '테스트사이트',
  tagline: '한 줄 소개',
  description: '설명 문장입니다.',
  siteUrl: 'https://llms-check.test/',
  recipes: [
    { title: '레시피 A', description: '설명 A', path: '/recipes/a', level: '복붙 10분', tools: ['Claude Code'] },
    { title: '레시피 B', description: '설명 B', path: '/recipes/b', level: '설정형', tools: [] },
  ],
  tools: [{ name: '툴 1', desc: '툴 설명', href: '/tools/t1' }],
};

describe('buildLlmsTxt', () => {
  const txt = buildLlmsTxt(input);
  const lines = txt.split('\n');

  it('llmstxt.org 헤더 형식', () => {
    expect(lines[0]).toBe('# 테스트사이트');
    expect(lines[1]).toBe('');
    expect(lines[2].startsWith('> ')).toBe(true);
    expect(txt).toContain('## 레시피');
    expect(txt).toContain('## 무료 툴');
    expect(txt).toContain('AI 코딩 도구');
  });

  it('URL 은 주어진 siteUrl 기준 절대 주소', () => {
    expect(txt).toContain('- [레시피 A](https://llms-check.test/recipes/a): 설명 A');
    expect(txt).toContain('- [툴 1](https://llms-check.test/tools/t1): 툴 설명');
    expect(txt).not.toContain('https://llms-check.test//');
  });

  it('입력으로 받은 레시피 순서를 유지한다', () => {
    expect(txt.indexOf('레시피 A')).toBeLessThan(txt.indexOf('레시피 B'));
  });

  it('시작하기·입문 가이드·English 구역을 내보낸다', () => {
    const full = buildLlmsTxt({
      ...input,
      start: [{ name: '화면 꾸미기', desc: '완성 파일', href: '/decorate' }],
      guides: [{ title: '가이드 G', description: '설명 G', path: '/guides/g', level: '복붙 10분', tools: [] }],
      english: [{ name: 'Guide G', desc: 'Desc', href: '/en/guides/g' }],
    });
    expect(full).toContain('## 시작하기');
    expect(full).toContain('- [화면 꾸미기](https://llms-check.test/decorate): 완성 파일');
    expect(full).toContain('## 입문 가이드');
    expect(full).toContain('(https://llms-check.test/guides/g)');
    expect(full).toContain('## 레시피 (개발자용)');
    expect(full).toContain('## English');
    expect(full).toContain('(https://llms-check.test/en/guides/g)');
  });
});
