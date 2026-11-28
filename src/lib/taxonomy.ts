// 레시피 분류 체계. 잠정 — content:report 집계 후 확정 (빈 칩은 UI에서 비활성 처리).

export const TOOLS = ['claude-code', 'gemini', 'obsidian', 'github-actions', 'cloudflare', 'public-data'] as const;
export const LEVELS = ['copy10', 'setup', 'pipeline'] as const;
export const GOALS = ['website', 'docs-notes', 'collect-summarize', 'zero-cost'] as const;

export type Tool = (typeof TOOLS)[number];
export type Level = (typeof LEVELS)[number];
export type Goal = (typeof GOALS)[number];

export const TOOL_LABELS: Record<Tool, string> = {
  'claude-code': 'Claude Code',
  gemini: 'Gemini',
  obsidian: 'Obsidian',
  'github-actions': 'GitHub Actions',
  cloudflare: 'Cloudflare',
  'public-data': '공공데이터',
};

export const LEVEL_LABELS: Record<Level, string> = {
  copy10: '복붙 10분',
  setup: '초급 세팅',
  pipeline: '중급 파이프라인',
};

export const GOAL_LABELS: Record<Goal, string> = {
  website: '웹사이트',
  'docs-notes': '문서·노트',
  'collect-summarize': '수집·요약',
  'zero-cost': '무료로 운영',
};
