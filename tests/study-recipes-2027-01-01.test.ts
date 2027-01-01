// 2027-01-01 [오토레시피 주제] 메일(분야: 공부) 신규 3편.
// 중복 판단:
// - 정보처리기사 실기 부분점수 채점표: 기존 study-wrong-answer-cause-notes(오답 원인 5가지 분류)는 틀린 이유 분류표지만,
//   이 레시피는 기출 문제·모범답안·내가 쓴 답안을 넣어 부분점수 기준 채점표(채점 결과·감점 사유·보완할 핵심 용어·다시 풀 날짜)를
//   만드는 것이라 입력·출력이 달라 별도 추가(서로 짝으로 연결).
// - 틀린 문제만 7일 재풀이 복습표: 기존 study-exam-7day-review-quiz 는 시험 범위 전체의 7일 계획 + 예상문제,
//   study-wrong-answer-cause-notes 는 원인 분류·다시 풀 순서까지라, 틀린 문제만 골라 날짜별 재풀이 간격과 통과 기준을
//   잡는 이 복습표와 입력·출력이 달라 별도 추가(각각 짝으로 연결).
// - 공무원 국어 문법 규칙 암기카드: 기존 study-textbook-chapter-exam-evidence-table 은 교재 챕터의 예상문제·답안 근거표라,
//   틀린 선지에서 헷갈린 규칙·반례·암기 문장·확인 문제를 뽑는 문법 규칙 암기카드와 달라 별도 추가.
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
  'study-practical-exam-partial-credit-grading': ['study'],
  'study-wrong-answer-7day-resolve-plan': ['study'],
  'study-korean-grammar-rule-cards': ['study'],
};
const SLUGS = Object.keys(TOPICS);
const NEW = new Set(SLUGS);
const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

describe('공부 신규 3편 공통 규격(2027-01-01)', () => {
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

    it(`${slug}: verified + verifiedAt(2027-01-01) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2027-01-01');
      expect(fm.updatedAt).toBe('2027-01-01');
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

    it(`${slug}: 제목·설명이 보장·과장을 약속하지 않는다`, () => {
      for (const w of ['보장합니다', '무조건', '완벽']) {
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

describe('정보처리기사 실기 부분점수 채점표(study-practical-exam-partial-credit-grading)', () => {
  const { fm, body } = load('study-practical-exam-partial-credit-grading');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['정보처리기사 실기', '모범답안', '내가 쓴 답안', '시험 날짜와 오늘 날짜', '배점과 채점 기준']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '채점 결과');
    expect(header).toEqual(['채점 결과', '감점 사유', '보완할 핵심 용어', '다시 풀 날짜']);
    expect(previewFor('study-practical-exam-partial-credit-grading')!.ko.table!.columns).toEqual([
      '채점 결과',
      '감점 사유',
      '보완할 핵심 용어',
      '다시 풀 날짜',
    ]);
  });

  it('⑥ 예시 점수 합계 검산이 맞다', () => {
    expect(3 + 2 + 1).toBe(6);
    expect(5 + 4 + 3).toBe(12);
    expect(body).toContain('3 + 2 + 1 = 6');
    expect(body).toContain('5 + 4 + 3 = 12');
    expect(body).toContain('1번 · 3/5점');
    expect(body).toContain('2번 · 2/4점');
    expect(body).toContain('3번 · 1/3점');
  });

  it('연습용 추정임을 밝히고 공식 채점으로 단정하지 않는다', () => {
    expect(body).toContain('연습용 추정');
    expect(body).toContain('공식 채점 결과가 아닙니다');
    expect(fm.limits.join(' ')).toContain('공식 채점 결과가 아닙니다');
    expect(body).toContain('부분점수 기준표');
    expect(body).toContain('다시 풀 우선순위');
    expect(body).toContain('보완 용어 목록');
  });

  it('프롬프트가 내 답안에 없는 내용을 맞은 것으로 치지 않게 하고 기준표를 먼저 요구한다', () => {
    expect(body).toContain('내 답안에 없는 내용을 맞은 것으로 치지 않는다');
    expect(body).toContain('문항 유형 | 만점 | 부분점수 기준 | 0점 기준');
    expect(body).toContain('채점 결과 | 감점 사유 | 보완할 핵심 용어 | 다시 풀 날짜');
    expect(fm.limits.join(' ')).toContain('저작권');
  });
});

describe('틀린 문제만 7일 재풀이 복습표(study-wrong-answer-7day-resolve-plan)', () => {
  const { fm, body } = load('study-wrong-answer-7day-resolve-plan');

  it('입력값 4개와 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['시험 날짜', '오늘 날짜', '하루 공부 가능 시간', '틀린 문제', '틀린 이유와 해설']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '오답 유형');
    expect(header).toEqual(['오답 유형', '틀린 이유', '재풀이 날짜', '통과 기준']);
    expect(previewFor('study-wrong-answer-7day-resolve-plan')!.ko.table!.columns).toEqual([
      '오답 유형',
      '틀린 이유',
      '재풀이 날짜',
      '통과 기준',
    ]);
  });

  it('⑥ 예시가 7일 날짜와 요일을 맞게 계산한다', () => {
    expect(body).toContain('시험 2027-01-21, 오늘 2027-01-13');
    expect(body).toContain('1/14 (D-7, 목요일)');
    expect(body).toContain('1/16 (D-5, 토요일)');
    expect(body).toContain('1/17 (D-4, 일요일)');
    expect(body).toContain('1/20 (D-1, 수요일)');
    expect(body).toContain('1/21 (시험일, 목요일)');
    expect(body).toContain('1/14, 1/16, 1/20');
    expect(body).toContain('1/14, 1/18');
    expect(body).toContain('1/15, 1/19');
    const times = [30, 20, 15, 0, 15, 20, 20, 0];
    expect(times.reduce((a, b) => a + b, 0)).toBe(120);
    expect(body).toContain('1/14 30분 ≤ 평일 40분');
    expect(body).toContain('시험 전날(1/20)은 새 문제 없이 통과 확인만');
  });

  it('하루 시간 제한과 간격 반복·통과 기준을 규칙으로 요구한다', () => {
    expect(body).toContain('하루 공부 가능 시간을 넘지 않게');
    expect(body).toContain('같은 문제는 최소 2번');
    expect(body).toContain('통과 기준');
    expect(body).toContain('날짜별 재풀이 목록');
    expect(body).toContain('통과 못 한 문제 보충 규칙');
    expect(body).toContain('해설에 없음');
    expect(body).toContain('확인 필요');
    expect(fm.limits.join(' ')).toContain('점수 향상이나 합격을 보장하지 않습니다');
  });

  it('프롬프트가 오답 유형 다섯 가지와 D-1 규칙을 요구한다', () => {
    expect(body).toContain('개념 부족 / 문제 조건 놓침 / 계산·표기 실수 / 비슷한 개념 혼동 / 시간 부족');
    expect(body).toContain('D-1은 새 문제 없이 통과 확인만 한다');
    expect(body).toContain('오답 유형 | 틀린 이유 | 재풀이 날짜 | 통과 기준');
    expect(body).toContain('날짜 | 다시 풀 문제 번호 | 예상 시간');
  });
});

describe('공무원 국어 문법 규칙 암기카드(study-korean-grammar-rule-cards)', () => {
  const { fm, body } = load('study-korean-grammar-rule-cards');

  it('입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['공무원 국어 문법', '틀린 문제와 선지', '내가 고른 답', '해설', '시험 날짜']) expect(body, w).toContain(w);
    const header = tableRows(body).find((r) => r[0] === '헷갈린 규칙');
    expect(header).toEqual(['헷갈린 규칙', '반례', '암기 문장', '확인 문제']);
    expect(previewFor('study-korean-grammar-rule-cards')!.ko.table!.columns).toEqual([
      '헷갈린 규칙',
      '반례',
      '암기 문장',
      '확인 문제',
    ]);
  });

  it('⑥ 예시에 헷갈린 규칙 4개와 반례·암기 문장·확인 문제·정답이 있다', () => {
    for (const w of ['금세', '금새', '오랜만에', '오랫만에', '할게', '할께', '로서', '로써']) expect(body, w).toContain(w);
    expect(body).toContain('표준어는');
    expect(body).toContain('확인 문제 정답 (가상)');
    expect(body).toContain('카드 앞뒤 목록 (가상)');
    expect(body).toContain('다시 볼 날짜 (가상');
    expect(body).toContain('자격은 로서, 수단은 로써');
    expect(tableRows(body).filter((r) => r.length === 4 && /^\d\. /.test(r[0])).length).toBeGreaterThanOrEqual(4);
  });

  it('해설에 없는 규칙을 지어내지 않게 하고 단정 문장을 거른다', () => {
    expect(body).toContain('해설에 없는 규칙·예문을 지어내지 않는다');
    expect(body).toContain('교재 확인 필요');
    expect(body).toContain('항상·절대');
    expect(body).toContain('보통');
    expect(fm.limits.join(' ')).toContain('시험 점수나 합격을 보장하지 않습니다');
    expect(fm.limits.join(' ')).toContain('저작권');
  });

  it('프롬프트가 선지마다 카드 1장과 다시 볼 날짜를 요구한다', () => {
    expect(body).toContain('선지마다 카드 1장');
    expect(body).toContain('1일 뒤·3일 뒤·7일 뒤');
    expect(body).toContain('헷갈린 규칙 | 반례 | 암기 문장 | 확인 문제');
    expect(body).toContain('확인 문제 정답과 다시 볼 날짜');
  });
});
