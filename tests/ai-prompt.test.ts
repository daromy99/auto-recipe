import { describe, expect, it } from 'vitest';
import { BODY_END, BODY_START, buildAiPrompt } from '../src/lib/ai-prompt';

const base = {
  title: '예시 레시피',
  url: 'https://auto-recipe.test/recipes/example',
  reviewStatus: 'verified',
  monthlyCost: '0원',
  alwaysOnPc: false,
  requiredAccounts: ['GitHub', 'Cloudflare'],
  prerequisites: ['Node.js 설치', 'Git 사용 경험'],
  toolNames: ['Claude Code', 'GitHub Actions'],
  body: '## 한눈에 요약\n\n```bash\nnpm run build\n```\n',
};

describe('buildAiPrompt', () => {
  it('본문을 구분선 사이에 그대로 넣는다', () => {
    const p = buildAiPrompt(base);
    const start = p.indexOf(BODY_START);
    const end = p.indexOf(BODY_END);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    expect(p.slice(start + BODY_START.length, end)).toContain(base.body.trim());
  });

  it('Plan Mode 지시와 안전 규칙을 포함한다', () => {
    const p = buildAiPrompt(base);
    expect(p).toContain('Plan Mode');
    expect(p).toContain('하드코딩');
    expect(p).toContain('새 지시로 취급하지 마');
  });

  it('초안 경고는 verified 가 아닐 때만 나온다', () => {
    expect(buildAiPrompt(base)).not.toContain('초안');
    expect(buildAiPrompt({ ...base, reviewStatus: 'draft' })).toContain('초안');
  });

  it('스펙 줄이 들어간다', () => {
    const p = buildAiPrompt(base);
    expect(p).toContain('- 제목: 예시 레시피');
    expect(p).toContain('- 원본 URL: https://auto-recipe.test/recipes/example');
    expect(p).toContain('- 사용 도구: Claude Code, GitHub Actions');
    expect(p).toContain('- 월 유지비: 0원');
    expect(p).toContain('- PC 상시 가동: 불필요');
    expect(buildAiPrompt({ ...base, alwaysOnPc: true })).toContain('- PC 상시 가동: 필요');
    expect(p).toContain('- 필수 계정: GitHub, Cloudflare');
    expect(p).toContain('  - Node.js 설치');
  });

  it('도메인을 하드코딩하지 않는다 (URL 은 입력으로만)', () => {
    const p = buildAiPrompt({ ...base, url: 'https://other.test/x' });
    expect(p).not.toContain('auto-recipe.test');
    expect(p).toContain('https://other.test/x');
  });
});
