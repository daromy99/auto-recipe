// 2027-01-01 애드센스 '가치가 별로 없는 콘텐츠' 방어용 심층 비교·실전 점검표 5편(template: longform).
// 2026-12-31 1차 5편(tests/eeat-longform-2026-12-31.test.ts)과 같은 규격을 이어 가며,
// 계약·거래·여행·노무·PC 점검 주제를 고정한다.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRecipe, checkSections, extractH2, LONGFORM_SECTIONS } from '../scripts/lib/recipe';
import { RecipeSchema } from '../src/lib/schema';
import { isRecipeIndexable } from '../src/lib/indexing';
import { previewFor } from '../src/data/result-previews';
import { curatedRelated, RELATED_GUIDES } from '../src/data/related-guides';
import { scanContentSafety } from '../src/lib/content-safety';

const DIR = join(process.cwd(), 'src/content/recipes');
const load = (slug: string) => {
  const raw = readFileSync(join(DIR, `${slug}.md`), 'utf8');
  const r = parseRecipe(raw);
  return { raw, fm: (r.frontmatter ?? {}) as Record<string, any>, body: r.body };
};

const TOPICS: Record<string, string[]> = {
  'jeonse-contract-registry-check': ['life', 'money'],
  'secondhand-trade-scam-checklist': ['life', 'money'],
  'travel-money-exchange-roaming-compare': ['life', 'money'],
  'labor-contract-annual-leave-check': ['work', 'money'],
  'windows-pc-slow-storage-check': ['ai'],
};
const SLUGS = Object.keys(TOPICS);
const NEW = new Set(SLUGS);

const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

describe('심층 비교·실전 점검표 5편 공통 규격(2027-01-01)', () => {
  for (const slug of SLUGS) {
    const { raw, fm, body } = load(slug);

    it(`${slug}: 입문 심층 가이드이고 4대 AI 도구(모두의 AI 포함)를 지원한다`, () => {
      expect(fm.track).toBe('beginner');
      expect(fm.template).toBe('longform');
      expect(fm.tools).toEqual(['claude-app', 'chatgpt', 'gemini-app', 'allai']);
      expect(fm.topics).toEqual(TOPICS[slug]);
      expect(fm.monthlyCost).toBe('0원(무료 AI 사용 시)');
      expect(fm.level).toBe('copy10');
      expect(fm.goals).toContain('zero-cost');
      expect(fm.series).toBeUndefined();
      expect(RecipeSchema.safeParse(fm).success, '스키마 통과').toBe(true);
    });

    it(`${slug}: 제목 90자 이내, 설명 160자 이내, 첫 120자에 무료·소요시간이 있다`, () => {
      expect(fm.title).toContain('｜');
      expect(fm.title.length).toBeLessThanOrEqual(90);
      expect(fm.description.length).toBeLessThanOrEqual(160);
      const head = fm.description.slice(0, 120);
      expect(head).toContain('무료');
      expect(head).toMatch(/준비 \d+분/);
      expect(head).toContain(`준비 ${fm.estimatedMinutes}분`);
    });

    it(`${slug}: verified + verifiedAt(2027-01-01) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2027-01-01');
      expect(fm.updatedAt).toBe('2027-01-01');
      expect(fm.reviewApproved).toBeUndefined();
      expect(isRecipeIndexable(raw)).toBe(true);
    });

    it(`${slug}: longform 9개 섹션을 순서대로 갖고 7,000~8,500자 롱폼이다`, () => {
      expect(checkSections(body)).toEqual([]);
      const h2 = extractH2(body);
      const idx = LONGFORM_SECTIONS.map((s) => h2.findIndex((h) => h === s || h.startsWith(`${s} `)));
      expect(idx.every((i) => i >= 0)).toBe(true);
      expect([...idx].sort((a, b) => a - b)).toEqual(idx);
      expect(body.length, '롱폼 분량').toBeGreaterThanOrEqual(7000);
      expect(body.length, '롱폼 분량').toBeLessThanOrEqual(8500);
    });

    it(`${slug}: 결과 미리보기와 내부 링크 짝 3개가 있고 짝은 relatedSlugs 와 같다`, () => {
      expect(previewFor(slug), `${slug} 미리보기`).toBeTruthy();
      const links = curatedRelated(slug, 3);
      expect(links).toHaveLength(3);
      expect(links.map((l) => l.slug).sort()).toEqual([...fm.relatedSlugs].sort());
    });

    it(`${slug}: relatedSlugs 는 실제 레시피이고 ⑨ 본문에 링크가 있다`, () => {
      for (const s of fm.relatedSlugs) {
        expect(existsSync(join(DIR, `${s}.md`)), `${slug} → ${s}`).toBe(true);
        expect(body, `${slug} → ${s}`).toContain(`(/guides/${s})`);
      }
    });

    it(`${slug}: 콘텐츠 안전 검사(금지어·개인정보)를 통과하고 이메일 주소·@ 가 없다`, () => {
      expect(scanContentSafety(raw)).toEqual([]);
      expect(body).not.toMatch(/@/);
    });

    it(`${slug}: 가상 예시·모두의 AI 안내·편집 원칙 링크·문제해결 표(증상|원인|해결)가 있다`, () => {
      expect(body).toContain('가상');
      expect(body).toContain('모두의 AI');
      expect(body).toContain('[편집 원칙](/editorial-policy)');
      const trouble = tableRows(body).find((r) => r[0] === '증상');
      expect(trouble).toEqual(['증상', '원인', '해결']);
    });

    it(`${slug}: 고치기 전·후 비교와 표가 2개 이상 있다`, () => {
      expect(body).toContain('고치기 전');
      expect(body).toContain('고치기 후');
      const tables = body.split('\n').filter((l) => l.startsWith('| ---'));
      expect(tables.length).toBeGreaterThanOrEqual(2);
    });

    it(`${slug}: 제목·설명이 보장·과장을 약속하지 않는다`, () => {
      for (const w of ['보장합니다', '무조건', '완벽']) {
        expect(fm.title, w).not.toContain(w);
        expect(fm.description, w).not.toContain(w);
      }
    });
  }

  it('5편은 다른 글에서 2회 이상 링크되고, 그중 기존 글에서도 1회 이상 들어온다', () => {
    for (const slug of SLUGS) {
      const from = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== slug && v.slice(0, 3).some((l) => l.slug === slug));
      expect(from.length, `${slug} inbound`).toBeGreaterThanOrEqual(2);
      expect(from.some(([k]) => !NEW.has(k)), `${slug}: 기존 글에서 들어오는 링크`).toBe(true);
      // 새 글이 아니어도 기존 심층 가이드 5편의 인바운드는 그대로 2회 이상이어야 한다.
      for (const s of ['ai-assistant-work-comparison', 'ai-prompt-fail-7-reasons', 'ai-tax-legal-calculation-safety', 'ai-household-budget-receipt-errors', 'english-business-email-ai-translation']) {
        const n = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== s && v.slice(0, 3).some((l) => l.slug === s)).length;
        expect(n, `${s} inbound`).toBeGreaterThanOrEqual(2);
      }
    }
  });
});

describe('전세 계약 전 등기부등본 확인(jeonse-contract-registry-check)', () => {
  const { fm, body } = load('jeonse-contract-registry-check');

  it('갑구·을구·전세가율·위험 신호를 다루고 공식 확인처를 연결한다', () => {
    for (const w of ['갑구', '을구', '채권최고액', '신탁', '전세가율', '확정일자', '89.3%']) expect(body, w).toContain(w);
    for (const url of ['https://www.iros.go.kr', 'https://rt.molit.go.kr', 'https://www.khug.or.kr', 'https://www.gov.kr']) {
      expect(body, url).toContain(url);
    }
    expect(body).toContain('계약 전·계약 당일·잔금일');
    expect(previewFor('jeonse-contract-registry-check')!.ko.table!.columns).toEqual(['위치', '무엇을 보나', '위험 신호']);
    expect(previewFor('jeonse-contract-registry-check')!.ko.table!.rows).toHaveLength(5);
    expect(fm.limits.join(' ')).toContain('법률·부동산 자문이 아닙니다');
  });
});

describe('중고거래 사기 예방(secondhand-trade-scam-checklist)', () => {
  const { fm, body } = load('secondhand-trade-scam-checklist');

  it('사기 신호 7가지와 거래 방식 비교표를 담는다', () => {
    for (const w of ['시세보다 너무 쌈', '플랫폼 밖 유도', '제3자 명의 요구', '가짜 안전결제 링크', '선금·배송비 먼저', '신분증·통장 인증 사진', '환불·반품 회피']) {
      expect(body, w).toContain(w);
    }
    const header = tableRows(body).find((r) => r[0] === '사기 신호');
    expect(header).toEqual(['사기 신호', '겉으로 보이는 말', '대응 한 줄']);
    expect(previewFor('secondhand-trade-scam-checklist')!.ko.table!.columns).toEqual(['사기 신호', '겉으로 보이는 말', '대응 한 줄']);
    expect(previewFor('secondhand-trade-scam-checklist')!.ko.table!.rows).toHaveLength(7);
    expect(body).toContain('안전결제');
    expect(body).toContain('https://ecrm.police.go.kr');
    expect(fm.limits.join(' ')).toContain('법률 자문이 아닙니다');
  });
});

describe('해외여행 환전·카드·로밍 비교(travel-money-exchange-roaming-compare)', () => {
  const { fm, body } = load('travel-money-exchange-roaming-compare');

  it('환전·결제 4가지와 통신 3가지 비교표, DCC 계산 예시를 담는다', () => {
    for (const w of ['은행 환전', '공항', '트래블카드', '현지 ATM', '로밍', 'eSIM', '현지 유심', 'DCC']) expect(body, w).toContain(w);
    expect(body).toContain('14만 5,000원');
    expect(body).toContain('5,000원 차이');
    expect(body).toContain('https://www.0404.go.kr');
    expect(previewFor('travel-money-exchange-roaming-compare')!.ko.table!.columns).toEqual(['수단', '수수료 예시(가상)', '장점', '단점']);
    expect(previewFor('travel-money-exchange-roaming-compare')!.ko.table!.rows).toHaveLength(4);
    expect(fm.limits.join(' ')).toContain('가상 예시');
    expect(body).toContain('카드번호·여권 사진은 AI에 넣지 마세요');
  });
});

describe('근로계약서·연차·주휴수당 확인(labor-contract-annual-leave-check)', () => {
  const { fm, body } = load('labor-contract-annual-leave-check');

  it('주휴수당 검산 예시와 공식 확인처를 담는다', () => {
    for (const w of ['근로계약서', '소정근로시간', '주휴수당', '연차', '수습기간', '급여명세서', '최저임금']) expect(body, w).toContain(w);
    expect(body).toContain('48,000원(가상)');
    expect(body).toContain('20 ÷ 40 × 8 × 12,000');
    expect(body).toContain('288,000원(가상)');
    expect(body).toContain('https://www.moel.go.kr');
    expect(body).toContain('https://www.law.go.kr');
    expect(previewFor('labor-contract-annual-leave-check')!.ko.table!.columns).toEqual(['항목', '계약서에서 볼 곳', '급여명세서에서 볼 곳']);
    expect(previewFor('labor-contract-annual-leave-check')!.ko.table!.rows).toHaveLength(5);
    expect(fm.limits.join(' ')).toContain('노무·법률 자문이 아닙니다');
  });
});

describe('윈도우 PC 느려짐·저장공간 점검(windows-pc-slow-storage-check)', () => {
  const { fm, body } = load('windows-pc-slow-storage-check');

  it('원인 6가지와 안전한 정리 순서, 공식 지원 링크를 담는다', () => {
    for (const w of ['저장공간 부족', '시작 프로그램', '메모리 부족', 'CPU 사용률 급등', '디스크 사용률 100%', '과열·전원 설정']) expect(body, w).toContain(w);
    expect(body).toContain('6.25%');
    expect(body).toContain('36GB (14.1%)');
    expect(body).toContain('작업 관리자');
    expect(body).toContain('레지스트리 클리너');
    expect(body).toContain('https://support.microsoft.com');
    expect(previewFor('windows-pc-slow-storage-check')!.ko.table!.columns).toEqual(['원인', '확인 화면·수치', '안전한 첫 조치']);
    expect(previewFor('windows-pc-slow-storage-check')!.ko.table!.rows).toHaveLength(6);
    expect(fm.limits.join(' ')).toContain('PC 수리·보안 자문이 아닙니다');
  });
});
