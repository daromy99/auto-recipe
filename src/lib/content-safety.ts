// 콘텐츠 안전 규칙. tests/content-safety.test.ts 와 scripts/lib 의 검수 스크립트가 함께 쓴다.
// 규칙을 약화하거나 우회하지 않는다. 금지어는 src/data/forbidden-words.json 이 원천이다.
import forbidden from '../data/forbidden-words.json';

export interface Rule {
  name: string;
  /** 매치 문자열 목록을 돌려준다 (빈 배열이면 통과). */
  find: (text: string) => string[];
}

export const ALLOWED_EMAIL_DOMAINS = ['example.com', 'example.org'];
export const ALLOWED_PATH_PLACEHOLDERS = ['<you>', '<user>', '<username>', 'username', '%username%', '사용자', 'you', 'user'];

export function all(re: RegExp, text: string): string[] {
  return Array.from(text.matchAll(re), (m) => m[0]);
}

export const rules: Rule[] = [
  {
    name: '이메일 주소',
    find: (t) =>
      all(/[A-Za-z0-9._%+-]+@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,})/g, t).filter((m) => {
        const domain = m.split('@')[1].toLowerCase();
        return !ALLOWED_EMAIL_DOMAINS.includes(domain);
      }),
  },
  { name: '전화번호', find: (t) => [...all(/\b0\d{1,2}-\d{3,4}-\d{4}\b/g, t), ...all(/\b01\d{8,9}\b/g, t)] },
  {
    name: '비밀키 패턴',
    find: (t) => [
      ...all(/AIza[0-9A-Za-z_-]{35}/g, t),
      ...all(/sk-ant-[0-9A-Za-z_-]+/g, t),
      ...all(/\bghp_[0-9A-Za-z]{20,}/g, t),
      ...all(/\bgithub_pat_[0-9A-Za-z_]{20,}/g, t),
      ...all(/\bxox[bp]-[0-9A-Za-z-]{10,}/g, t),
      ...all(/token[^\n]{0,40}?\b[0-9a-f]{40}\b/gi, t),
    ],
  },
  {
    name: 'Windows 개인 경로',
    find: (t) =>
      all(/[A-Za-z]:\\+Users\\+([^\\\s"'`<>]+|<[^>\\\s]+>)/g, t).filter((m) => {
        const name = m.replace(/^[A-Za-z]:\\+Users\\+/, '').toLowerCase();
        return !ALLOWED_PATH_PLACEHOLDERS.includes(name);
      }),
  },
  { name: '1호기 식별자', find: (t) => all(/benefit-radar|혜택레이더/gi, t) },
  {
    name: '금지어',
    find: (t) => {
      let text = t;
      for (const a of forbidden.allow) text = text.split(a).join(' ');
      const hits: string[] = [];
      for (const w of forbidden.words) if (text.includes(w)) hits.push(w);
      for (const w of forbidden.asciiWords) {
        const m = new RegExp(`\\b${w}\\b`, 'i').exec(text);
        if (m) hits.push(m[0]);
      }
      return hits;
    },
  },
];

/** 모든 규칙을 돌려 걸린 것만 돌려준다. 빈 배열이면 안전. */
export function scanContentSafety(text: string): { rule: string; hits: string[] }[] {
  const out: { rule: string; hits: string[] }[] = [];
  for (const r of rules) {
    const hits = r.find(text);
    if (hits.length) out.push({ rule: r.name, hits });
  }
  return out;
}
