// content-report 등 Astro 밖(tsx)에서 레시피 frontmatter 를 읽기 위한 최소 파서.
// 지원: `key: scalar`, `key: [a, b]`, 블록 리스트(`key:` 다음 줄들의 `- item`), 따옴표 문자열, 숫자, true/false.
// 레시피 frontmatter 는 이 평탄한 형식만 쓴다 (중첩 객체·멀티라인 문자열 금지).

type Scalar = string | number | boolean;
export type FrontmatterValue = Scalar | Scalar[];

function parseScalar(raw: string): Scalar {
  const v = raw.trim();
  if ((v.startsWith('"') && v.endsWith('"') && v.length >= 2) || (v.startsWith("'") && v.endsWith("'") && v.length >= 2)) {
    return v.slice(1, -1);
  }
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

function splitInline(inner: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quote: string | null = null;
  for (const ch of inner) {
    if (quote) {
      cur += ch;
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === ',') {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

export function parseFrontmatter(raw: string): Record<string, FrontmatterValue> {
  const m = /^﻿?---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
  const out: Record<string, FrontmatterValue> = {};
  if (!m) return out;
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const kv = /^([A-Za-z][\w-]*):[ \t]*(.*)$/.exec(line);
    if (!kv) continue;
    const [, key, rest] = kv;
    const val = rest.trim();
    if (val === '') {
      const items: Scalar[] = [];
      while (i + 1 < lines.length && /^\s+-\s+/.test(lines[i + 1])) {
        items.push(parseScalar(lines[++i].replace(/^\s+-\s+/, '')));
      }
      if (items.length) out[key] = items;
    } else if (val.startsWith('[') && val.endsWith(']')) {
      out[key] = splitInline(val.slice(1, -1)).map(parseScalar);
    } else {
      out[key] = parseScalar(val);
    }
  }
  return out;
}
