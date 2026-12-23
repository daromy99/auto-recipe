// 2026-12-23 영어 3편(영문 이력서 성과 문장·호텔 취소 환불 영문 이메일·영어 면접 자기소개)
// 뮤즈 scoop99@agentmail.to 주제 메일(2026-12-23) 기준. 최근 배치처럼 verified(verifiedAt 2026-12-23)로 넣는다.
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
  'english-resume-achievement-bullets': ['english', 'work'],
  'english-hotel-cancellation-refund-email': ['english', 'life'],
  'english-interview-self-intro-followup': ['english', 'work'],
};
const SLUGS = Object.keys(TOPICS);
const NEW = new Set(SLUGS);
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const tableRows = (body: string) =>
  body
    .split('\n')
    .filter((l) => l.startsWith('| ') && !l.startsWith('| ---'))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

describe('영어 3편 공통 규격', () => {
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

    it(`${slug}: verified + verifiedAt(2026-12-23) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2026-12-23');
      expect(fm.updatedAt).toBe('2026-12-23');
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

    it(`${slug}: 콘텐츠 안전 검사(금지어·개인정보)를 통과한다`, () => {
      expect(scanContentSafety(raw)).toEqual([]);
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

describe('한글 경력 → 영문 이력서 성과 문장(english-resume-achievement-bullets)', () => {
  const { body } = load('english-resume-achievement-bullets');

  it('첨부 스펙의 입력값과 4칸 표 구조를 모두 담는다', () => {
    for (const w of ['지원 직무', '한글 경력', '채용공고 핵심 역량', '한글 원문', '영문 성과 문장', '강조 역량 키워드', '면접에서 설명할 근거']) {
      expect(body, w).toContain(w);
    }
    const header = tableRows(body).find((r) => r[0] === '한글 원문');
    expect(header).toEqual(['한글 원문', '영문 성과 문장', '강조 역량 키워드', '면접에서 설명할 근거']);
  });

  it('⑥ 예시의 영문 성과 문장 3개는 동사로 시작하고, 본문 단어 수 표기와 같으며 25단어 안쪽이다', () => {
    const rows = tableRows(body).filter((r) => r[0].includes('~') && r.length === 4);
    expect(rows).toHaveLength(3);
    const expected: Array<[string, RegExp, number]> = [
      ['Cut order processing time from 2 hours to 30 minutes by building a table that organizes 3,000 daily orders (Mar 2024–Jun 2026).', /^Cut\b/, 22],
      ['Reduced repeat inquiries by 40% by sorting 1,200 customer messages into 6 categories (Jan–Dec 2025).', /^Reduced\b/, 15],
      ['Built a weekly report table that 5 team members use to cut writing time from 3 hours to 20 minutes (Jul 2023–Feb 2024).', /^Built\b/, 23],
    ];
    expected.forEach(([sentence, verb, n], i) => {
      expect(rows[i][1], `행 ${i + 1}`).toBe(sentence);
      expect(sentence).toMatch(verb);
      expect(words(sentence), `행 ${i + 1} 단어 수`).toBe(n);
      expect(words(sentence)).toBeLessThanOrEqual(25);
      expect(body).toContain(`| ${i + 1} | 예 (${sentence.split(' ')[0]}) |`);
      expect(body).toContain(`| ${n} |`);
    });
  });

  it('프롬프트가 없는 숫자 지어내기 금지와 숫자 확인 필요 표시를 명시한다', () => {
    expect(body).toContain('숫자를 지어내지 않는다');
    expect(body).toContain('[숫자 확인 필요]');
    expect(body).toContain('채용 결과를 보장하지 않는다');
  });
});

describe('해외 호텔 예약 취소·환불 영문 이메일(english-hotel-cancellation-refund-email)', () => {
  const { body } = load('english-hotel-cancellation-refund-email');

  it('첨부 스펙의 입력값과 4칸 표 구조, 4가지 상황을 모두 담는다', () => {
    for (const w of ['예약번호', '체크인 날짜', '취소 사유', '요청 사항', '상황', '영문 이메일 문장', '한국어 뜻', '더 단호하게 바꿀 표현']) {
      expect(body, w).toContain(w);
    }
    for (const s of ['전액 환불 요청', '날짜 변경 요청', '수수료 면제 요청', '답변 기한 요청']) expect(body, s).toContain(`| ${s} |`);
    expect(body).not.toMatch(/@/);
  });

  it('⑥ 예시의 날짜와 요일이 달력과 맞고, 단호한 표현 열이 모두 채워져 있다', () => {
    const dow = (y: number, m: number, d: number) => '일월화수목금토'[new Date(y, m - 1, d).getDay()];
    expect(dow(2027, 2, 10)).toBe('수');
    expect(dow(2027, 2, 11)).toBe('목');
    expect(dow(2027, 1, 20)).toBe('수');
    expect(body).toContain('2027년 2월 10일(수)');
    expect(body).toContain('2027년 1월 20일(수)');
    expect(body).toContain('February 11, 2027');
    const rows = tableRows(body).filter((r) => ['전액 환불 요청', '날짜 변경 요청', '수수료 면제 요청', '답변 기한 요청'].includes(r[0]));
    expect(rows).toHaveLength(4);
    for (const r of rows) {
      expect(r).toHaveLength(4);
      expect(r[1].length, `${r[0]} 영문 문장`).toBeGreaterThan(20);
      expect(r[2].length, `${r[0]} 한국어 뜻`).toBeGreaterThan(5);
      expect(r[3].length, `${r[0]} 단호한 표현`).toBeGreaterThan(20);
    }
  });

  it('환불을 보장하지 않는다는 한계와 예약처 공식 안내 확인을 밝힌다', () => {
    expect(body).toContain('환불을 보장하지 않습니다');
    expect(body).toContain('요금 규정·약관 원문을 먼저 확인');
  });
});

describe('영어 면접 1분 자기소개·꼬리질문 답변표(english-interview-self-intro-followup)', () => {
  const { body } = load('english-interview-self-intro-followup');

  it('첨부 스펙의 입력값과 4칸 표 구조를 담는다', () => {
    for (const w of ['지원 회사·직무', '대표 경력 1', '대표 경력 2', '강점 1개', '약점 1개', '예상 질문', '30초 답변', '60초 확장 답변', '외울 핵심 표현']) {
      expect(body, w).toContain(w);
    }
    const header = tableRows(body).find((r) => r[0] === '예상 질문');
    expect(header).toEqual(['예상 질문', '30초 답변', '60초 확장 답변', '외울 핵심 표현']);
  });

  it('⑥ 예시 5행의 30초 답변은 60~75단어, 60초 답변은 120~150단어이고 점검표와 같다', () => {
    const answerRows = tableRows(body).filter((r) => r.length === 4 && r[1].split(/\s+/).length >= 40);
    expect(answerRows).toHaveLength(5);
    const checkRows = tableRows(body).filter((r) => r.length === 3 && /^\d+$/.test(r[1]));
    expect(checkRows).toHaveLength(5);
    answerRows.forEach((r, i) => {
      const q = r[0];
      const n30 = words(r[1]);
      const n60 = words(r[2]);
      expect(n30, `${q} 30초`).toBeGreaterThanOrEqual(60);
      expect(n30, `${q} 30초`).toBeLessThanOrEqual(75);
      expect(n60, `${q} 60초`).toBeGreaterThanOrEqual(120);
      expect(n60, `${q} 60초`).toBeLessThanOrEqual(150);
      expect(r[3].length, `${q} 핵심 표현`).toBeGreaterThan(15);
      expect(checkRows[i][0], `${q} 점검표 질문`).toContain(q.split(' (')[0]);
      expect(checkRows[i][1], `${q} 점검표 30초`).toBe(String(n30));
      expect(checkRows[i][2], `${q} 점검표 60초`).toBe(String(n60));
    });
  });

  it('꼬리질문 5개와 약점 보완·채용 결과 미보장 안내가 있다', () => {
    expect(body).toContain('꼬리질문 5개');
    expect(body).toContain('채용 결과를 보장하지 않습니다');
    expect(body).toContain('보완 노력 1개');
  });
});
