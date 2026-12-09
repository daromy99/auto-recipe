import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { rules, scanContentSafety } from '../src/lib/content-safety';

const DIR = join(process.cwd(), 'src/content/recipes');
const DIR_EN = join(process.cwd(), 'src/content/recipes-en');
const files = readdirSync(DIR).filter((f) => f.endsWith('.md'));
// 영어 입문 가이드와 v2 화면 문구(views·i18n 사전)도 같은 규칙으로 검사한다.
const extra: Array<{ label: string; path: string }> = [
  ...readdirSync(DIR_EN).filter((f) => f.endsWith('.md')).map((f) => ({ label: `en/${f}`, path: join(DIR_EN, f) })),
  ...readdirSync(join(process.cwd(), 'src/views')).map((f) => ({ label: `views/${f}`, path: join(process.cwd(), 'src/views', f) })),
  { label: 'i18n/ui.ts', path: join(process.cwd(), 'src/i18n/ui.ts') },
  { label: 'data/starter.ts', path: join(process.cwd(), 'src/data/starter.ts') },
  { label: 'data/decorate.ts', path: join(process.cwd(), 'src/data/decorate.ts') },
];

describe('content safety: 레시피 원문 스캔', () => {
  it('레시피 파일이 하나 이상 있다', () => expect(files.length).toBeGreaterThan(0));
  it('영어 가이드가 10편 있다', () => expect(extra.filter((e) => e.label.startsWith('en/'))).toHaveLength(10));

  for (const { label, path } of extra) {
    const text = readFileSync(path, 'utf8');
    for (const rule of rules) {
      it(`${label}: ${rule.name} 없음`, () => {
        const hits = rule.find(text);
        expect(hits, `${label} 에서 ${rule.name} 발견: ${hits.join(', ')}`).toEqual([]);
      });
    }
  }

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

describe('content safety: scanContentSafety', () => {
  it('깨끗한 텍스트는 빈 배열', () => expect(scanContentSafety('hello a@example.com')).toEqual([]));
  it('걸린 규칙만 돌려준다', () => {
    expect(scanContentSafety('연락 me@gmail.com')).toEqual([{ rule: '이메일 주소', hits: ['me@gmail.com'] }]);
  });
});
