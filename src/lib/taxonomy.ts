// 레시피 분류 체계. 잠정 — content:report 집계 후 확정 (빈 칩은 UI에서 비활성 처리).

export const TOOLS = [
  'claude-code',
  'gemini',
  'obsidian',
  'github-actions',
  'cloudflare',
  'public-data',
  'context7',
  'playwright',
  'python',
  'telegram',
  'youtube',
  'notion',
  'gmail',
  'apps-script',
  'search-console',
  'macrodroid',
] as const;
export const LEVELS = ['copy10', 'setup', 'pipeline'] as const;
export const GOALS = ['website', 'docs-notes', 'collect-summarize', 'zero-cost', 'ai-coding', 'alerts', 'content', 'daily-life'] as const;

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
  context7: 'Context7',
  playwright: 'Playwright MCP',
  python: 'Python',
  telegram: '텔레그램',
  youtube: 'YouTube',
  notion: 'Notion',
  gmail: 'Gmail',
  'apps-script': 'Apps Script',
  'search-console': '서치콘솔',
  macrodroid: 'MacroDroid',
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
  'ai-coding': 'AI 코딩·검증',
  alerts: '알림',
  content: '콘텐츠 제작',
  'daily-life': '생활·가계',
};
