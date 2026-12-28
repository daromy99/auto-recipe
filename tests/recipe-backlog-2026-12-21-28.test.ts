// 2026-12-28 미적용 [오토레시피 주제] 메일(12-21, 12-22, 12-25, 12-26, 12-28) 신규 10편.
// 뮤즈 주제 메일 중 기존 레시피와 겹치지 않는 알짜 주제만 9요소 템플릿 verified(verifiedAt 2026-12-28)로 넣는다.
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
  'work-quote-comparison-table': ['work'],
  'work-handover-checklist': ['work'],
  'study-textbook-chapter-exam-evidence-table': ['study'],
  'winter-break-lecture-catchup-schedule': ['study'],
  'invest-fund-disclosure-reading-checklist': ['invest'],
  'invest-ipo-subscription-disclosure-checklist': ['invest'],
  'work-team-kpi-quarterly-plan-2027': ['work'],
  'work-contract-renewal-diff-table': ['work'],
  'english-delivery-damage-exchange-cs-replies': ['english', 'work'],
  'english-us-uk-immigration-qa-cards': ['english', 'life'],
};
const SLUGS = Object.keys(TOPICS);
const NEW = new Set(SLUGS);
const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const dow = (y: number, m: number, d: number) => '일월화수목금토'[new Date(y, m - 1, d).getDay()];

describe('미적용 주제 일괄 반영 10편 공통 규격', () => {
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

    it(`${slug}: verified + verifiedAt(2026-12-28) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2026-12-28');
      expect(fm.updatedAt).toBe('2026-12-28');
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

  it('10편은 다른 글에서 2회 이상 링크되고, 그중 기존 글에서도 1회 이상 들어온다', () => {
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

describe('거래처 견적서 3장 비교표(work-quote-comparison-table)', () => {
  const { fm, body } = load('work-quote-comparison-table');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['품목별 금액', '납기', '결제조건', 'A/S 조건', '부가세 포함 여부']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '비교 항목');
    expect(header).toEqual(['비교 항목', 'A사', 'B사', 'C사·주의할 조건']);
  });

  it('⑥ 예시 부가세 포함 총액과 차이 계산이 맞다', () => {
    expect(Math.round(3_000_000 * 1.1)).toBe(3_300_000);
    expect(Math.round(3_100_000 * 1.1 + 100_000)).toBe(3_510_000);
    expect(3_300_000 - 2_800_000).toBe(500_000);
    expect(body).toContain('| A사 | 3,000,000 × 1.1 | 3,300,000원 |');
    expect(body).toContain('| B사 | 2,800,000 (부가세 포함) | 2,800,000원 |');
    expect(body).toContain('| C사 | 3,100,000 × 1.1 + 100,000 | 3,510,000원 |');
    expect(body).toContain('500,000원');
  });

  it('프롬프트가 업체 추천을 금지하고 원문 대조 목록을 요구한다', () => {
    expect(body).toContain('업체를 추천하거나 점수를 매기지 않는다');
    expect(body).toContain('견적서에 없으면 "견적서에 없음"이라고 적는다');
    expect(body).toContain('추가로 물어볼 질문 5개');
    expect(body).toContain('견적서 원문 대조 목록');
  });

  it('한계에 법적 판단을 하지 않는다는 안내와 가상 금액 안내가 있다', () => {
    expect(fm.limits.join(' ')).toContain('법적 판단은 이 가이드가 하지 않습니다');
    expect(body).toContain('가상 금액');
  });
});

describe('휴가·퇴사 전 인수인계서(work-handover-checklist)', () => {
  const { fm, body } = load('work-handover-checklist');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['매일·매주 하는 일', '진행 중 업무', '거래처·담당자', '자주 쓰는 파일 위치']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '업무');
    expect(header).toEqual(['업무', '주기·마감', '현재 상태', '후임자가 먼저 확인할 것']);
  });

  it('⑥ 예시 체크리스트는 8행 이상이고 주기·상태·확인할 것이 채워져 있다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && r[0] !== '업무' && /^(매일|매주|매월|\d+월)/.test(r[1]));
    expect(rows.length).toBeGreaterThanOrEqual(8);
    for (const r of rows) {
      expect(r[2].length, `${r[0]} 상태`).toBeGreaterThan(0);
      expect(r[3].length, `${r[0]} 확인할 것`).toBeGreaterThan(5);
    }
    expect(body).toContain('완료 체크 목록');
    expect(body).toContain('누락 점검 질문 5개');
  });

  it('프롬프트가 비밀번호·개인정보 금지와 메모에 있는 업무만 쓰기를 명시한다', () => {
    expect(body).toContain('비밀번호·계정·인증번호·고객 개인정보가 보이면 표에 넣지 말고 지우라고 알려 준다');
    expect(body).toContain('내가 준 메모에 있는 업무만 사용한다');
    expect(body).toContain('안내 메시지 초안을 세 줄로');
  });

  it('계정 정보를 인수인계서에 적지 않는다는 안내가 있다', () => {
    expect(fm.limits.join(' ')).toContain('계정 비밀번호·개인정보·대외비 자료를 그대로 적지 마세요');
    expect(body).toContain('회사의 정해진 이관 절차');
  });
});

describe('교재 한 챕터 시험 예상문제·답안 근거표(study-textbook-chapter-exam-evidence-table)', () => {
  const { fm, body } = load('study-textbook-chapter-exam-evidence-table');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['챕터와 쪽수 범위', '시험 범위', '교수 강조 포인트', '내가 어려워하는 부분', '챕터 요약']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '예상문제');
    expect(header).toEqual(['예상문제', '모범답안 핵심', '근거 문장(페이지)', '암기 키워드']);
  });

  it('⑥ 예시 문제는 5개이고 페이지·암기 키워드·연습용 안내가 있다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && /^\d\. \((상|중|하)\)/.test(r[0]));
    expect(rows).toHaveLength(5);
    for (const r of rows) {
      expect(r[1].length, `${r[0]} 모범답안`).toBeGreaterThan(5);
      expect(r[2], `${r[0]} 근거 페이지`).toMatch(/\(p\.\d+\)/);
      expect(r[3].length, `${r[0]} 키워드`).toBeGreaterThan(1);
    }
    expect(body).toContain('연습용이며 실제 시험 출제와 관계없습니다');
    expect(body).toContain('가상 교재');
    expect(body).toContain('암기 카드 목록');
  });

  it('프롬프트가 쪽수·문장을 지어내지 않게 하고 짧은 인용만 쓰게 한다', () => {
    expect(body).toContain('요약에 없는 문장·쪽수·개념을 지어내지 않는다');
    expect(body).toContain('"교재 확인 필요"');
    expect(body).toContain('근거 문장은 한 줄 인용까지만 쓴다');
    expect(body).toContain('틀리기 쉬운 개념 5개');
  });

  it('한계에 저작권·출제 미보장 안내가 있다', () => {
    expect(fm.limits.join(' ')).toContain('저작권이 있습니다');
    expect(fm.limits.join(' ')).toContain('실제 출제를 맞히거나 점수를 보장하지 않으며');
  });
});

describe('밀린 인강 완강·복습 일정표(winter-break-lecture-catchup-schedule)', () => {
  const { fm, body } = load('winter-break-lecture-catchup-schedule');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['강의 목차와 각 강의 시간', '방학 기간', '하루 시청 가능 시간', '복습 요일']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '날짜');
    expect(header).toEqual(['날짜', '들을 강의', '소요 시간', '복습·퀴즈 체크']);
  });

  it('⑥ 예시 날짜·요일이 달력과 맞고 총 시청 시간 계산이 맞다', () => {
    expect(dow(2027, 1, 4)).toBe('월');
    expect(dow(2027, 1, 6)).toBe('수');
    expect(dow(2027, 1, 10)).toBe('일');
    expect(dow(2027, 1, 11)).toBe('월');
    const rows = tableRows(body).filter((r) => r.length === 4 && /^\d+\/\d+\([일월화수목금토]\)$/.test(r[0]));
    expect(rows.length).toBeGreaterThanOrEqual(8);
    for (const r of rows) {
      const m = /^(\d+)\/(\d+)\(([일월화수목금토])\)$/.exec(r[0])!;
      expect(Number(m[1])).toBe(1);
      expect(m[3], r[0]).toBe(dow(2027, 1, Number(m[2])));
      expect(r[3], r[0]).toBe('□');
    }
    expect(8 * 30).toBe(240);
    expect(60 + 60 + 60 + 30 + 30).toBe(240);
    expect(30 + 30).toBe(60);
    expect(body).toContain('| 전체 강의 시간 | 8강 × 30분 | 240분(4시간) |');
    expect(body).toContain('예비일');
    expect(body).toContain('복습: 1~4강 요약·퀴즈');
  });

  it('프롬프트가 하루 가능 시간·복습 요일·예비일 규칙을 명시한다', () => {
    expect(body).toContain('하루 시청 가능 시간을 넘기지 않는다');
    expect(body).toContain('복습 요일에는 새 강의를 넣지 않고');
    expect(body).toContain('예비일을 하루 이상 남기고');
    expect(body).toContain('완강이나 성적을 보장하지 않는다');
  });

  it('한계에 달력 재확인과 저작권 안내가 있다', () => {
    expect(fm.limits.join(' ')).toContain('달력으로 다시 확인하세요');
    expect(fm.limits.join(' ')).toContain('녹화·공유하지 말고');
  });
});

describe('상장지수펀드 투자설명서 읽기(invest-fund-disclosure-reading-checklist)', () => {
  const { fm, body } = load('invest-fund-disclosure-reading-checklist');

  it('금융·투자 원칙 문구와 프롬프트 금지 규칙이 있다', () => {
    for (const word of ['원문 원칙', '검산 원칙', '민감정보 미입력 원칙', '투자 권유가 아닙니다', '원금 손실']) {
      expect(body, word).toContain(word);
    }
    expect(fm.limits.join(' ')).toContain('투자 권유가 아닙니다');
    expect(body).toContain('계산기');
    const prompt = /```text\n([\s\S]*?)```/.exec(body.slice(body.indexOf('## ⑤')))![1];
    expect(prompt).toMatch(/권하지 않/);
    expect(prompt).toMatch(/예측|전망|점수/);
    expect(prompt).toMatch(/추천/);
  });

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['비교할 상장지수펀드', '투자설명서·월간보고서 원문', '비교 기준일', '가정 금액']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '확인 항목');
    expect(header).toEqual(['확인 항목', '공시에서 찾을 위치', '적어둘 숫자', '주의해서 볼 문구']);
  });

  it('⑥ 예시 표에 총보수·추적오차·분배금과 주의 문구가 있고 산수가 맞다', () => {
    for (const w of ['총보수(연)', '추적오차', '분배금 지급 주기', '분배금 지급 기준일']) expect(body, w).toContain(w);
    expect(10_000_000 * 0.0015).toBe(15_000);
    expect(10_000_000 * 0.0025).toBe(25_000);
    expect(Math.round((0.35 - 0.08) * 100)).toBe(27);
    expect(body).toContain('| 상품 A | 10,000,000 × 0.15% | 15,000원 |');
    expect(body).toContain('| 상품 B | 10,000,000 × 0.25% | 25,000원 |');
    expect(body).toContain('0.35%p − 0.08%p = 0.27%p');
    expect(body).toContain('공시에 없음');
    expect(body).not.toContain('ETF');
    expect(body).not.toContain('수익률');
  });

  it('사실과 해석을 분리하고 추천·평가를 하지 않는다', () => {
    expect(body).toContain('사실(원문 숫자)과 해석(가능한 읽기)을 나눠 쓴다');
    expect(body).toContain('"더 좋다·유리하다" 같은 평가나 점수는 쓰지 않는다');
    expect(body).toContain('내가 계산기로 검산할 것');
  });
});

describe('기업공개(IPO) 청약 전 공시 확인표(invest-ipo-subscription-disclosure-checklist)', () => {
  const { fm, body } = load('invest-ipo-subscription-disclosure-checklist');

  it('금융·투자 원칙 문구와 프롬프트 금지 규칙이 있다', () => {
    for (const word of ['원문 원칙', '검산 원칙', '민감정보 미입력 원칙', '투자 권유가 아닙니다', '원금 손실']) {
      expect(body, word).toContain(word);
    }
    expect(fm.limits.join(' ')).toContain('투자 권유가 아닙니다');
    expect(body).toContain('계산기');
    const prompt = /```text\n([\s\S]*?)```/.exec(body.slice(body.indexOf('## ⑤')))![1];
    expect(prompt).toMatch(/권하지 않/);
    expect(prompt).toMatch(/예측|전망|점수/);
    expect(prompt).toMatch(/추천/);
  });

  it('입력값과 4칸 표 구조를 모두 담고 금지어 공모주가 없다', () => {
    for (const w of ['기업공개 기업명', '증권신고서 원문', '청약 예정일', '총 상장 예정 지분']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '일정·물량 항목');
    expect(header).toEqual(['일정·물량 항목', '공시 수치', '청약 전 확인할 점', '출처 쪽수·항목명']);
    expect(body).not.toContain('공모주');
  });

  it('⑥ 예시 일정 요일과 비율 검산이 맞다', () => {
    expect(dow(2027, 2, 1)).toBe('월');
    expect(dow(2027, 2, 4)).toBe('목');
    expect(dow(2027, 2, 12)).toBe('금');
    expect(3_000_000 / 5_000_000).toBe(0.6);
    expect(2_000_000 / 10_000_000).toBe(0.2);
    expect(100 * 10_000 * 0.5).toBe(500_000);
    expect(body).toContain('| 의무보유확약 비율 | 3,000,000 ÷ 5,000,000 × 100 | 60% |');
    expect(body).toContain('| 유통가능물량 비율 | 2,000,000 ÷ 10,000,000 × 100 | 20% |');
    expect(body).toContain('| 청약 증거금 (100주×10,000원 가정) | 100 × 10,000 × 50% | 500,000원 |');
    for (const w of ['환불일', '의무보유확약', '유통가능물량', 'p.88', 'p.90']) expect(body, w).toContain(w);
  });

  it('정정 공시·증권사 공고 확인과 사실/해석 분리를 안내한다', () => {
    expect(body).toContain('정정 신고서');
    expect(body).toContain('증권사 공고');
    expect(body).toContain('사실(원문 숫자)과 해석(가능한 읽기)을 나눠 쓴다');
    expect(body).toContain('내가 계산기로 검산할 것');
  });
});

describe('2027년 팀 업무계획 분기별 KPI 실행표(work-team-kpi-quarterly-plan-2027)', () => {
  const { fm, body } = load('work-team-kpi-quarterly-plan-2027');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['올해 실적', '미달 원인', '내년 목표', '인력·예산 제약']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '분기 목표');
    expect(header).toEqual(['분기 목표', '핵심지표(KPI)', '담당·협업부서', '점검 기준']);
  });

  it('⑥ 실행표가 1~4분기를 2줄씩 담고 중간 목표 검산이 맞다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && /^[1-4]분기:/.test(r[0]));
    expect(rows).toHaveLength(8);
    for (const q of ['1분기:', '2분기:', '3분기:', '4분기:']) {
      expect(rows.filter((r) => r[0].startsWith(q))).toHaveLength(2);
    }
    expect(20 * 0.9).toBe(18);
    expect(20 * 0.85).toBe(17);
    expect(20 * 0.8).toBe(16);
    expect(1500 * 0.7).toBe(1050);
    expect(((1500 - 1200) / 1200) * 100).toBe(25);
    expect(body).toContain('20 × 0.9 = 18분');
    expect(body).toContain('20 × 0.85 = 17분');
    expect(body).toContain('20 × 0.8 = 16분');
    expect(body).toContain('1,500 × 0.7 = 1,050건');
    expect(body).toContain('(1,500 − 1,200) ÷ 1,200 × 100 = 25%');
    expect(body).toContain('KPI 정의표');
    expect(body).toContain('첫 2주 행동 목록');
  });

  it('프롬프트가 제약 안에서만 계획하고 달성을 보장하지 않게 한다', () => {
    expect(body).toContain('내가 정한 인력·예산 제약 안에서만 계획한다');
    expect(body).toContain('목표 달성 가능성을 보장하지 않는다');
    expect(body).toContain('가명(예: 담당 A, 운영 B)만 쓴다');
  });

  it('한계에 인사·평가 결정을 하지 않는다는 안내가 있다', () => {
    expect(fm.limits.join(' ')).toContain('평가·보상·인사에 관한 결정은 이 가이드가 하지 않습니다');
  });
});

describe('거래처 계약 갱신안 비교표(work-contract-renewal-diff-table)', () => {
  const { fm, body } = load('work-contract-renewal-diff-table');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['기존 계약서 가림본', '갱신안 가림본', '꼭 지킬 조건', '계약 상대와 기간']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '조항');
    expect(header).toEqual(['조항', '기존안', '갱신안', '확인·협의 포인트']);
  });

  it('⑥ 예시 비교표는 8개 조항을 담고 금액 차이 계산이 맞다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && r[0] !== '조항' && r[1] !== '조건');
    expect(rows.length).toBeGreaterThanOrEqual(8);
    expect(1_100_000 - 1_000_000).toBe(100_000);
    expect(((100_000 / 1_000_000) * 100).toFixed(0)).toBe('10');
    expect(body).toContain('1,100,000 − 1,000,000 = 100,000원');
    expect(body).toContain('100,000 ÷ 1,000,000 × 100 = 10%');
    expect(body).toContain('미충족(협의 필요)');
    expect(body).toContain('법무 확인 필요');
    expect(body).toContain('협의할 질문 5개');
  });

  it('프롬프트가 법적 판단과 서명·발송을 하지 않게 한다', () => {
    expect(body).toContain('법률 자문이 아니야');
    expect(body).toContain('계약 내용의 법적 효력이나 위법 여부를 판단하지 않는다');
    expect(body).toContain('서명·날인·발송을 대신 하지 않는다');
    expect(body).toContain('없는 조항·금액·날짜를 지어내지 않는다');
  });

  it('한계에 법률 자문 아님과 개인정보 가림 안내가 있다', () => {
    expect(fm.limits.join(' ')).toContain('법률 자문이 아닙니다');
    expect(body).toContain('주민번호');
    expect(body).toContain('계좌 정보');
  });
});

describe('해외 고객 CS 영문 답변 3종(english-delivery-damage-exchange-cs-replies)', () => {
  const { fm, body } = load('english-delivery-damage-exchange-cs-replies');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['주문 상품', '문제 상황', '배송 현황', '제안할 해결책']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '상황');
    expect(header).toEqual(['상황', '영어 답변 문장', '한국어 뜻', '보내기 전 확인할 정보']);
  });

  it('⑥ 예시 표는 배송 지연·파손·교환 3행이고 날짜 요일이 맞다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && ['배송 지연', '파손', '교환'].includes(r[0]));
    expect(rows).toHaveLength(3);
    for (const r of rows) {
      expect(r[1], `${r[0]} 영어`).toMatch(/Dear Customer A/);
      expect(r[2], `${r[0]} 뜻`).toMatch(/Customer A/);
      expect(r[3], `${r[0]} 확인`).toMatch(/주문번호 A1234/);
    }
    expect(dow(2027, 1, 2)).toBe('토');
    expect(dow(2027, 1, 8)).toBe('금');
    expect(body).toContain('2027년 1월 2일은 토요일, 1월 8일은 금요일');
    expect(body).toContain('제목 후보');
    expect(body).toContain('보내기 전 확인 목록');
  });

  it('프롬프트가 내가 정한 해결책만 제안하고 개인정보를 쓰지 않게 한다', () => {
    expect(body).toContain('내가 정한 해결책(재발송·환불·부분 환불)만 제안한다');
    expect(body).toContain('내가 정하지 않은 금액·할인·보상은 새로 만들지 않는다');
    expect(body).toContain('주소·이메일·카드번호·계좌 정보는 쓰지 않는다');
    expect(body).toContain('"확인 후 안내"');
  });

  it('한계에 정책 확인·보상 범위·배송 기록 확인 안내가 있다', () => {
    expect(fm.limits.join(' ')).toContain('환불·재발송 규정과 동료 확인을 거치세요');
    expect(fm.limits.join(' ')).toContain('실제 기록으로 확인해야 합니다');
  });
});

describe('미국·영국 입국심사 예상 질문 답변 카드(english-us-uk-immigration-qa-cards)', () => {
  const { fm, body } = load('english-us-uk-immigration-qa-cards');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['여행 목적', '체류 기간', '숙소 이름·도시', '귀국 항공편 날짜', '직업']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '심사관 질문');
    expect(header).toEqual(['심사관 질문', '내 답변 문장', '한국어 뜻', '꼬리질문 대비 한 문장']);
  });

  it('⑥ 예시 카드는 6개 질문을 담고 날짜 요일이 맞다', () => {
    const rows = tableRows(body).filter((r) => r.length === 4 && r[0].endsWith('?'));
    expect(rows.length).toBeGreaterThanOrEqual(6);
    for (const q of [
      'What is the purpose of your visit?',
      'How long will you stay?',
      'Where will you be staying?',
      'When do you fly back?',
      'What do you do for a living?',
    ]) {
      expect(rows.some((r) => r[0] === q), q).toBe(true);
    }
    for (const r of rows) {
      expect(r[1].length, `${r[0]} 답변`).toBeGreaterThan(5);
      expect(r[2].length, `${r[0]} 뜻`).toBeGreaterThan(2);
      expect(r[3].length, `${r[0]} 꼬리질문`).toBeGreaterThan(5);
    }
    expect(dow(2027, 3, 7)).toBe('일');
    expect(dow(2027, 3, 14)).toBe('일');
    expect(body).toContain('공항에서 쓸 확인 문장 5개');
    expect(body).toContain('외우는 순서');
  });

  it('프롬프트가 내 정보만 쓰고 입국을 보장하지 않게 한다', () => {
    expect(body).toContain('내가 준 여행 정보만 사용한다');
    expect(body).toContain('입국 허가를 보장한다고 말하지 않는다');
    expect(body).toContain('"확인 필요"');
    expect(body).toContain('Could you repeat the question, please?');
  });

  it('한계에 공식 기관 안내 확인과 사실만 말하기 안내가 있다', () => {
    expect(fm.limits.join(' ')).toContain('입국을 보장하지 않습니다');
    expect(fm.limits.join(' ')).toContain('CBP·대사관');
    expect(fm.limits.join(' ')).toContain('UKVI');
  });
});
