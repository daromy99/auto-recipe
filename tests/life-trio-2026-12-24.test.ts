// 2026-12-24 생활 3편(전월세 원상복구·보증금 반환 체크표·실손보험 청구 서류 누락 방지 체크표·냉장고·팬트리 7일 식단·장보기 목록)
// 뮤즈 주제 메일(2026-12-24, 분야: 생활) 기준. 최근 배치처럼 verified(verifiedAt 2026-12-24)로 넣는다.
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
  'moveout-restoration-deposit-checklist': ['life', 'money'],
  'indemnity-insurance-claim-docs-checklist': ['life', 'money'],
  'fridge-pantry-7day-meal-plan': ['life', 'money'],
};
const SLUGS = Object.keys(TOPICS);
const NEW = new Set(SLUGS);
const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const dow = (y: number, m: number, d: number) => '일월화수목금토'[new Date(y, m - 1, d).getDay()];
const won = (s: string) => Number(s.replace(/[*,\s원]/g, ''));

describe('생활 3편 공통 규격', () => {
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

    it(`${slug}: verified + verifiedAt(2026-12-24) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2026-12-24');
      expect(fm.updatedAt).toBe('2026-12-24');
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

  it('3편은 다른 글에서 2회 이상 링크되고, 그중 기존 글에서도 1회 이상 들어온다', () => {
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

describe('전월세 이사 전 원상복구·보증금 반환 체크표(moveout-restoration-deposit-checklist)', () => {
  const { fm, body } = load('moveout-restoration-deposit-checklist');

  it('첨부 스펙의 입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['계약 만료일', '입주 때 사진', '하자 목록', '계약서 특약', '지금 눈에 띄는 파손·오염']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '점검 항목');
    expect(header).toEqual(['점검 항목', '찍어둘 사진·증거', '집주인에게 보낼 문구', '완료 여부']);
  });

  it('⑥ 예시 체크표는 8행 이상이고 완료 여부가 모두 비어 있으며, 하자 구분표가 있다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && r[0] !== '점검 항목' && r[3] === '□' && r[0] !== '구분' && r[1] !== '내용');
    expect(rows.length).toBeGreaterThanOrEqual(8);
    for (const r of rows) {
      expect(r[1].length, `${r[0]} 사진·증거`).toBeGreaterThan(5);
      expect(r[2].length, `${r[0]} 보낼 문구`).toBeGreaterThan(10);
    }
    expect(body).toContain('원래 있던 하자');
    expect(body).toContain('내가 새로 낸 훼손');
  });

  it('⑥ 예시 날짜가 맞고, 집주인에게 보낼 문구 2종과 보내기 전 확인 목록이 있다', () => {
    expect(dow(2027, 2, 28)).toBe('일');
    expect(dow(2027, 2, 27)).toBe('토');
    expect(body).toContain('2027년 2월 28일');
    expect(body).toContain('2027년 2월 27일');
    expect(body).toContain('퇴거 전 점검 안내');
    expect(body).toContain('보증금 반환 요청(내용증명 후보)');
    expect(body).toContain('보내기 전 확인 목록');
  });

  it('프롬프트가 특약을 반영하고 법률 판단을 확정하지 않는다', () => {
    expect(body).toContain('법률 자문이 아니야');
    expect(body).toContain('계약서 특약과 법령·판례 확인이 필요하다고 알려 준다');
    expect(body).toContain('원상복구 범위나 보증금 반환을 확정하지 않는다');
    expect(body).toContain('압박·위협 표현은 쓰지 않는다');
  });

  it('자연 마모·임차권등기명령·주민번호 미입력 같은 한계와 안내가 있다', () => {
    expect(body).toContain('자연 마모');
    expect(body).toContain('임차권등기명령');
    expect(body).toContain('내용증명');
    expect(body).toContain('주민번호');
    expect(body).toContain('계좌 정보');
    expect(fm.limits.join(' ')).toContain('법률 자문이 아닙니다');
  });
});

describe('실손보험 청구 서류 누락 방지 체크표(indemnity-insurance-claim-docs-checklist)', () => {
  const { fm, body } = load('indemnity-insurance-claim-docs-checklist');

  it('첨부 스펙의 입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['진료일', '병원 종류', '진료·약제비 영수증에 적힌 항목', '입원·수술 여부']) expect(body, w).toContain(w);
    for (const w of ['필요 서류', '발급처', '발급 방법', '제출 여부']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '필요 서류');
    expect(header).toEqual(['필요 서류', '발급처', '발급 방법', '제출 여부']);
  });

  it('⑥ 예시 서류 표는 6행 이상이고 제출 여부가 모두 비어 있다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && r[3] === '□' && r[0] !== '필요 서류');
    expect(rows.length).toBeGreaterThanOrEqual(6);
    for (const r of rows) {
      expect(r[1].length, `${r[0]} 발급처`).toBeGreaterThanOrEqual(2);
      expect(r[2].length, `${r[0]} 발급 방법`).toBeGreaterThan(5);
    }
    for (const w of ['진료비 계산서·영수증', '진료비 세부산정내역서', '처방전', '약제비 계산서·영수증', '보험금 청구서', '신분증']) {
      expect(body, w).toContain(w);
    }
  });

  it('⑥ 예시 금액 합계가 맞고 구간 판단과 제출 경로가 있다', () => {
    expect(12000 + 30000).toBe(42000);
    expect(body).toContain('급여 진찰료 12,000원 + 비급여 주사 30,000원 = **42,000원**');
    expect(body).toContain('3만원 초과~10만원 이하');
    expect(body).toContain('실손24');
    expect(body).toContain('제출 경로 메모');
  });

  it('프롬프트가 지급 여부를 확정하지 않고 주민번호·계좌 정보 미입력을 명시한다', () => {
    expect(body).toContain('보험사가 아니고 보장 여부를 판단하지 않아');
    expect(body).toContain('보험증권번호는 프롬프트에 넣지 않습니다');
    expect(body).toContain('주민번호·계좌 정보·보험증권번호가 보이면 지우라고 알려 준다');
    expect(body).toContain('항목과 가상 금액만');
  });

  it('청구 기한(상법 제662조 3년)과 표준화·간소화 안내 확인일이 있다', () => {
    expect(body).toContain('상법 제662조');
    expect(body).toContain('3년');
    expect(body).toContain('손해보험협회 소비자포털');
    expect(body).toContain('2026-12-24 확인');
    expect(fm.limits.join(' ')).toContain('보험금 지급을 보장하지 않습니다');
  });
});

describe('냉장고·팬트리 재고로 짜는 7일 식단·장보기 목록(fridge-pantry-7day-meal-plan)', () => {
  const { fm, body } = load('fridge-pantry-7day-meal-plan');

  it('첨부 스펙의 입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['남은 재료와 유통기한', '가족 인원', '못 먹는 재료', '이번 주 장보기 예산']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '날짜·끼니');
    expect(header).toEqual(['날짜·끼니', '메뉴', '소진할 재고', '사야 할 것']);
  });

  it('⑥ 예시 식단은 7일 × 3끼 21행이고 날짜와 요일이 달력과 맞는다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && /^12\/\d{2}\([일월화수목금토]\) (아침|점심|저녁)$/.test(r[0]));
    expect(rows).toHaveLength(21);
    rows.forEach((r, i) => {
      const dayOffset = Math.floor(i / 3);
      const m = /^12\/(\d{2})\(([일월화수목금토])\)/.exec(r[0])!;
      expect(Number(m[1]), r[0]).toBe(24 + dayOffset);
      expect(m[2], r[0]).toBe(dow(2026, 12, 24 + dayOffset));
      expect(r[1].length, `${r[0]} 메뉴`).toBeGreaterThan(1);
      expect(r[2].length, `${r[0]} 소진할 재고`).toBeGreaterThan(0);
      expect(r[3].length, `${r[0]} 사야 할 것`).toBeGreaterThan(0);
    });
    // 못 먹는 재료(매운 음식·땅콩)는 메뉴에 넣지 않는다.
    for (const r of rows) {
      expect(r[1], r[0]).not.toMatch(/김치|고추장|고춧가루|땅콩|매운/);
    }
  });

  it('⑥ 예시 장보기 목록 합계와 예산, 줄인 뒤 합계가 맞다', () => {
    const shopHeader = tableRows(body).find((r) => r[0] === '품목');
    expect(shopHeader).toEqual(['품목', '수량', '예상 가격(가상)', '합계']);
    const shopRows = tableRows(body).filter((r) => r.length === 4 && /^\d[\d,]*원$/.test(r[3]) && !r[0].startsWith('**'));
    expect(shopRows.length).toBeGreaterThanOrEqual(12);
    const total = shopRows.reduce((n, r) => n + won(r[3]), 0);
    expect(total).toBe(131100);
    expect(body).toContain('**131,100원**');
    expect(body).toContain('120,000원');
    expect(body).toContain('11,100원');
    expect(body).toContain('**117,100원**');
    expect(body).toContain('2,900원');
    expect(131100 - 117100).toBe(14000);
    expect(120000 - 117100).toBe(2900);
  });

  it('프롬프트가 유통기한이 짧은 재료 우선·못 먹는 재료 제외·없는 재료 금지를 명시한다', () => {
    expect(body).toContain('유통기한이 짧은 재료일수록 앞 날짜에 배치');
    expect(body).toContain('"못 먹는 재료"가 들어가는 메뉴는 만들지 않는다');
    expect(body).toContain('이미 있는 재료는 다시 사지 않는다');
    expect(body).toContain('버려야 할 재료와 보관 방법');
    expect(body).toContain('의사·영양사 안내 확인');
  });

  it('가족 이름·병력 대신 가명과 재료 정보만 쓰도록 안내한다', () => {
    expect(body).toContain('어른 A');
    expect(body).toContain('아이 B');
    expect(body).toContain('가상 금액');
    expect(fm.limits.join(' ')).toContain('가상 예시입니다');
  });
});
