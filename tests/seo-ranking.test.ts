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
  it('서치콘솔이 보고한 404 19건을 모두 기록한다', () => {
    // 2026-12-12 색인 생성 → 찾을 수 없음(404) 목록 15건 + 2026-12-18 /watch + 2026-12-20 3건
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
      '/watch',
      '/pages',
      "/databases/{need_env('NOTION_DATABASE_ID')}",
      '/recipes/lib/grounding',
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
    // splat 규칙은 정해진 두 접두사만 잡는다(다른 /dev·/recipes 글은 그대로).
    expect(LEGACY_SPLAT_REDIRECTS.map((s) => s.from).sort()).toEqual(['/databases/*', '/dev/dist/*']);
  });

  it('_redirects 본문은 정적 → 동적 → splat 순서이고 19건이 모두 들어간다', () => {
    const legacy = buildLegacyRedirectRules();
    const text = buildRedirects(
      [{ slug: 'some-guide', track: 'beginner' }],
      [...legacy.static, ...legacy.dynamic],
      legacy.splat,
    );
    const lines = text.trimEnd().split('\n');
    expect(lines.every((l) => / \S+ 30[12]$/.test(l))).toBe(true);

    const dynamicStart = lines.findIndex((l) => l.includes('*') || /:[A-Za-z]/.test(l.split(' ')[0]));
    const splatStart = lines.findIndex((l) => l.split(' ')[0].includes('*'));
    expect(splatStart).toBeGreaterThan(0);
    // splat 규칙들은 마지막에 모여 있다.
    expect(lines.slice(splatStart).every((l) => l.split(' ')[0].includes('*'))).toBe(true);
    expect(text).toContain('/dev/dist/* /dev/github-actions-broken-link-check 301');
    expect(text).toContain('/databases/* /dev/youtube-summary-notion-log 301');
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
  it('verified 입문 가이드 23편이 서로 2개 이상 연결된다', () => {
    expect(guides.length).toBe(23);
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

  it('23편 각각이 다른 글에서 2회 이상 링크된다', () => {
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

describe('seo: 상위 10편 롱테일 제목·메타(2026-12-18, 버드 리서치 #27)', () => {
  // 검색 수요가 큰 10편의 제목·메타 설명을 '상황 문장' 롱테일 키워드로 다듬은 결과를 고정한다.
  // slug(파일명)는 URL 이므로 바뀌지 않는다.
  const targets: Array<{ slug: string; title: string[]; desc: string[] }> = [
    { slug: 'youtube-summary-notion-log', title: ['유튜브', '노션', '자동 저장'], desc: ['유튜브', '노션', '무료'] },
    { slug: 'public-data-bid-telegram-alert', title: ['나라장터', '입찰공고', '텔레그램'], desc: ['나라장터', '입찰공고', '텔레그램', '무료'] },
    { slug: 'macrodroid-card-alert-gmail', title: ['카드 결제 알림', '카드 실적', '구글 시트'], desc: ['카드 결제 알림', '구글 시트', '무료'] },
    { slug: 'gmail-receipts-apps-script-sheet', title: ['지메일', '영수증', '구글 시트'], desc: ['지메일', '영수증', '무료'] },
    { slug: 'card-benefit-ai-rules', title: ['카드 전월실적', '혜택 한도', '실적'], desc: ['전월실적', '혜택 한도', '무료'] },
    { slug: 'card-spending-ratio-check-2026', title: ['연말정산', '카드 소득공제', '25%'], desc: ['연말정산', '25%', '무료'] },
    { slug: 'household-budget-2027-12-month-plan', title: ['2027년 가계부', '12개월 예산표'], desc: ['2027년', '12개월 예산표', '무료'] },
    { slug: 'yearend-tax-2026-missed-deduction-checklist', title: ['2026 연말정산', '놓친 공제', '점검표'], desc: ['연말정산', '누락', '무료'] },
    { slug: 'yearend-tax-2026-what-changed', title: ['2026 연말정산', '달라진 점'], desc: ['연말정산', '바뀐 공제', '무료'] },
    { slug: 'android-gdrive-obsidian-sync', title: ['옵시디언', '무료 동기화', '구글 드라이브'], desc: ['옵시디언', '구글 드라이브', '무료'] },
  ];

  for (const t of targets) {
    it(`${t.slug}: 상황 문장 롱테일 키워드가 제목에 있다`, () => {
      const doc = bySlug.get(t.slug);
      expect(doc, `${t.slug} 없음`).toBeTruthy();
      expect(doc!.status).toBe('verified');
      for (const phrase of t.title) expect(doc!.title, `${t.slug} 제목에 '${phrase}' 없음`).toContain(phrase);
    });
    it(`${t.slug}: 메타 설명이 160자 이내이고 상황·무료·소요시간을 담는다`, () => {
      const doc = bySlug.get(t.slug)!;
      expect(doc.description.length, `${t.slug} 설명 길이`).toBeLessThanOrEqual(160);
      for (const phrase of t.desc) expect(doc.description, `${t.slug} 설명에 '${phrase}' 없음`).toContain(phrase);
      expect(doc.description).toMatch(/무료/);
      expect(doc.description).toMatch(/(?:준비|설치 약) \d+분/);
    });
  }

  it('10편의 제목과 설명이 서로 겹치지 않는다', () => {
    const titles = targets.map((t) => bySlug.get(t.slug)!.title);
    const descs = targets.map((t) => bySlug.get(t.slug)!.description);
    expect(new Set(titles).size).toBe(targets.length);
    expect(new Set(descs).size).toBe(targets.length);
  });
});
