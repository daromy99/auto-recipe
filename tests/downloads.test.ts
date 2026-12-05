import { describe, expect, it } from 'vitest';
import { allZips, zipEntries } from '../src/data/downloads';
import { PRESETS, skillMd } from '../src/data/starter';
import { HTML_FILES, PALETTES, wallpaperSvg } from '../src/data/decorate';
import { scanContentSafety } from '../src/lib/content-safety';

describe('다운로드 파일', () => {
  it('프리셋 3개 × 언어 2 × 종류 2 = 12개 ZIP', () => {
    expect(PRESETS).toHaveLength(3);
    const zips = allZips();
    expect(zips).toHaveLength(12);
    expect(new Set(zips.map((z) => z.file)).size).toBe(12);
  });
  it('스킬 SKILL.md: name 은 소문자·하이픈, description 이 있다', () => {
    for (const p of PRESETS) {
      expect(p.skillName).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      for (const lang of ['ko', 'en'] as const) {
        const md = skillMd(p, lang);
        expect(md.startsWith(`---\nname: ${p.skillName}\ndescription: `)).toBe(true);
        expect(md).toContain('\n---\n');
        expect(p.skillDescription[lang].length).toBeLessThanOrEqual(300);
        expect(p.skillDescription[lang]).not.toContain('\n');
      }
    }
  });
  it('전체 세트 ZIP 에는 README·말투·지침·CLAUDE.md·스킬이 들어 있다', () => {
    const names = zipEntries(PRESETS[0], 'ko', 'bundle').map((e) => e.name);
    expect(names).toEqual(['README.txt', '01-tone.md', '02-instructions.md', 'CLAUDE.md', 'skill/friendly-guide/SKILL.md']);
    expect(zipEntries(PRESETS[0], 'en', 'skill').map((e) => e.name)).toEqual(['friendly-guide/SKILL.md']);
  });
  it('바탕화면 SVG 는 크기·색을 반영하고 글자가 없다', () => {
    const svg = wallpaperSvg(PALETTES[0], 1920, 1080);
    expect(svg).toContain('width="1920"');
    expect(svg).toContain(PALETTES[0].from);
    expect(svg).not.toContain('<text');
  });
  it('HTML 완성 파일은 외부 스크립트·추적 코드를 쓰지 않는다', () => {
    for (const [id, html] of Object.entries(HTML_FILES)) {
      expect(html.startsWith('<!doctype html>'), id).toBe(true);
      expect(html, id).not.toMatch(/<script[^>]+src=/i);
      expect(html, id).not.toMatch(/fetch\(|XMLHttpRequest|sendBeacon/);
    }
  });
  it('콘텐츠 안전: 생성 파일 전체가 금지 규칙에 걸리지 않는다', () => {
    const texts = [
      ...Object.values(HTML_FILES),
      ...allZips().flatMap((z) => zipEntries(z.preset, z.lang, z.kind).map((e) => String(e.data))),
    ];
    for (const t of texts) expect(scanContentSafety(t)).toEqual([]);
  });
});
