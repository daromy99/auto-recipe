// llmstxt.org 형식의 /llms.txt 본문을 만든다 (순수 함수). URL 은 호출자가 siteUrl 로 조립한다.
export interface LlmsRecipe {
  title: string;
  description: string;
  path: string;
  level: string;
  tools: string[];
}
export interface LlmsTool {
  name: string;
  desc: string;
  href: string;
}
export interface LlmsInput {
  siteName: string;
  tagline: string;
  description: string;
  siteUrl: string;
  /** 개발자용 레시피 */
  recipes: LlmsRecipe[];
  tools: LlmsTool[];
  /** 시작하기 페이지(화면 꾸미기·AI 시작 세트 등) */
  start?: LlmsTool[];
  /** 입문 가이드 */
  guides?: LlmsRecipe[];
  /** 영어 페이지 */
  english?: LlmsTool[];
}

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

export function buildLlmsTxt(i: LlmsInput): string {
  const base = i.siteUrl.replace(/\/$/, '');
  const abs = (p: string) => `${base}${p.startsWith('/') ? p : `/${p}`}`;
  const out: string[] = [];
  out.push(`# ${i.siteName}`, '');
  out.push(`> ${oneLine(i.tagline)}. ${oneLine(i.description)}`, '');
  out.push(
    '이 사이트는 사람과 그 사람의 AI 코딩 도구(Claude Code, Cursor 등)를 위해 쓰였습니다. 각 레시피 페이지에는 AI 코딩 도구에 그대로 붙여넣을 수 있는 지시문(프롬프트) 복사 버튼이 있고, 월 유지비·PC 상시 가동 여부·필수 계정 같은 현실 스펙을 함께 적어 둡니다. 운영자 검수를 마친 레시피만 아래에 나열합니다.',
    '',
  );
  const recipeLine = (r: LlmsRecipe) => {
    const meta = [r.level, ...r.tools].filter(Boolean).join(', ');
    return `- [${oneLine(r.title)}](${abs(r.path)}): ${oneLine(r.description)}${meta ? ` (${meta})` : ''}`;
  };
  const toolLine = (t: LlmsTool) => `- [${oneLine(t.name)}](${abs(t.href)}): ${oneLine(t.desc)}`;
  if (i.start?.length) {
    out.push('## 시작하기', '');
    for (const t of i.start) out.push(toolLine(t));
    out.push('');
  }
  if (i.guides?.length) {
    out.push('## 입문 가이드', '');
    for (const r of i.guides) out.push(recipeLine(r));
    out.push('');
  }
  out.push(i.guides?.length || i.start?.length ? '## 레시피 (개발자용)' : '## 레시피', '');
  for (const r of i.recipes) out.push(recipeLine(r));
  out.push('', '## 무료 툴', '');
  for (const t of i.tools) out.push(toolLine(t));
  if (i.english?.length) {
    out.push('', '## English', '');
    for (const t of i.english) out.push(toolLine(t));
  }
  out.push('');
  return out.join('\n');
}
