// daromy99/dodonext-hq #78 — 2호기 오토레시피 2차 보강 8선(투자 2·공부 2·업무 1·영어 3, 2026-12-20).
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
  'invest-dividend-stock-compare-table': ['invest'],
  'invest-pension-isa-account-compare': ['invest', 'money'],
  'study-certificate-d30-weekly-plan': ['study'],
  'study-long-text-3layer-summary': ['study', 'news'],
  'work-project-delay-risk-report': ['work'],
  'english-toeic-part7-evidence-table': ['english', 'study'],
  'english-opic-surprise-1min-skeleton': ['english'],
  'english-business-decline-email-tones': ['english', 'work'],
};
const SLUGS = Object.keys(TOPICS);
const INVEST = SLUGS.filter((s) => s.startsWith('invest-'));
const NEW = new Set(SLUGS);

describe('카테고리 2차 보강 8편 공통 규격', () => {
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

  it('8편은 다른 글에서 2회 이상 링크되고, 그중 기존 글에서도 1회 이상 들어온다', () => {
    for (const slug of SLUGS) {
      const from = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== slug && v.slice(0, 3).some((l) => l.slug === slug));
      expect(from.length, `${slug} inbound`).toBeGreaterThanOrEqual(2);
      expect(from.some(([k]) => !NEW.has(k)), `${slug}: 기존 글에서 들어오는 링크`).toBe(true);
    }
  });

  it('인바운드가 최소선(2)인 ai-year-review-2026 으로 가는 링크는 그대로 유지되고, 2026-12-21 초안 2편이 더해진다', () => {
    const from = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== 'ai-year-review-2026' && v.slice(0, 3).some((l) => l.slug === 'ai-year-review-2026'));
    expect(from.map(([k]) => k).sort()).toEqual([
      'annual-goal-2027-monthly-action-plan',
      'my-user-manual-card',
      'newyear-goal-2027-weekly-plan',
      'yearend-thankyou-letter',
    ]);
  });
});

describe('금융·투자 2편 YMYL 원칙(원문·검산·민감정보 미입력, 추천·전망·권유 금지)', () => {
  for (const slug of INVEST) {
    it(`${slug}: 세 원칙·투자 권유 아님·원금 손실·계산기 고지가 있다`, () => {
      const { fm, body } = load(slug);
      for (const word of ['원문 원칙', '검산 원칙', '민감정보 미입력 원칙', '투자 권유가 아닙니다', '원금 손실']) {
        expect(body, `${slug}: ${word}`).toContain(word);
      }
      expect(body).toContain('계산기');
      expect(fm.limits.join(' ')).toContain('투자 권유가 아닙니다');
    });

    it(`${slug}: 프롬프트가 추천·전망·점수·사고팔기 판단을 금지한다`, () => {
      const { body } = load(slug);
      const prompt = /```text\n([\s\S]*?)```/.exec(body.slice(body.indexOf('## ⑤')))![1];
      expect(prompt).toMatch(/권하지 않/);
      expect(prompt).toMatch(/예측|전망|점수/);
      expect(prompt).toMatch(/추천/);
    });
  }

  it('배당 비교표: 배당성향·배당률·증가율 산수가 맞다', () => {
    const { body } = load('invest-dividend-stock-compare-table');
    expect(((1200 / 2000) * 100).toFixed(1)).toBe('60.0');
    expect(((900 / 3000) * 100).toFixed(1)).toBe('30.0');
    expect(((1200 / 30000) * 100).toFixed(1)).toBe('4.0');
    expect(((900 / 45000) * 100).toFixed(1)).toBe('2.0');
    expect((((1200 - 1000) / 1000) * 100).toFixed(1)).toBe('20.0');
    expect((((900 - 600) / 600) * 100).toFixed(1)).toBe('50.0');
    for (const row of ['| 배당성향 | 60.0% | 30.0% | A가 30.0%p 높음 |', '| 2022 | 1,000 | 600 |', '| 2026 | 1,200 | 900 |', '| 4년 전 대비 증가율 | +20.0% | +50.0% | B가 30.0%p 큼 |']) {
      expect(body, row).toContain(row);
    }
    expect(body).toContain('+20.0%');
    expect(body).toContain('+50.0%');
  });

  it('연금저축·IRP·ISA 표: 모든 숫자가 가상이고 공제·초과분 계산이 맞다', () => {
    const { body, fm } = load('invest-pension-isa-account-compare');
    expect(5_000_000 * 0.15).toBe(750_000);
    expect(9_000_000 * 0.15).toBe(1_350_000);
    expect(10_000_000 - 9_000_000).toBe(1_000_000);
    expect(3_000_000 - 2_000_000).toBe(1_000_000);
    expect(1_000_000 * 0.1).toBe(100_000);
    for (const row of ['| 한도 안(납입 500만원) | 5,000,000 × 15% | 750,000원 |', '| 한도 초과(납입 1,000만원) | 9,000,000 × 15% | 1,350,000원 |', '| 초과분 세금(가상 10%) | 1,000,000 × 10% | 100,000원 |']) {
      expect(body, row).toContain(row);
    }
    expect(body).toContain('모두 가상');
    expect(fm.limits.join(' ')).toContain('가상');
  });

  it('제도 비교표는 가입·금융사 추천을 하지 않고 공식 기관 확인을 요구한다', () => {
    const { body } = load('invest-pension-isa-account-compare');
    expect(body).toContain('가입 추천');
    expect(body).toContain('공식 기관에 다시 확인할 질문');
  });
});

describe('공부·업무·영어 편 예시 일관성', () => {
  it('D-30 학습표: 날짜·요일·D-day가 달력과 맞고 총 시간 계산이 맞다', () => {
    const { body } = load('study-certificate-d30-weekly-plan');
    const exam = new Date(2027, 0, 30);
    const dow = (d: Date) => '일월화수목금토'[d.getDay()];
    expect(dow(exam)).toBe('토');
    const dayOf = (n: number) => new Date(2027, 0, 30 - n);
    const fmt = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}(${dow(d)})`;
    const weeks = [[30, 24], [23, 17], [16, 10], [9, 3], [2, 0]];
    for (const [a, b] of weeks) {
      const row = `${fmt(dayOf(a))}~${fmt(dayOf(b))} | D-${a}~D-${b}`;
      expect(body, row).toContain(row);
    }
    expect(1.5 * 5 + 3 * 2).toBe(13.5);
    expect(13.5 * 4).toBe(54);
    expect(54 + 1.5 * 2).toBe(57);
    expect(body).toContain('| 합계 | 54 + 3 | 57시간 |');
    expect(body).toContain('합격이나 점수를 보장하지 않습니다');
  });

  it('3단 요약표: 1·2·3단 구분과 원문 위치, 길이 비율 계산이 맞다', () => {
    const { body } = load('study-long-text-3layer-summary');
    for (const w of ['1단 한 줄 결론', '2단 핵심', '3단 근거', '원문 위치', '글에 없음']) expect(body, w).toContain(w);
    expect((360 / 1800) * 100).toBe(20);
    expect(body).toContain('360 ÷ 1,800 × 100 = 20.0%');
    expect(body).toContain('표절');
  });

  it('프로젝트 지연 보고: 영업일·진행률·요일이 맞고 사실/추정을 나눈다', () => {
    const { body } = load('work-project-delay-risk-report');
    const dow = (y: number, m: number, d: number) => '일월화수목금토'[new Date(y, m - 1, d).getDay()];
    expect(dow(2027, 1, 15)).toBe('금');
    expect(dow(2027, 1, 29)).toBe('금');
    let n = 0;
    for (let d = 18; d <= 29; d++) if (![0, 6].includes(new Date(2027, 0, d).getDay())) n++;
    expect(n).toBe(10);
    expect(((24 / 40) * 100).toFixed(1)).toBe('60.0');
    expect(((30 / 40) * 100).toFixed(1)).toBe('75.0');
    expect(body).toContain('2027-01-15(금)');
    expect(body).toContain('영업일 10일');
    for (const w of ['확인된 사실', '추정', '확인 필요', '결정 요청']) expect(body, w).toContain(w);
    expect(body).toContain('대안 비교표');
  });

  it('토익 파트7: 연습용 지문·문장 번호·근거 표가 있고 시험 문제·점수 약속이 없다', () => {
    const { body, fm } = load('english-toeic-part7-evidence-table');
    for (const w of ['S1.', 'S2.', 'S3.', 'S4.', '근거 문장 번호', '오답 원인 분류', '실제 시험 문제']) expect(body, w).toContain(w);
    expect(body).toContain('직접 만든 연습용');
    expect(body).toContain('ETS');
    expect((3 / 5) * 100).toBe(60);
    expect(body).toContain('3 ÷ 5 × 100 = 60.0%');
    expect(fm.limits.join(' ')).toContain('보장하지 않');
    const dow = (m: number, d: number) => '일월화수목금토'[new Date(2027, m - 1, d).getDay()];
    expect(dow(3, 12)).toBe('금');
    expect(dow(3, 15)).toBe('월');
    expect(body).toContain('Friday, March 12');
    expect(body).toContain('Monday, March 15');
  });

  it('오픽 돌발 1분 답변: 4칸 골격과 예시 답변 단어 수(100)가 본문과 같다', () => {
    const { body } = load('english-opic-surprise-1min-skeleton');
    for (const w of ['도입', '설명', '경험', '마무리', '연결 표현', '연습 체크표']) expect(body, w).toContain(w);
    const quote = /^> (I go to the library[^\n]+)$/m.exec(body)![1];
    expect(quote.split(/\s+/).length).toBe(100);
    expect(body).toContain('100단어');
    expect(body).toContain('발음과 억양을 평가하지 못합니다');
    expect(body).toContain('실제 시험 문제를 입력하지 않습니다');
  });

  it('영문 거절 이메일 3종: 세 톤의 단어 수가 본문 표기와 같고 이메일·전화번호가 없다', () => {
    const { body } = load('english-business-decline-email-tones');
    const count = (label: string) => {
      const i = body.indexOf(label);
      const block = body.slice(i).split('\n').filter((l) => l.startsWith('>')).slice(0, 6).map((l) => l.replace(/^>\s?/, '')).join(' ');
      return block.split(/\s+/).filter(Boolean).length;
    };
    expect(count('**① 정중 톤')).toBe(101);
    expect(count('**② 표준 톤')).toBe(59);
    expect(count('**③ 간결 톤')).toBe(33);
    expect(body).toContain('| 정중 | 101 |');
    expect(body).toContain('| 표준 | 59 |');
    expect(body).toContain('| 간결 | 33 |');
    for (const w of ['정중', '표준', '간결', '보내기 전 확인 목록', '제목 후보']) expect(body, w).toContain(w);
    expect(body).not.toMatch(/@/);
    const dow = (d: number) => '일월화수목금토'[new Date(2027, 0, d).getDay()];
    expect(dow(8)).toBe('금');
    expect(dow(15)).toBe('금');
  });
});
