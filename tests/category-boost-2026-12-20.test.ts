// daromy99/dodonext-hq #77 — 2호기 한 자릿수 카테고리(투자·공부·영어·업무) 12선 보강(2026-12-20).
// 운영자가 이슈에서 verified 발행 조건 충족을 지시해 verified(verifiedAt 2026-12-20)로 올렸다.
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
  'invest-fund-two-compare-table': ['invest'],
  'invest-three-statements-checklist': ['invest', 'study'],
  'invest-annual-report-risk-table': ['invest', 'news'],
  'study-cornell-lecture-notes': ['study'],
  'study-wrong-answer-cause-notes': ['study'],
  'study-exam-7day-review-quiz': ['study'],
  'english-roleplay-10min-drill': ['english'],
  'english-shadowing-sentence-table': ['english'],
  'english-meeting-30sec-script': ['english', 'work'],
  'work-meeting-minutes-action-items': ['work'],
  'work-email-tone-three-versions': ['work'],
  'work-weekly-report-table': ['work'],
};
const SLUGS = Object.keys(TOPICS);
const INVEST = SLUGS.filter((s) => s.startsWith('invest-'));
const NEW = new Set(SLUGS);

describe('카테고리 보강 12편 공통 규격', () => {
  for (const slug of SLUGS) {
    const { raw, fm, body } = load(slug);

    it(`${slug}: 입문 9요소 레시피이고 4대 AI 도구(모두의 AI 포함)를 지원한다`, () => {
      expect(fm.track).toBe('beginner');
      expect(fm.template).toBe('nine');
      expect(fm.tools).toEqual(['claude-app', 'chatgpt', 'gemini-app', 'allai']);
      expect(fm.topics).toEqual(TOPICS[slug]);
      expect(fm.monthlyCost).toBe('0원(무료 AI 사용 시)');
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

    it(`${slug}: verified + verifiedAt(2026-12-20) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2026-12-20');
      expect(isRecipeIndexable(raw)).toBe(true);
    });

    it(`${slug}: 결과 미리보기와 내부 링크 짝 3개가 있고 짝은 relatedSlugs 와 같다`, () => {
      expect(previewFor(slug), `${slug} 미리보기`).toBeTruthy();
      const links = curatedRelated(slug, 3);
      expect(links).toHaveLength(3);
      expect(links.map((l) => l.slug).sort()).toEqual([...fm.relatedSlugs].sort());
    });

    it(`${slug}: 빈칸 예시([예: …])와 흔한 막힘 해결법, 한국어 안내가 있다`, () => {
      expect(body).toMatch(/\[예: [^\]]+\]/);
      expect(body).toContain('흔한 막힘 해결법');
      expect(body).toContain('모두의 AI');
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

  it('12편은 다른 글에서 2회 이상 링크되고, 그중 기존 글에서도 1회 이상 들어온다', () => {
    for (const slug of SLUGS) {
      const from = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== slug && v.slice(0, 3).some((l) => l.slug === slug));
      expect(from.length, `${slug} inbound`).toBeGreaterThanOrEqual(2);
      expect(from.some(([k]) => !NEW.has(k)), `${slug}: 기존 글에서 들어오는 링크`).toBe(true);
    }
  });
});

describe('금융·투자 3편 YMYL 원칙(원문·검산·민감정보 미입력, 추천·전망·권유 금지)', () => {
  for (const slug of INVEST) {
    it(`${slug}: 세 원칙·투자 권유 아님·원금 손실·계산기 고지가 있다`, () => {
      const { fm, body } = load(slug);
      expect(fm.topics).toContain('invest');
      for (const word of ['원문 원칙', '검산 원칙', '민감정보 미입력 원칙', '투자 권유가 아닙니다', '원금 손실']) {
        expect(body, `${slug}: ${word}`).toContain(word);
      }
      expect(body).toContain('계산기');
      expect(fm.limits.join(' ')).toContain('투자 권유가 아닙니다');
    });

    it(`${slug}: 프롬프트가 추천·전망·사고팔기 판단을 금지한다`, () => {
      const { body } = load(slug);
      const prompt = /```text\n([\s\S]*?)```/.exec(body.slice(body.indexOf('## ⑤')))![1];
      expect(prompt).toMatch(/권하지 않/);
      expect(prompt).toMatch(/예측|전망|점수/);
    });
  }

  it('ETF 비교표: 두 상품 비교표 계산이 맞다(1,000만원 × 0.15% / 0.45%)', () => {
    const { body } = load('invest-fund-two-compare-table');
    expect(10_000_000 * 0.0015).toBe(15000);
    expect(Math.round(10_000_000 * 0.0045)).toBe(45000);
    expect(body).toContain('| 상품 A | 10,000,000 × 0.15% | 15,000원 |');
    expect(body).toContain('| 상품 B | 10,000,000 × 0.45% | 45,000원 |');
    expect(body).toContain('| 차이 | 45,000 − 15,000 | 30,000원 |');
    expect(body).toContain('A가 약 6.25배');
    expect(5000 / 800).toBe(6.25);
  });

  it('3표 체크리스트: 비율과 교차 검산 산수가 맞다', () => {
    const { body } = load('invest-three-statements-checklist');
    expect(600 / 400).toBe(1.5);
    expect((520 / 380).toFixed(3)).toBe('1.368');
    expect(750 + 750).toBe(1500);
    expect(110 - 80 - 20).toBe(10);
    expect(90 / 1200).toBe(0.075);
    for (const row of [
      '600 ÷ 400 × 100 = 150.0%',
      '520 ÷ 380 × 100 = 136.8%',
      '750 ÷ 750 × 100 = 100.0%',
      '700 ÷ 700 × 100 = 100.0%',
      '90 ÷ 1,200 × 100 = 7.5%',
      '100 ÷ 1,000 × 100 = 10.0%',
    ]) {
      expect(body, row).toContain(row);
    }
    expect(body).toContain('자산총계 1,500 = 부채총계 750 + 자본총계 750');
  });

  it('리스크 요약표: 가능성 점수를 넣지 않고 원문 인용·위치를 요구한다', () => {
    const { body } = load('invest-annual-report-risk-table');
    expect(body).toContain('점수를 매기지 않으며');
    expect(body).toContain('원문 위치');
    expect(body).toContain('한 글자도 바꾸지 말고');
  });
});

describe('공부·영어·업무 편의 예시 일관성', () => {
  it('오답노트: 원인별 개수 합이 문제 수(5)와 같다', () => {
    const { body } = load('study-wrong-answer-cause-notes');
    const counts = [...body.matchAll(/^\| (개념 모름|문제 잘못 읽음|계산·표기 실수|비슷한 개념 헷갈림|시간 부족) \| (\d+) \|$/gm)].map((m) => Number(m[2]));
    expect(counts).toEqual([0, 1, 2, 1, 1]);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(5);
    expect(2 * (8 + 5)).toBe(26);
    expect(8 * 5).toBe(40);
    expect(12 * 15).toBe(180);
  });

  it('시험 7일: D-7~D-1이 모두 있고 예상문제는 연습용임을 밝힌다', () => {
    const { body } = load('study-exam-7day-review-quiz');
    for (let d = 1; d <= 7; d++) expect(body, `D-${d}`).toContain(`| D-${d} |`);
    expect(body).toContain('연습용');
    expect(body).toContain('실제 시험 출제와 관계없습니다');
  });

  it('코넬식: 단서·노트·요약 세 칸과 복습 질문 5개, 정답이 따로 있다', () => {
    const { body } = load('study-cornell-lecture-notes');
    for (const w of ['단서', '노트', '요약', '복습 질문 5개', '정답:']) expect(body, w).toContain(w);
  });

  it('영어 10분 역할극: 2분·6분·2분 틀이 있고 기존 상황극과 링크로 구분된다', () => {
    const { body, fm } = load('english-roleplay-10min-drill');
    for (const w of ['2분 준비', '6분 역할극', '2분 정리', '내일 다시 말할 문장 3개']) expect(body, w).toContain(w);
    expect(body).toContain('(/guides/english-conversation-roleplay)');
    expect(fm.limits.join(' ')).toContain('발음');
  });

  it('쉐도잉 표: 문장 8개이고 발음 평가를 하지 않는다', () => {
    const { body } = load('english-shadowing-sentence-table');
    const rows = [...body.matchAll(/^\| ([1-8]) \| .+ \| 0\/5 \|$/gm)];
    expect(rows).toHaveLength(8);
    expect(body).toContain('발음과 억양을 평가하지 못합니다');
  });

  it('회의 발언: 예시 스크립트의 단어 수(57)가 본문 표기와 같다', () => {
    const { body } = load('english-meeting-30sec-script');
    const quote = /^> (I'd like to suggest[^\n]+)$/m.exec(body)![1];
    expect(quote.split(/\s+/).length).toBe(57);
    expect(body).toContain('57단어');
  });

  it('회의록·주간보고: 담당·기한을 지어내지 않고 확인 필요로 남긴다', () => {
    for (const slug of ['work-meeting-minutes-action-items', 'work-weekly-report-table']) {
      const { body } = load(slug);
      expect(body, slug).toContain('확인 필요');
      expect(body, slug).toContain('만들지 않는다');
    }
  });

  it('회의록 예시의 날짜·요일이 2026년 달력과 같다', () => {
    const { body } = load('work-meeting-minutes-action-items');
    const dow = (m: number, d: number) => '일월화수목금토'[new Date(2026, m - 1, d).getDay()];
    for (const d of [23, 24, 28]) expect(body, `12월 ${d}일`).toContain(`12월 ${d}일(${dow(12, d)})`);
  });

  it('이메일 톤 3종: 정중·표준·간결과 보내기 전 확인 목록이 있고 이메일·전화번호가 없다', () => {
    const { body } = load('work-email-tone-three-versions');
    for (const w of ['정중', '표준', '간결', '보내기 전 확인 목록', '제목 후보']) expect(body, w).toContain(w);
    expect(body).not.toMatch(/@/);
  });
});
