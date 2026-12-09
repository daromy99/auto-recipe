import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { OPERATOR_NAME, OPERATOR_NAME_EN } from '../src/lib/site';

const ROOT = resolve(__dirname, '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');

describe('애드센스 심사 필수 페이지', () => {
  it('운영사 표기는 도도 주식회사 / DODO INC', () => {
    expect(OPERATOR_NAME).toBe('도도 주식회사');
    expect(OPERATOR_NAME_EN).toBe('DODO INC');
  });

  for (const page of ['about', 'contact', 'privacy', 'terms']) {
    it(`${page}: ko·en 래퍼 페이지가 있다`, () => {
      expect(existsSync(join(ROOT, `src/pages/${page}.astro`))).toBe(true);
      expect(existsSync(join(ROOT, `src/pages/en/${page}.astro`))).toBe(true);
    });
  }

  for (const view of ['AboutView', 'ContactView', 'PrivacyView', 'TermsView']) {
    it(`${view}: 운영사 이름(ko·en)을 표기한다`, () => {
      const s = read(`src/views/${view}.astro`);
      expect(s).toContain('OPERATOR_NAME');
      expect(s).toContain('OPERATOR_NAME_EN');
    });
  }

  it('푸터가 소개·문의·개인정보처리방침·이용약관과 운영사를 연결한다', () => {
    const s = read('src/components/Footer.astro');
    for (const href of ['/about', '/contact', '/privacy', '/terms']) expect(s).toContain(`'${href}'`);
    expect(s).toContain('OPERATOR_NAME');
  });

  it('문의 페이지는 이메일을, 개인정보처리방침은 광고(AdSense) 안내를 담는다', () => {
    expect(read('src/views/ContactView.astro')).toContain('CONTACT_EMAIL');
    expect(read('src/views/PrivacyView.astro')).toContain('Google AdSense');
  });

  it('ads.txt 파일이 있다', () => {
    expect(existsSync(join(ROOT, 'public/ads.txt'))).toBe(true);
  });
});
