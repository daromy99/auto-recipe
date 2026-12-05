// 다운로드 파일 목록과 만드는 함수. /downloads/<이름> 으로 빌드 때 생성된다.
import { buildZip, type ZipEntry } from '../lib/zip';
import { LANGS, type Lang } from '../i18n';
import { PRESETS, claudeMd, instructionsText, readmeText, skillMd, type StarterPreset } from './starter';

export type ZipKind = 'bundle' | 'skill';

/** 확장자를 뺀 파일 이름. 예: starter-friendly-guide-ko, skill-friendly-guide-en */
export function zipBaseName(p: StarterPreset, lang: Lang, kind: ZipKind): string {
  return `${kind === 'bundle' ? 'starter' : 'skill'}-${p.id}-${lang}`;
}

export function zipEntries(p: StarterPreset, lang: Lang, kind: ZipKind): ZipEntry[] {
  const skill: ZipEntry = { name: `${p.skillName}/SKILL.md`, data: skillMd(p, lang) };
  if (kind === 'skill') return [skill];
  return [
    { name: 'README.txt', data: readmeText(p, lang) },
    { name: '01-tone.md', data: p.tone[lang] },
    { name: '02-instructions.md', data: `${instructionsText(p, lang)}\n` },
    { name: 'CLAUDE.md', data: claudeMd(p, lang) },
    { name: `skill/${p.skillName}/SKILL.md`, data: skillMd(p, lang) },
  ];
}

export function buildPresetZip(p: StarterPreset, lang: Lang, kind: ZipKind): Uint8Array {
  return buildZip(zipEntries(p, lang, kind));
}

/** 만들 ZIP 전체(미리 정한 params 로 getStaticPaths 에 쓴다). */
export function allZips(): Array<{ file: string; preset: StarterPreset; lang: Lang; kind: ZipKind }> {
  const out: Array<{ file: string; preset: StarterPreset; lang: Lang; kind: ZipKind }> = [];
  for (const preset of PRESETS)
    for (const lang of LANGS)
      for (const kind of ['bundle', 'skill'] as const) out.push({ file: zipBaseName(preset, lang, kind), preset, lang, kind });
  return out;
}
