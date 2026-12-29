// 2026-12-29 [오토레시피 주제] 메일(분야: 생활) 신규 2편.
// 중복 제외: 통신비·구독료 약정 만료일 점검표(기존 subscription-autopay-check 와 겹침).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRecipe } from '../scripts/lib/recipe';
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
  'car-tax-annual-prepay-table': ['life', 'money'],
  'health-checkup-result-4week-plan': ['life'],
};
const SLUGS = Object.keys(TOPICS);
const NEW = new Set(SLUGS);
const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const dow = (y: number, m: number, d: number) => '일월화수목금토'[new Date(y, m - 1, d).getDay()];

describe('생활 신규 2편 공통 규격(2026-12-29)', () => {
  for (const slug of SLUGS) {
    const { raw, fm, body } = load(slug);

    it(`${slug}: 입문 9요소 레시피이고 4대 AI 도구(모두의 AI 포함)를 지원한다`, () => {
      expect(fm.track).toBe('beginner');
      expect(fm.template).toBe('nine');
      expect(fm.tools).toEqual(['claude-app', 'chatgpt', 'gemini-app', 'allai']);
      expect(fm.topics).toEqual(TOPICS[slug]);
      expect(fm.monthlyCost).toBe('0원(무료 AI 사용 시)');
      expect(fm.level).toBe('copy10');
      expect(fm.goals).toContain('zero-cost');
      expect(fm.series).toBeUndefined();
    });

    it(`${slug}: 제목 90자 이내, 설명 160자 이내, 첫 120자에 무료·소요시간이 있다`, () => {
      expect(fm.title).toContain('｜');
      expect(fm.title).toContain('(Claude 앱·ChatGPT·Gemini·모두의 AI)');
      expect(fm.title.length).toBeLessThanOrEqual(90);
      expect(fm.description.length).toBeLessThanOrEqual(160);
      const head = fm.description.slice(0, 120);
      expect(head).toContain('무료');
      expect(head).toMatch(/준비 \d+분/);
      expect(head).toContain(`준비 ${fm.estimatedMinutes}분`);
    });

    it(`${slug}: verified + verifiedAt(2026-12-29) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2026-12-29');
      expect(fm.updatedAt).toBe('2026-12-29');
      expect(fm.reviewApproved).toBeUndefined();
      expect(isRecipeIndexable(raw)).toBe(true);
    });

    it(`${slug}: 결과 미리보기와 내부 링크 짝 3개가 있고 짝은 relatedSlugs 와 같다`, () => {
      expect(previewFor(slug), `${slug} 미리보기`).toBeTruthy();
      const links = curatedRelated(slug, 3);
      expect(links).toHaveLength(3);
      expect(links.map((l) => l.slug).sort()).toEqual([...fm.relatedSlugs].sort());
    });

    it(`${slug}: 빈칸 예시([예: …])와 흔한 막힘 해결법, 모두의 AI 안내가 있다`, () => {
      expect(body).toMatch(/\[예: [^\]]+\]/);
      expect(body).toContain('흔한 막힘 해결법');
      expect(body).toContain('모두의 AI');
      expect(body).toMatch(/\*\*짧게 보낼 때\*\*: /);
    });

    it(`${slug}: 콘텐츠 안전 검사(금지어·개인정보)를 통과하고 이메일 주소가 없다`, () => {
      expect(scanContentSafety(raw)).toEqual([]);
      expect(body).not.toMatch(/@/);
    });

    it(`${slug}: 제목·설명이 추천·보장·수익을 약속하지 않는다`, () => {
      for (const w of ['추천합니다', '추천드립니다', '보장합니다', '무조건', '수익']) {
        expect(fm.title, w).not.toContain(w);
        expect(fm.description, w).not.toContain(w);
      }
    });
  }

  it('2편은 다른 글에서 2회 이상 링크되고, 그중 기존 글에서도 1회 이상 들어온다', () => {
    for (const slug of SLUGS) {
      const from = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== slug && v.slice(0, 3).some((l) => l.slug === slug));
      expect(from.length, `${slug} inbound`).toBeGreaterThanOrEqual(2);
      expect(from.some(([k]) => !NEW.has(k)), `${slug}: 기존 글에서 들어오는 링크`).toBe(true);
    }
  });

  it('relatedSlugs 는 모두 실제 레시피이고, ⑨ 본문에 링크가 있다', () => {
    for (const slug of SLUGS) {
      const { fm, body } = load(slug);
      for (const s of fm.relatedSlugs) {
        expect(readFileSync(join(DIR, `${s}.md`), 'utf8').length).toBeGreaterThan(0);
        expect(body, `${slug} → ${s}`).toContain(`(/guides/${s})`);
      }
    }
  });

  it('기존 글의 인바운드 최소선(ai-year-review-2026 = 4곳)은 그대로다', () => {
    const from = Object.entries(RELATED_GUIDES).filter(
      ([k, v]) => k !== 'ai-year-review-2026' && v.slice(0, 3).some((l) => l.slug === 'ai-year-review-2026'),
    );
    expect(from.map(([k]) => k).sort()).toEqual([
      'annual-goal-2027-monthly-action-plan',
      'my-user-manual-card',
      'newyear-goal-2027-weekly-plan',
      'yearend-thankyou-letter',
    ]);
  });
});

describe('1월 자동차세 연납 비교표(car-tax-annual-prepay-table)', () => {
  const { fm, body } = load('car-tax-annual-prepay-table');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['차량 종류·연식·배기량', '작년 자동차세 고지액', '보유 카드·간편결제 혜택', '연내 차량 판매·폐차']) {
      expect(body, w).toContain(w);
    }
    const header = tableRows(body).find((r) => r[0] === '항목');
    expect(header).toEqual(['항목', '연납 시', '6·12월 정기납부 시', '확인할 곳·마감일']);
  });

  it('공제율을 단정하지 않고 위택스·이택스 공식 확인과 2027년 1월 확인 필요를 안내한다', () => {
    expect(body).toContain('위택스(wetax.go.kr)');
    expect(body).toContain('이택스');
    expect(body).toContain('2027년 1월');
    expect(body).toContain('확인 필요');
    expect(body).toContain('공제율 5% 가정');
    expect(body).toContain('공제율을 단정하지 않는다');
    expect(fm.limits.join(' ')).toContain('연도와 신청 시기, 지자체 안내에 따라 달라질 수 있습니다');
    expect(fm.limits.join(' ')).toContain('확인하지 못했습니다');
  });

  it('⑥ 예시 할인액·예상 세액 계산이 맞다', () => {
    expect(Math.round(290_000 * 0.05)).toBe(14_500);
    expect(290_000 - 14_500).toBe(275_500);
    expect(145_000 * 2).toBe(290_000);
    expect(body).toContain('| 내는 금액(작년 고지액 290,000원 기준) | 275,500원(공제율 5% 가정) | 290,000원(145,000원 × 2) | 위택스 고지서 조회 |');
    expect(body).toContain('| 할인(공제)액 | 14,500원(290,000 × 5%, 가정) | 없음 | 공제율 확인 필요 — 위택스·이택스 |');
    expect(body).toContain('14,500원');
    expect(body).toContain('275,500원');
  });

  it('연내 판매·폐차 계획을 환급 확정 없이 확인 필요로 다룬다', () => {
    expect(body).toContain('연내 판매·폐차');
    expect(body).toContain('환급·정산 여부 확인 필요');
    expect(body).toContain('지자체 확인 필요');
    expect(body).toContain('환급액을 확정하지 않는다');
  });

  it('프롬프트가 가정값 표시와 원문 대조를 요구한다', () => {
    expect(body).toContain('내가 준 정보만 사용한다');
    expect(body).toContain('가정 공제율');
    expect(body).toContain('공식 확인 목록');
    expect(body).toContain('내가 원문과 대조할 것');
    expect(body).toContain('카드번호·계좌 정보가 보이면');
  });
});

describe('건강검진 결과지 4주 실천표(health-checkup-result-4week-plan)', () => {
  const { fm, body } = load('health-checkup-result-4week-plan');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['항목별 수치와 판정', '정상·주의·질환의심', '복용 중인 약', '평소 운동·음주·수면 습관']) {
      expect(body, w).toContain(w);
    }
    const header = tableRows(body).find((r) => r[0] === '검진 항목');
    expect(header).toEqual(['검진 항목', '내 수치·기준 범위', '재검·진료 필요 여부', '4주 실천 행동·점검일']);
  });

  it('⑥ 예시 실천표는 5행 이상이고 재검·진료 필요 여부와 4주 행동·점검일이 채워져 있다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && r[0] !== '검진 항목' && r[3].includes('점검('));
    expect(rows.length).toBeGreaterThanOrEqual(5);
    for (const r of rows) {
      expect(r[2], `${r[0]} 재검·진료`).toContain('결과지 판정');
      expect(r[3], `${r[0]} 점검일`).toMatch(/점검\(\d\/\d+\)/);
    }
    expect(body).toContain('가상');
  });

  it('6 예시 4주 점검 달력은 4주이고 날짜·요일이 달력과 맞다', () => {
    expect(dow(2027, 1, 5)).toBe('화');
    expect(dow(2027, 1, 12)).toBe('화');
    expect(dow(2027, 1, 19)).toBe('화');
    expect(dow(2027, 1, 26)).toBe('화');
    const header = tableRows(body).find((r) => r[0] === '주차');
    expect(header).toEqual(['주차', '점검일', '확인할 것', '체크']);
    for (const d of ['1/5(화)', '1/12(화)', '1/19(화)', '1/26(화)']) expect(body, d).toContain(d);
    const rows = tableRows(body).filter((r) => r.length === 4 && /^\d주$/.test(r[0]) && r[3] === '□');
    expect(rows).toHaveLength(4);
  });

  it('의학적 진단·처방을 대체하지 않는다는 안내와 주민번호 미입력 안내가 있다', () => {
    expect(body).toContain('의학적 진단·처방을 대체하지 않습니다');
    expect(body).toContain('주민번호');
    expect(body).toContain('보험증권번호');
    expect(fm.limits.join(' ')).toContain('의학적 진단·처방을 대체하지 않습니다');
    expect(fm.limits.join(' ')).toContain('개인정보는 입력하지 마세요');
  });

  it('프롬프트가 진단·처방 금지, 재검 확정 금지, 약 임의 변경 금지를 명시한다', () => {
    expect(body).toContain('의사가 아니고');
    expect(body).toContain('진단·처방을 하지 않아');
    expect(body).toContain('재검 여부를 확정하지 않는다');
    expect(body).toContain('약은 의사·약사 지시대로');
    expect(body).toContain('의료기관에 물어볼 질문 5개');
  });

  it('응급 신호 안내가 있다', () => {
    expect(body).toContain('흉통');
    expect(body).toContain('호흡곤란');
    expect(body).toContain('119');
  });
});
