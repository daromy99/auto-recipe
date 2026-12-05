import { describe, expect, it } from 'vitest';
import { langFromPath, localePath, otherLang, stripLang, pick } from '../src/i18n';
import { ui } from '../src/i18n/ui';

describe('i18n 경로', () => {
  it('langFromPath', () => {
    expect(langFromPath('/')).toBe('ko');
    expect(langFromPath('/guides/x')).toBe('ko');
    expect(langFromPath('/en')).toBe('en');
    expect(langFromPath('/en.html')).toBe('en');
    expect(langFromPath('/en/guides/x/')).toBe('en');
    expect(langFromPath('/entity')).toBe('ko');
  });
  it('stripLang / localePath', () => {
    expect(stripLang('/en')).toBe('/');
    expect(stripLang('/en/guides/x')).toBe('/guides/x');
    expect(stripLang('/dev/y')).toBe('/dev/y');
    expect(localePath('en', '/')).toBe('/en');
    expect(localePath('en', '/guides/x')).toBe('/en/guides/x');
    expect(localePath('en', '/en/guides/x')).toBe('/en/guides/x');
    expect(localePath('ko', '/en/guides/x')).toBe('/guides/x');
    expect(localePath('ko', '/en')).toBe('/');
  });
  it('otherLang / pick', () => {
    expect(otherLang('ko')).toBe('en');
    expect(otherLang('en')).toBe('ko');
    expect(pick('en', { ko: 'a', en: 'b' })).toBe('b');
  });
});

describe('ui 사전', () => {
  it('ko 와 en 의 키가 같고 값이 비어 있지 않다', () => {
    expect(Object.keys(ui.en).sort()).toEqual(Object.keys(ui.ko).sort());
    for (const lang of ['ko', 'en'] as const) {
      for (const [k, v] of Object.entries(ui[lang])) expect(v.length, `${lang}.${k}`).toBeGreaterThan(0);
    }
  });
});
