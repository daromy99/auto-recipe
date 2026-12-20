// daromy99/dodonext-hq #33~#36 — 2호기 신규 9편(2026-12-20).
// 운영자 검수 전이라 draft(noindex·사이트맵 제외)이다. 검수 뒤 verified 로 바꾸면 자동으로 사이트맵에 들어간다.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRecipe } from '../scripts/lib/recipe';
import { isRecipeIndexable } from '../src/lib/indexing';
import { previewFor } from '../src/data/result-previews';
import { curatedRelated } from '../src/data/related-guides';

const DIR = join(process.cwd(), 'src/content/recipes');
const load = (slug: string) => {
  const raw = readFileSync(join(DIR, `${slug}.md`), 'utf8');
  const r = parseRecipe(raw);
  return { raw, fm: (r.frontmatter ?? {}) as Record<string, any>, body: r.body };
};

const TOPIC_BY_SLUG: Record<string, string[]> = {
  'work-yearend-report-2026': ['work'],
  'invest-asset-tracker-sheet': ['invest', 'money'],
  'english-sentence-correction-3levels': ['english', 'work'],
  'opic-mock-test-feedback': ['english'],
  'invest-financial-statement-reading': ['invest', 'news'],
  'invest-trade-journal-review': ['invest', 'study'],
  'subscription-autopay-check': ['money'],
  'seollal-2027-prep-plan': ['life', 'money'],
  'winter-break-study-schedule': ['study', 'english', 'life'],
};
const SLUGS = Object.keys(TOPIC_BY_SLUG);
const INVEST = ['invest-asset-tracker-sheet', 'invest-financial-statement-reading', 'invest-trade-journal-review'];

describe('신규 9편 공통 규격', () => {
  for (const slug of SLUGS) {
    const { raw, fm, body } = load(slug);

    it(`${slug}: 입문 9요소 레시피이고 4대 AI 도구(모두의 AI 포함)를 지원한다`, () => {
      expect(fm.track).toBe('beginner');
      expect(fm.template).toBe('nine');
      expect(fm.tools).toEqual(['claude-app', 'chatgpt', 'gemini-app', 'allai']);
      expect(fm.topics).toEqual(TOPIC_BY_SLUG[slug]);
      expect(fm.monthlyCost).toBe('0원(무료 AI 사용 시)');
    });

    it(`${slug}: 제목 90자 이내, 설명 160자 이내, 첫 120자에 무료·소요시간이 있다`, () => {
      expect(fm.title).toContain('｜');
      expect(fm.title.length).toBeLessThanOrEqual(90);
      expect(fm.description.length).toBeLessThanOrEqual(160);
      const head = fm.description.slice(0, 120);
      expect(head).toContain('무료');
      expect(head).toMatch(/준비 \d+분/);
    });

    it(`${slug}: 운영자 검수 전 draft 이고 사이트맵·색인에서 제외된다`, () => {
      expect(fm.reviewStatus).toBe('draft');
      expect(fm.verifiedAt).toBeUndefined();
      expect(fm.reviewApproved).toBeUndefined();
      expect(isRecipeIndexable(raw)).toBe(false);
      // verified + verifiedAt 으로 바꾸면 색인 대상이 된다(사이트맵 누락 방지: 승격 시 코드 변경이 필요 없다).
      expect(isRecipeIndexable(raw.replace('reviewStatus: draft', 'reviewStatus: verified'))).toBe(true);
    });

    it(`${slug}: 결과 미리보기와 내부 링크 짝 3개가 있다`, () => {
      expect(previewFor(slug), `${slug} 미리보기`).toBeTruthy();
      expect(curatedRelated(slug, 3)).toHaveLength(3);
    });

    it(`${slug}: 빈칸 예시([예: …])와 흔한 막힘 해결법, 한국어 안내가 있다`, () => {
      expect(body).toMatch(/\[예: [^\]]+\]/);
      expect(body).toContain('흔한 막힘 해결법');
      expect(body).toContain('모두의 AI');
    });
  }
});

describe('금융·투자 3편 YMYL 원칙(원문·검산·민감정보 미입력)', () => {
  for (const slug of INVEST) {
    it(`${slug}: 원문·검산·민감정보 미입력 원칙과 투자 권유 아님 고지가 있다`, () => {
      const { fm, body } = load(slug);
      expect(fm.topics).toContain('invest');
      for (const word of ['원문 원칙', '검산 원칙', '민감정보 미입력 원칙', '투자 권유가 아닙니다', '원금 손실']) {
        expect(body, `${slug}: ${word}`).toContain(word);
      }
      expect(body).toContain('계산기');
      expect(fm.limits.join(' ')).toContain('투자 권유가 아닙니다');
    });
  }
});

describe('시즌·영어 편의 사실 기준', () => {
  it('설 명절: 2027년 설 연휴 날짜와 요일이 사이트 기준표와 같다', () => {
    const { body } = load('seollal-2027-prep-plan');
    for (const row of [
      '| 2월 6일 | 토 | 설날 전날 |',
      '| 2월 7일 | 일 | 설날 |',
      '| 2월 8일 | 월 | 설날 다음 날 |',
      '| 2월 9일 | 화 | 대체공휴일(설날이 일요일과 겹침) |',
    ]) {
      expect(body, row).toContain(row);
    }
    expect(body).toContain('checkedAt 2026-12-20');
    expect(body).toContain('/guides/holiday-leave-plan-2027');
  });

  it('영어 3단 비교는 초급·자연스러운·비즈니스를 모두 갖고, 오픽은 공식 시험 대체가 아님을 밝힌다', () => {
    const a = load('english-sentence-correction-3levels').body;
    for (const w of ['초급', '자연스러운', '비즈니스']) expect(a).toContain(w);
    const b = load('opic-mock-test-feedback').body;
    expect(b).toContain('연습용');
    expect(b).toContain('공식');
    expect(b).toContain('보장하지 않습니다');
  });
});
