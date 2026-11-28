import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import forbidden from '../src/data/forbidden-words.json';

const DIR = join(process.cwd(), 'src/content/recipes');
const files = readdirSync(DIR).filter((f) => f.endsWith('.md'));

interface Rule {
  name: string;
  /** 매치 문자열 목록을 돌려준다 (빈 배열이면 통과). */
  find: (text: string) => string[];
}

const ALLOWED_EMAIL_DOMAINS = ['example.com', 'example.org'];
const ALLOWED_PATH_PLACEHOLDERS = ['<you>', '<user>', '<username>', 'username', '%username%', '사용자', 'you', 'user'];

function all(re: RegExp, text: string): string[] {
  return Array.from(text.matchAll(re), (m) => m[0]);
}

const rules: Rule[] = [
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

describe('content safety: 레시피 원문 스캔', () => {
  it('레시피 파일이 하나 이상 있다', () => expect(files.length).toBeGreaterThan(0));

  for (const file of files) {
    const text = readFileSync(join(DIR, file), 'utf8');
    for (const rule of rules) {
      it(`${file}: ${rule.name} 없음`, () => {
        const hits = rule.find(text);
        expect(hits, `${file} 에서 ${rule.name} 발견: ${hits.join(', ')}`).toEqual([]);
      });
    }
  }
});

describe('content safety: 규칙 자체 검증', () => {
  const rule = (name: string) => rules.find((r) => r.name === name)!;
  it('이메일: example.com 허용, 그 외 차단', () => {
    expect(rule('이메일 주소').find('a@example.com b@example.org')).toEqual([]);
    expect(rule('이메일 주소').find('me@gmail.com')).toEqual(['me@gmail.com']);
    expect(rule('이메일 주소').find('npm i @astrojs/sitemap foo@1.2.3')).toEqual([]);
  });
  it('전화번호', () => {
    expect(rule('전화번호').find('010-1234-5678')).toHaveLength(1);
    expect(rule('전화번호').find('02-123-4567')).toHaveLength(1);
    expect(rule('전화번호').find('2026-11-29')).toEqual([]);
  });
  it('비밀키', () => {
    expect(rule('비밀키 패턴').find('sk-ant-abc123')).toHaveLength(1);
    expect(rule('비밀키 패턴').find('AIza' + 'a'.repeat(35))).toHaveLength(1);
    expect(rule('비밀키 패턴').find('CLOUDFLARE_API_TOKEN: ' + 'a1'.repeat(20))).toHaveLength(1);
    expect(rule('비밀키 패턴').find('ghp_' + 'A'.repeat(36))).toHaveLength(1);
    expect(rule('비밀키 패턴').find('${{ secrets.GEMINI_API_KEY }}')).toEqual([]);
  });
  it('개인 경로: 플레이스홀더 허용', () => {
    expect(rule('Windows 개인 경로').find('C:\\Users\\<you>\\Documents')).toEqual([]);
    expect(rule('Windows 개인 경로').find('C:\\Users\\USERNAME\\x')).toEqual([]);
    expect(rule('Windows 개인 경로').find('C:\\Users\\kim\\x')).toHaveLength(1);
  });
  it('금지어: 부분 문자열 + 허용 구절', () => {
    expect(rule('금지어').find('삼성전자 주식을 매수')).toEqual(['주식', '매수']);
    expect(rule('금지어').find('주식회사 딸기 포트폴리오 사이트')).toEqual([]);
  });
  it('1호기 식별자', () => {
    expect(rule('1호기 식별자').find('Benefit-Radar')).toHaveLength(1);
    expect(rule('1호기 식별자').find('혜택레이더')).toHaveLength(1);
  });
});
