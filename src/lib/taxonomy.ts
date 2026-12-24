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
/** 목록의 'AI' 필터에 쓰는 도구(AI 서비스만). 나머지 도구는 AI 가 다루는 앱·플랫폼이다. */
export const AI_TOOLS = ['claude-app', 'chatgpt', 'gemini-app', 'allai', 'claude-code', 'codex', 'gemini'] as const satisfies readonly (typeof TOOLS)[number][];
export const LEVELS = ['copy10', 'setup', 'pipeline'] as const;
export const GOALS = ['website', 'docs-notes', 'collect-summarize', 'zero-cost', 'ai-coding', 'alerts', 'content', 'daily-life'] as const;

// 사용자 언어(돈·영어·뉴스…)로 나눈 주제 축. GOALS(기능·비용 축)는 개발자용 목록의 보조 필터로 남는다.
export const TOPICS = ['money', 'english', 'work', 'invest', 'news', 'study', 'life', 'ai'] as const;

export type Topic = (typeof TOPICS)[number];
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
  copy10: '복붙형',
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
  copy10: 'Copy-paste',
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

export const TOPIC_LABELS: Record<Topic, string> = {
  money: '돈·가계',
  english: '영어·말하기',
  work: '일·업무',
  invest: '투자·재테크',
  news: '뉴스·읽기',
  study: '공부·노트',
  life: '생활·가족',
  ai: 'AI 다루기',
};

export const TOPIC_LABELS_EN: Record<Topic, string> = {
  money: 'Money & budget',
  english: 'English & speaking',
  work: 'Work',
  invest: 'Investing',
  news: 'News & reading',
  study: 'Study & notes',
  life: 'Home & family',
  ai: 'AI & automation',
};

export const TOPIC_ICONS: Record<Topic, string> = {
  money: '💰',
  english: '🗣️',
  work: '💼',
  invest: '📈',
  news: '📰',
  study: '📚',
  life: '🏠',
  ai: '🛠️',
};

/** 주제 허브 상단 정의 1문장. */
export const TOPIC_SUMMARY: Record<Topic, { ko: string; en: string }> = {
  money: {
    ko: '가계부·지출 분석·영수증 정리·카드 실적과 혜택처럼 매달 반복되는 돈 관리를 AI로 정리합니다.',
    en: 'Budgets, spending checks, receipts and card perks — the money chores that come back every month.',
  },
  english: {
    ko: '영어 회화 롤플레이, 오픽·발음 연습처럼 말하기를 반복해서 훈련합니다.',
    en: 'Speaking practice — conversation role-play, OPIC prep and pronunciation drills.',
  },
  work: {
    ko: '답장·메일·보고서·SNS 초안처럼 일에서 바로 쓰는 글을 만듭니다.',
    en: 'Replies, email, reports and social drafts you can use at work.',
  },
  invest: {
    ko: '재무 숫자와 공시를 사실과 해석으로 나눠 정리합니다. 사고파는 판단은 하지 않습니다.',
    en: 'Financial numbers and filings, split into facts and interpretations — never buy or sell advice.',
  },
  news: {
    ko: '기사·공고·긴 글을 읽고 확인된 사실과 보도된 주장을 나눕니다.',
    en: 'Reading articles, notices and long posts, separating confirmed facts from claims.',
  },
  study: {
    ko: '독서 노트, 시험·자격증 공부처럼 배운 것을 남기는 일을 돕습니다.',
    en: 'Reading notes and exam prep — help keeping what you learn.',
  },
  life: {
    ko: '주간 계획, 여행, 집안일처럼 생활에서 반복되는 정리를 맡깁니다.',
    en: 'Weekly plans, travel and household lists — the recurring chores of daily life.',
  },
  ai: {
    ko: '화면 꾸미기, 말투·지침 세트, 자동화와 도구 세팅처럼 AI 자체를 다루는 법을 모았습니다.',
    en: 'Decorating your screen, tone and instruction packs, automation and tool setup.',
  },
};

type Lang = 'ko' | 'en';
export const topicLabel = (l: Lang, t: Topic) => (l === 'en' ? TOPIC_LABELS_EN[t] : TOPIC_LABELS[t]);
export const toolLabel = (l: Lang, t: Tool) => (l === 'en' ? TOOL_LABELS_EN[t] : TOOL_LABELS[t]);
export const levelLabel = (l: Lang, v: Level) => (l === 'en' ? LEVEL_LABELS_EN[v] : LEVEL_LABELS[v]);
export const goalLabel = (l: Lang, g: Goal) => (l === 'en' ? GOAL_LABELS_EN[g] : GOAL_LABELS[g]);
