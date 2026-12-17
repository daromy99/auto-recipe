import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  LEGACY_404_REDIRECTS,
  LEGACY_NORMALIZED_REDIRECTS,
  LEGACY_SPLAT_REDIRECTS,
  buildLegacyRedirectRules,
} from '../src/lib/legacy-redirects';
import { buildRedirects, recipePath, trackFromRaw, type Track } from '../src/lib/routes';
import { RELATED_GUIDES, curatedRelated } from '../src/data/related-guides';

const RECIPES = join(process.cwd(), 'src/content/recipes');
const RECIPES_EN = join(process.cwd(), 'src/content/recipes-en');

interface Doc {
  slug: string;
  track: Track;
  status: string;
  title: string;
  description: string;
  body: string;
}

function readDocs(dir: string): Doc[] {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const raw = readFileSync(join(dir, f), 'utf8');
      const fm = raw.split('---')[1] ?? '';
      const pick = (key: string) => new RegExp(`^${key}:\\s*"?(.*?)"?\\s*$`, 'm').exec(fm)?.[1] ?? '';
      return {
        slug: f.replace(/\.md$/, ''),
        track: trackFromRaw(raw),
        status: pick('reviewStatus'),
        title: pick('title'),
        description: pick('description'),
        body: raw.split('---').slice(2).join('---'),
      };
    });
}

const koDocs = readDocs(RECIPES);
const enDocs = readDocs(RECIPES_EN);
const bySlug = new Map(koDocs.map((d) => [d.slug, d]));
const guides = koDocs.filter((d) => d.track === 'beginner' && d.status === 'verified');

describe('seo: 서치콘솔 404 → 301 정리', () => {
  it('서치콘솔이 보고한 404 15건을 모두 기록한다', () => {
    // 2026-12-12 색인 생성 → 찾을 수 없음(404) 목록
    const reported = [
      '/dev/lib/prompt',
      '/dev/ai/gemini',
      '/dev//sm:loc',
      '/dev/dist',
      '/dev/lib/grounding',
      '/dev/src/lib/indexing.ts',
      '/dev/dist/**/*.html',
      '/recipes//sm:loc',
      '/layouts/BaseLayout.astro',
      '/components/AdSlot.astro',
      '/scripts/lib/hash',
      '/scripts/lib/grounding',
      '/recipes/lib/prompt',
      '/recipes/ai/gemini',
      '/recipes/src/lib/indexing.ts',
    ];
    expect(LEGACY_404_REDIRECTS.map((r) => r.from).sort()).toEqual([...reported].sort());
  });

  it('301 대상이 실제 살아 있는 글이다', () => {
    const live = new Set<string>(['/dev', '/guides']);
    for (const d of koDocs) live.add(recipePath(d.slug, d.track));
    for (const d of enDocs) live.add(recipePath(d.slug, d.track, 'en'));
    for (const r of LEGACY_404_REDIRECTS) {
      expect(live.has(r.to), `${r.from} → ${r.to} 대상이 없습니다`).toBe(true);
    }
    for (const r of LEGACY_SPLAT_REDIRECTS) expect(live.has(r.to)).toBe(true);
    for (const r of LEGACY_NORMALIZED_REDIRECTS) expect(live.has(r.to)).toBe(true);
  });

  it('옛 경로가 지금 살아 있는 페이지를 가로채지 않는다', () => {
    const live = new Set<string>();
    for (const d of koDocs) live.add(recipePath(d.slug, d.track));
    for (const d of enDocs) live.add(recipePath(d.slug, d.track, 'en'));
    for (const r of LEGACY_404_REDIRECTS) expect(live.has(r.from), `${r.from} 는 실제 페이지입니다`).toBe(false);
    // splat 규칙은 /dev/dist/* 만 잡는다(다른 /dev 글은 그대로).
    for (const s of LEGACY_SPLAT_REDIRECTS) expect(s.from).toBe('/dev/dist/*');
  });

  it('_redirects 본문은 정적 → 동적 → splat 순서이고 15건이 모두 들어간다', () => {
    const legacy = buildLegacyRedirectRules();
    const text = buildRedirects(
      [{ slug: 'some-guide', track: 'beginner' }],
      [...legacy.static, ...legacy.dynamic],
      legacy.splat,
    );
    const lines = text.trimEnd().split('\n');
    expect(lines.every((l) => / \S+ 30[12]$/.test(l))).toBe(true);

    const dynamicStart = lines.findIndex((l) => l.includes('*') || /:[A-Za-z]/.test(l.split(' ')[0]));
    const splatStart = lines.findIndex((l) => l.startsWith('/dev/dist/* '));
    expect(splatStart).toBeGreaterThan(0);
    // splat 은 마지막 규칙이다.
    expect(splatStart).toBe(lines.length - 1);
    // 동적 규칙(placeholder·별표)은 정적 규칙 뒤에 온다.
    expect(dynamicStart).toBeGreaterThan(lines.indexOf('/recipes /dev 301'));

    // 별표가 두 개 이상인 주소는 직접 쓰지 않고 splat 규칙이 받는다.
    expect(text).not.toContain('/dev/dist/**/*.html');
    for (const r of LEGACY_404_REDIRECTS) {
      if (r.coveredBy) {
        expect(text).toContain(`${r.coveredBy} ${r.to} 301`);
      } else {
        expect(text, `${r.from} 규칙이 없습니다`).toContain(`${r.from} ${r.to} 301`);
      }
    }
    // 슬래시가 접힌 형태도 함께 받는다.
    expect(text).toContain('/recipes/sm:loc /dev/search-console-index-weekly-report 301');

    // 원본이 겹치는 규칙이 없어야 한다.
    const sources = lines.map((l) => l.split(' ')[0]);
    expect(new Set(sources).size).toBe(sources.length);
  });
});

describe('seo: 노출 0클릭 글의 제목·설명·본문 보강', () => {
  const targets: Array<{ slug: string; dir: 'ko' | 'en'; title: string[]; desc: string[] }> = [
    {
      slug: 'search-console-index-weekly-report',
      dir: 'ko',
      title: ['서치콘솔', 'API', '데이터 조회'],
      desc: ['서치콘솔', 'API', '조회'],
    },
    {
      slug: 'public-data-api-dedupe-typescript',
      dir: 'ko',
      title: ['dedupe', '중복 제거'],
      desc: ['dedupe', '중복 제거'],
    },
    { slug: 'android-gdrive-obsidian-sync', dir: 'ko', title: ['옵시디언', '무료 동기화'], desc: ['옵시디언', '동기화'] },
    {
      slug: 'android-gdrive-obsidian-sync',
      dir: 'en',
      title: ['sync obsidian', 'google drive', 'free'],
      desc: ['obsidian', 'google drive', 'free'],
    },
  ];

  for (const t of targets) {
    const doc = (t.dir === 'ko' ? bySlug : new Map(enDocs.map((d) => [d.slug, d]))).get(t.slug);
    it(`${t.dir}/${t.slug}: 제목이 검색 의도를 담는다`, () => {
      expect(doc, `${t.slug} 없음`).toBeTruthy();
      for (const phrase of t.title) expect(doc!.title.toLowerCase()).toContain(phrase.toLowerCase());
    });
    it(`${t.dir}/${t.slug}: 설명이 160자 이내이며 검색어를 담는다`, () => {
      expect(doc!.description.length).toBeLessThanOrEqual(160);
      for (const phrase of t.desc) expect(doc!.description.toLowerCase()).toContain(phrase.toLowerCase());
    });
  }

  it('상단 비교 표와 FAQ 를 갖춘다', () => {
    for (const slug of ['search-console-index-weekly-report', 'public-data-api-dedupe-typescript', 'android-gdrive-obsidian-sync']) {
      const body = bySlug.get(slug)!.body;
      expect(body, `${slug}: 상단 비교 표 없음`).toMatch(/## ① 한눈에 요약[\s\S]{0,1200}\|.*\|/);
      expect(body, `${slug}: FAQ 없음`).toMatch(/## 자주 묻는 질문/);
    }
    const en = enDocs.find((d) => d.slug === 'android-gdrive-obsidian-sync')!;
    expect(en.body).toMatch(/## FAQ/);
    expect(en.body).toMatch(/## At a glance[\s\S]{0,800}\|.*\|/);
  });

  it('cron 도구 페이지 제목에 KST UTC 변환이 들어간다', () => {
    const page = readFileSync(join(process.cwd(), 'src/pages/tools/cron-kst.astro'), 'utf8');
    expect(page).toMatch(/title="[^"]*KST UTC 변환/);
    expect(page).toContain('faqLd(faqs)');
    expect(page).toMatch(/KST UTC 변환은 어떻게 하나요/);
  });
});

describe('seo: 입문 가이드 내부 링크(함께 보면 좋은 레시피)', () => {
  it('verified 입문 가이드 19편이 서로 2개 이상 연결된다', () => {
    expect(guides.length).toBe(19);
    for (const g of guides) {
      const links = curatedRelated(g.slug, 3);
      expect(links.length, `${g.slug}: 짝이 2개 미만`).toBeGreaterThanOrEqual(2);
      for (const l of links) {
        const target = bySlug.get(l.slug);
        expect(target, `${g.slug} → ${l.slug} 없음`).toBeTruthy();
        expect(l.slug).not.toBe(g.slug);
        expect(target!.track).toBe('beginner');
        expect(target!.status).toBe('verified');
        expect(l.reason.length).toBeGreaterThan(5);
      }
    }
  });

  it('19편 각각이 다른 글에서 2회 이상 링크된다', () => {
    const inbound = new Map<string, number>();
    for (const g of guides) for (const l of curatedRelated(g.slug, 3)) inbound.set(l.slug, (inbound.get(l.slug) ?? 0) + 1);
    for (const g of guides) expect(inbound.get(g.slug) ?? 0, `${g.slug} 로 들어오는 내부 링크 부족`).toBeGreaterThanOrEqual(2);
  });

  it('관련 링크 데이터에 없는 slug 를 넣지 않는다', () => {
    for (const key of Object.keys(RELATED_GUIDES)) expect(bySlug.has(key), `${key} 없음`).toBe(true);
    for (const [key, links] of Object.entries(RELATED_GUIDES)) {
      for (const l of links) expect(bySlug.has(l.slug), `${key} → ${l.slug} 없음`).toBe(true);
    }
  });

  it('영어 가이드도 짝이 있으면 영어 본문으로 연결된다', () => {
    // 영어 본문이 있는 slug 만 /en/guides/<slug> 로 링크되고, 없으면 링크하지 않는다(뷰에서 걸러진다).
    const enSlugs = new Set(enDocs.map((d) => d.slug));
    const withEn = Object.keys(RELATED_GUIDES).filter((s) => enSlugs.has(s));
    expect(withEn.length).toBeGreaterThanOrEqual(10);
  });
});
