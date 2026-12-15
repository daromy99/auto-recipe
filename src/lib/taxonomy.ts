// 레시피 분류 체계. 잠정 — content:report 집계 후 확정 (빈 칩은 UI에서 비활성 처리).

export const TOOLS = [
  'claude-code',
  'codex',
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
  'claude-app',
  'chatgpt',
  'gemini-app',
  'allai',
] as const;
export const LEVELS = ['copy10', 'setup', 'pipeline'] as const;
export const GOALS = ['website', 'docs-notes', 'collect-summarize', 'zero-cost', 'ai-coding', 'alerts', 'content', 'daily-life'] as const;

export type Tool = (typeof TOOLS)[number];
export type Level = (typeof LEVELS)[number];
export type Goal = (typeof GOALS)[number];

export const TOOL_LABELS: Record<Tool, string> = {
  'claude-code': 'Claude Code',
  codex: 'Codex CLI',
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
  'claude-app': 'Claude 앱',
  chatgpt: 'ChatGPT',
  'gemini-app': 'Gemini 앱',
  allai: '모두의 AI',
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

// 영어 라벨 (영어 가이드 화면용).
export const TOOL_LABELS_EN: Record<Tool, string> = {
  'claude-code': 'Claude Code',
  codex: 'Codex CLI',
  gemini: 'Gemini',
  obsidian: 'Obsidian',
  'github-actions': 'GitHub Actions',
  cloudflare: 'Cloudflare',
  'public-data': 'Public data portal',
  context7: 'Context7',
  playwright: 'Playwright MCP',
  python: 'Python',
  telegram: 'Telegram',
  youtube: 'YouTube',
  notion: 'Notion',
  gmail: 'Gmail',
  'apps-script': 'Apps Script',
  'search-console': 'Search Console',
  macrodroid: 'MacroDroid',
  'claude-app': 'Claude app',
  chatgpt: 'ChatGPT',
  'gemini-app': 'Gemini app',
  allai: 'Modu AI',
};

export const LEVEL_LABELS_EN: Record<Level, string> = {
  copy10: 'Copy-paste, 10 min',
  setup: 'Beginner setup',
  pipeline: 'Intermediate pipeline',
};

export const GOAL_LABELS_EN: Record<Goal, string> = {
  website: 'Website',
  'docs-notes': 'Docs & notes',
  'collect-summarize': 'Collect & summarize',
  'zero-cost': 'Free to run',
  'ai-coding': 'AI coding & checks',
  alerts: 'Alerts',
  content: 'Content',
  'daily-life': 'Daily life & budget',
};

type Lang = 'ko' | 'en';
export const toolLabel = (l: Lang, t: Tool) => (l === 'en' ? TOOL_LABELS_EN[t] : TOOL_LABELS[t]);
export const levelLabel = (l: Lang, v: Level) => (l === 'en' ? LEVEL_LABELS_EN[v] : LEVEL_LABELS[v]);
export const goalLabel = (l: Lang, g: Goal) => (l === 'en' ? GOAL_LABELS_EN[g] : GOAL_LABELS[g]);
