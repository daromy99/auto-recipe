// 레시피 파일 파싱 + 기계 검증(프런트매터·섹션·코드 펜스·콘텐츠 안전). 네트워크/파일 접근 없음.
import { parse as parseYaml, parseAllDocuments } from 'yaml';
import { RecipeSchema } from '../../src/lib/schema';
import { scanContentSafety } from '../../src/lib/content-safety';

export interface Check {
  /** 어떤 검사에서 나온 실패인지. */
  check: 'slug' | 'frontmatter' | 'sections' | 'fences' | 'safety';
  message: string;
}

export interface ParsedRecipe {
  /** 프런트매터 원본 객체 (파싱 실패 시 null). */
  frontmatter: Record<string, unknown> | null;
  body: string;
  /** 파싱 단계 오류(프런트매터 구분자 없음, YAML 문법 오류). */
  errors: Check[];
}

/** 파일 앞머리 `---` ~ `---` 를 잘라낸다. CRLF 도 허용한다. */
export function splitFrontmatter(text: string): { yamlText: string; body: string } | null {
  const m = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!m) return null;
  return { yamlText: m[1], body: text.slice(m[0].length) };
}

export function parseRecipe(text: string): ParsedRecipe {
  const parts = splitFrontmatter(text);
  if (!parts) {
    return { frontmatter: null, body: text, errors: [{ check: 'frontmatter', message: '프런트매터(--- ... ---)를 찾을 수 없습니다' }] };
  }
  try {
    const data = parseYaml(parts.yamlText);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { frontmatter: null, body: parts.body, errors: [{ check: 'frontmatter', message: '프런트매터가 객체가 아닙니다' }] };
    }
    return { frontmatter: data as Record<string, unknown>, body: parts.body, errors: [] };
  } catch (e) {
    return {
      frontmatter: null,
      body: parts.body,
      errors: [{ check: 'frontmatter', message: `프런트매터 YAML 오류: ${(e as Error).message.split('\n')[0]}` }],
    };
  }
}

export function checkFrontmatter(frontmatter: Record<string, unknown> | null): Check[] {
  if (!frontmatter) return [];
  const r = RecipeSchema.safeParse(frontmatter);
  if (r.success) return [];
  return r.error.issues.map((i) => ({
    check: 'frontmatter' as const,
    message: `${i.path.join('.') || '(root)'}: ${i.message}`,
  }));
}

// ───────────── 필수 섹션 ─────────────

export const REQUIRED_SECTIONS = [
  '① 한눈에 요약',
  '② 준비물',
  '③ 폴더 구조',
  '④ 복붙 설정 파일',
  '⑤ 단계',
  '⑥ 자주 나는 에러·해결',
  '⑦ 비용',
] as const;

export interface Line {
  text: string;
  /** 코드 펜스 안(펜스 줄 자체 포함)인가. */
  inFence: boolean;
}

/** 줄 단위로 펜스 안/밖을 표시한다. 열린 펜스보다 긴(같은 문자) 닫는 줄만 닫는다. */
export function classifyLines(body: string): Line[] {
  const out: Line[] = [];
  let open: { ch: string; len: number } | null = null;
  for (const raw of body.split('\n')) {
    const text = raw.replace(/\r$/, '');
    if (!open) {
      const m = /^\s{0,3}(`{3,}|~{3,})(.*)$/.exec(text);
      if (m && !(m[1][0] === '`' && m[2].includes('`'))) {
        open = { ch: m[1][0], len: m[1].length };
        out.push({ text, inFence: true });
        continue;
      }
      out.push({ text, inFence: false });
    } else {
      const m = /^\s{0,3}(`{3,}|~{3,})\s*$/.exec(text);
      out.push({ text, inFence: true });
      if (m && m[1][0] === open.ch && m[1].length >= open.len) open = null;
    }
  }
  return out;
}

/** 코드 펜스 밖의 레벨 2 제목들. */
export function extractH2(body: string): string[] {
  return classifyLines(body)
    .filter((l) => !l.inFence)
    .map((l) => /^##\s+(.+?)\s*$/.exec(l.text))
    .filter((m): m is RegExpExecArray => !!m && !m[0].startsWith('###'))
    .map((m) => m[1].replace(/\s+/g, ' '));
}

/** 표준 9요소 템플릿(`template: nine`)의 H2 섹션. */
export const NINE_ELEMENT_SECTIONS = [
  '① 해결할 문제',
  '② 예상 결과',
  '③ 준비물',
  '④ 개인정보 보호 팁',
  '⑤ 복붙 실행 프롬프트',
  '⑥ 실제 결과 예시',
  '⑦ 결과가 마음에 안 들 때 다시 시키는 프롬프트',
  '⑧ 한계·주의사항',
  '⑨ 관련 레시피',
] as const;

/** 심층 비교·실전 실패기 템플릿(`template: longform`)의 H2 섹션. */
export const LONGFORM_SECTIONS = [
  '① 한눈에 보는 결론',
  '② 왜 갈리나',
  '③ 비교표',
  '④ 고치기 전·후',
  '⑤ 판단 기준',
  '⑥ 검증 체크리스트',
  '⑦ AI 대신 공식·전문가를 써야 할 때',
  '⑧ 자주 묻는 질문',
  '⑨ 함께 보면 좋은 가이드',
] as const;

/** 본문에 `① 해결할 문제` H2가 있으면 9요소, `① 한눈에 보는 결론`이 있으면 심층 가이드, 없으면 기존 7섹션으로 검사한다. */
export function checkSections(body: string): Check[] {
  const headings = extractH2(body);
  const errors: Check[] = [];
  const longFirst = LONGFORM_SECTIONS[0];
  const isLongform = headings.some((h) => h === longFirst || h.startsWith(`${longFirst} `));
  const first = NINE_ELEMENT_SECTIONS[0];
  const isNine = headings.some((h) => h === first || h.startsWith(`${first} `));
  const required: readonly string[] = isLongform ? LONGFORM_SECTIONS : isNine ? NINE_ELEMENT_SECTIONS : REQUIRED_SECTIONS;
  let last = -1;
  for (const name of required) {
    const idx = headings.findIndex((h) => h === name || h.startsWith(`${name} `));
    if (idx === -1) {
      errors.push({ check: 'sections', message: `필수 섹션 누락: ## ${name}` });
      continue;
    }
    if (idx < last) errors.push({ check: 'sections', message: `섹션 순서 오류: ## ${name} 이(가) 앞 섹션보다 먼저 나옵니다` });
    else last = idx;
  }
  return errors;
}

// ───────────── 코드 펜스 ─────────────

export interface FenceBlock {
  lang: string;
  /** 여는 줄 번호(1부터, 본문 기준). */
  line: number;
  content: string;
}

export function extractFences(body: string): { blocks: FenceBlock[]; errors: Check[] } {
  const blocks: FenceBlock[] = [];
  const errors: Check[] = [];
  let open: { ch: string; len: number; lang: string; line: number; buf: string[] } | null = null;
  const lines = body.split('\n');
  lines.forEach((raw, i) => {
    const text = raw.replace(/\r$/, '');
    if (!open) {
      const m = /^\s{0,3}(`{3,}|~{3,})(.*)$/.exec(text);
      if (m && !(m[1][0] === '`' && m[2].includes('`'))) {
        const lang = m[2].trim().split(/\s+/)[0] ?? '';
        if (!lang) errors.push({ check: 'fences', message: `${i + 1}행: 코드 펜스에 언어 태그가 없습니다` });
        open = { ch: m[1][0], len: m[1].length, lang: lang.toLowerCase(), line: i + 1, buf: [] };
      }
    } else {
      const m = /^\s{0,3}(`{3,}|~{3,})\s*$/.exec(text);
      if (m && m[1][0] === open.ch && m[1].length >= open.len) {
        blocks.push({ lang: open.lang, line: open.line, content: open.buf.join('\n') });
        open = null;
      } else {
        open.buf.push(text);
      }
    }
  });
  if (open) errors.push({ check: 'fences', message: `${(open as { line: number }).line}행: 코드 펜스가 닫히지 않았습니다` });
  return { blocks, errors };
}

/**
 * 코드 블록 문법 검사 규칙:
 * - ```yaml / ```yml : `yaml` 패키지로 모든 문서를 파싱한다. GitHub Actions 의 `${{ }}` 는 대부분 위치에서 유효한 문자열이다.
 * - ```json : JSON.parse. `//`·`/* *\/` 주석과 끝 쉼표는 JSONC 로 보고 제거한 뒤 파싱한다.
 * - 건너뛰는 경우: 줄 전체가 `...` / `…` 인 생략 표시, 또는 `<...>` 자리표시자가 있는 블록
 *   (생략 표시는 어떤 파서로도 유효할 수 없으므로 문법 검사 대상이 아니다).
 */
export function hasPlaceholder(content: string): boolean {
  return content.split('\n').some((l) => /^\s*(?:\.{3}|…)\s*,?\s*$/.test(l)) || /<\.\.\.>/.test(content);
}

/** JSONC → JSON: 문자열 밖의 주석과 끝 쉼표를 제거한다. */
export function stripJsonc(src: string): string {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === '"') {
      let j = i + 1;
      while (j < src.length && src[j] !== '"') j += src[j] === '\\' ? 2 : 1;
      out += src.slice(i, j + 1);
      i = j + 1;
    } else if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (c === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 2;
    } else {
      out += c;
      i++;
    }
  }
  return out.replace(/,(\s*[}\]])/g, '$1');
}

export function checkFences(body: string): Check[] {
  const { blocks, errors } = extractFences(body);
  for (const b of blocks) {
    if (hasPlaceholder(b.content)) continue;
    if (b.lang === 'yaml' || b.lang === 'yml') {
      try {
        const docs = parseAllDocuments(b.content);
        const bad = docs.flatMap((d) => d.errors)[0];
        if (bad) errors.push({ check: 'fences', message: `${b.line}행 ${b.lang} 블록 문법 오류: ${bad.message.split('\n')[0]}` });
      } catch (e) {
        errors.push({ check: 'fences', message: `${b.line}행 ${b.lang} 블록 문법 오류: ${(e as Error).message.split('\n')[0]}` });
      }
    } else if (b.lang === 'json') {
      try {
        JSON.parse(stripJsonc(b.content));
      } catch (e) {
        errors.push({ check: 'fences', message: `${b.line}행 json 블록 문법 오류: ${(e as Error).message}` });
      }
    }
  }
  return errors;
}

// ───────────── 콘텐츠 안전 ─────────────

export function checkSafety(text: string): Check[] {
  return scanContentSafety(text).map((s) => ({
    check: 'safety' as const,
    message: `${s.rule}: ${s.hits.slice(0, 5).join(', ')}`,
  }));
}

// ───────────── 종합 ─────────────

export interface MachineResult {
  slug: string;
  frontmatter: Record<string, unknown> | null;
  body: string;
  errors: Check[];
}

export function checkRecipeText(slug: string, text: string): MachineResult {
  const parsed = parseRecipe(text);
  const errors: Check[] = [...parsed.errors];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) errors.push({ check: 'slug', message: `slug 는 ASCII 소문자·숫자·하이픈이어야 합니다: ${slug}` });
  errors.push(...checkFrontmatter(parsed.frontmatter));
  errors.push(...checkSections(parsed.body));
  errors.push(...checkFences(parsed.body));
  errors.push(...checkSafety(text));
  return { slug, frontmatter: parsed.frontmatter, body: parsed.body, errors };
}
