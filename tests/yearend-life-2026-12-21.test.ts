// 2026-12-21 연말·감정·자기이해 6편(생활·가족) — 2026-12-21 운영자 지시로 verified 승격. 사이트맵·색인 대상이다.
// 첨부 스펙 3편(감사 편지·나 사용설명서·감정 정리 일기) + 인스팅트 킬러 3편(순한맛 팩폭·두 문장 건배사·비전보드).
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

const SLUGS = [
  'yearend-thankyou-letter',
  'my-user-manual-card',
  'yearend-emotion-journal',
  'roast-my-year-2026-soft',
  'two-sentence-yearend-toast',
  'goal-2027-vision-board-wallpaper',
];
const NEW = new Set(SLUGS);

describe('연말·감정·자기이해 6편 공통 규격', () => {
  for (const slug of SLUGS) {
    const { raw, fm, body } = load(slug);

    it(`${slug}: 입문 9요소 레시피이고 4대 AI 도구(모두의 AI 포함)를 지원한다`, () => {
      expect(fm.track).toBe('beginner');
      expect(fm.template).toBe('nine');
      expect(fm.tools).toEqual(['claude-app', 'chatgpt', 'gemini-app', 'allai']);
      expect(fm.topics).toEqual(['life']);
      expect(fm.series).toBe('newyear-2027');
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

    it(`${slug}: verified + verifiedAt(2026-12-21) 이고 사이트맵·색인 대상이다`, () => {
      expect(fm.reviewStatus).toBe('verified');
      expect(fm.verifiedAt).toBe('2026-12-21');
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

  it('6편은 다른 글에서 2회 이상 링크된다', () => {
    for (const slug of SLUGS) {
      const from = Object.entries(RELATED_GUIDES).filter(([k, v]) => k !== slug && v.slice(0, 3).some((l) => l.slug === slug));
      expect(from.length, `${slug} inbound`).toBeGreaterThanOrEqual(2);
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
});

describe('연말 감사 편지·새해 인사말(yearend-thankyou-letter)', () => {
  const { body } = load('yearend-thankyou-letter');

  it('길이별 초안 3종·최종본·보내기 전 체크가 있다', () => {
    for (const w of ['길이별 초안 3종', '한 줄', '카드', '편지', '보내기 전 체크', '실명', '날짜', '호칭', '손으로 옮겨 적기']) {
      expect(body, w).toContain(w);
    }
  });

  it('프롬프트가 "내가 준 순간만 사용"과 추억 지어내기 금지를 명시한다', () => {
    expect(body).toContain('내가 준 "고마웠던 순간"과 "꼭 넣을 말"만 사용한다');
    expect(body).toContain('지어내지 않는다');
    expect(body).toContain('과장·보장·감정 강요 표현');
  });

  it('⑥ 예시의 글자 수가 본문 표기와 같고 규칙 범위 안에 있다', () => {
    const line = '올해 도와줘서 정말 고마웠어. 새해엔 더 자주 웃자!';
    const card =
      '올해 3월 이사 갈 때 하루 종일 도와줘서 정말 고마웠어. 덕분에 새 집 첫날부터 마음이 놓였어. 2027년엔 더 자주 웃고 함께하는 시간이 많았으면 좋겠어, 새해 복 많이 받아!';
    const letter =
      '이사 날 하루 종일 도와줘서 정말 고마웠어. 무거운 짐을 옮기고 정리하는 마지막까지 함께해 줘서 새 집 첫날부터 마음이 놓였어. 평소에 고맙다는 말을 자주 못 했지만 그날의 마음은 오래 기억하고 있어. 2027년에는 더 자주 웃고 좋아하는 일에 시간을 넉넉히 쓰길 바라. 새해에도 건강하고 좋은 일만 가득하길. 시간 될 때 따뜻한 차 한 잔 같이 마시자고 꼭 말하고 싶어.';
    for (const [s, label] of [
      [line, '한 줄'],
      [card, '카드'],
      [letter, '편지'],
    ] as const) {
      expect(body, label).toContain(s);
      expect(body, `${label} 글자 수 표기`).toContain(`(${s.length}자)`);
    }
    expect(line.length).toBeGreaterThanOrEqual(20);
    expect(line.length).toBeLessThanOrEqual(30);
    expect(card.length).toBeGreaterThanOrEqual(80);
    expect(card.length).toBeLessThanOrEqual(120);
    expect(letter.length).toBeGreaterThanOrEqual(200);
    expect(letter.length).toBeLessThanOrEqual(260);
    expect(card.split(/(?<=[.!?])\s+/).filter(Boolean).length).toBe(3);
    const letterSentences = letter.split(/(?<=[.!?])\s+/).filter(Boolean).length;
    expect(letterSentences).toBeGreaterThanOrEqual(4);
    expect(letterSentences).toBeLessThanOrEqual(6);
  });
});

describe('챗GPT 나 사용설명서(my-user-manual-card)', () => {
  const { body } = load('my-user-manual-card');

  it('첨부 스펙의 입력·출력 구조를 모두 담는다', () => {
    for (const w of [
      '사용설명서 카드 표',
      '좋아하는 것 5',
      '싫어하는 것 3',
      '지칠 때 회복하는 방법',
      '자주 오해받는 점',
      '듣고 싶은 말',
      '듣기 싫은 말',
      '공유용 한 줄 소개',
      '이럴 때 이렇게 대해 주세요',
    ]) {
      expect(body, w).toContain(w);
    }
  });

  it('성격 진단 단정 금지와 심리검사·의료 판단 아님을 밝힌다', () => {
    expect(body).toContain('MBTI');
    expect(body).toContain('심리검사·의료 판단이 아닙니다');
    expect(body).toContain('진단하지 않는다');
  });

  it('근거 있는 사실과 AI 추정을 구분하게 한다', () => {
    expect(body).toContain('근거가 있는 사실과 AI의 추정을 나눠서 받으세요');
    expect(body).toContain('[근거 있음]');
    expect(body).toContain('[추정]');
    expect(body).toContain('근거 확인표');
  });
});

describe('올해 감정 정리 일기(yearend-emotion-journal)', () => {
  const { body } = load('yearend-emotion-journal');

  it('첨부 스펙의 표·다짐·질문 구조를 담는다', () => {
    for (const w of ['감정 지도 표', '순간', '감정', '나를 도운 것', '내년 조정', '내년 한 줄 다짐', '한 달 뒤 다시 볼 질문 3개']) {
      expect(body, w).toContain(w);
    }
    expect((body.match(/^\| 기뻤던 날:/gm) ?? []).length).toBe(3);
    expect((body.match(/^\| 힘들었던 날:/gm) ?? []).length).toBe(3);
  });

  it('상담·치료가 아님과 전문가 도움 권고를 명시한다', () => {
    expect(body).toContain('상담이나 치료가 아닙니다');
    expect(body).toContain('2주 이상');
    expect(body).toContain('정신건강 전문가');
    expect(body).toContain('조언 없이 공감만');
  });
});

describe('순한맛 팩폭 결산(roast-my-year-2026-soft)', () => {
  const { body } = load('roast-my-year-2026-soft');

  it('순한맛 규칙(공격 금지·팩폭마다 칭찬·근거/추정 표시)이 있다', () => {
    for (const w of ['순한맛', '외모·능력 평가·소득·체중·건강·가족·관계', '반드시 인정하거나 칭찬', '근거 있음', '추정', '빼 줄 이야기']) {
      expect(body, w).toContain(w);
    }
  });
});

describe('두 문장 송년회 건배사(two-sentence-yearend-toast)', () => {
  const { body } = load('two-sentence-yearend-toast');

  it('두 문장 건배사 3종과 상황별 변형, 민감 주제 점검표가 있다', () => {
    for (const w of ['정확히 두 문장', '유쾌한', '따뜻한', '정중한', '상황별 변형', '민감 주제 점검표', '글자 수·읽는 시간 표']) {
      expect(body, w).toContain(w);
    }
  });

  it('⑥ 예시 글자 수와 읽는 시간(1초 5글자 올림)이 맞다', () => {
    const rows: Array<[string, string, number]> = [
      ['유쾌한', '올해 우리, 바쁘다는 말만 입에 달고도 한 해를 멋지게 넘겼습니다. 내년엔 바쁨 대신 웃음이 더 많길 바라며, 건배!', 65],
      ['따뜻한', '올해 함께해 준 것만으로도 충분히 고마운 한 해였습니다. 2027년에도 모두 건강하고 따뜻한 일만 가득하길 바라며, 건배!', 68],
      ['정중한', '한 해 동안 함께 애써 주신 것에 진심으로 감사드립니다. 2027년에도 모두의 건강과 행복을 기원하며, 건배!', 61],
    ];
    for (const [tone, text, len] of rows) {
      expect(text.length, tone).toBe(len);
      expect(text.length <= 70, `${tone}: 15초 안에 읽는 두 문장`).toBe(true);
      expect(body, `${tone} 문장`).toContain(text);
      expect(body, `${tone} 표`).toContain(`| ${tone} | ${len}자 | ${Math.ceil(len / 5)}초 |`);
    }
  });
});

describe('2027 목표 배경화면 비전보드(goal-2027-vision-board-wallpaper)', () => {
  const { body } = load('goal-2027-vision-board-wallpaper');

  it('세로 9:16 이미지 프롬프트 3개와 잠금화면·위젯 문구가 있다', () => {
    expect(body).toContain('Vertical 9:16');
    expect((body.match(/```text/g) ?? []).length).toBeGreaterThanOrEqual(4);
    for (const w of ['사진 느낌', '일러스트 느낌', '미니멀', 'no text', 'no people', '잠금화면 문구 3줄', '위젯 문구 1줄', '12자 이내']) {
      expect(body, w).toContain(w);
    }
  });

  it('잠금화면 문구는 12자 이내, 위젯 문구는 20자 이내다', () => {
    for (const line of ['10분이면 충분해', '천천히, 꾸준히', '오늘을 한 줄로']) {
      expect(body, line).toContain(line);
      expect(line.length, line).toBeLessThanOrEqual(12);
    }
    const widget = '2027: 매일 10분';
    expect(body).toContain(widget);
    expect(widget.length).toBeLessThanOrEqual(20);
  });
});

describe('기존 글 키워드 보강 — ai-year-review-2026', () => {
  const { fm, body } = load('ai-year-review-2026');

  it('제목·설명에 "챗GPT 나 성적표 / ChatGPT Wrapped" 검색어가 자연스럽게 들어간다', () => {
    expect(fm.title).toContain('챗GPT 나 성적표');
    expect(fm.title).toContain('ChatGPT Wrapped');
    expect(fm.description).toContain('챗GPT 나 성적표');
    expect(fm.description).toContain('ChatGPT Wrapped');
    expect(fm.title.length).toBeLessThanOrEqual(70);
    expect(fm.description.length).toBeLessThanOrEqual(160);
    const head = fm.description.slice(0, 120);
    expect(head).toContain('무료');
    expect(head).toMatch(/준비 \d+분/);
    expect(head).toContain('키워드');
  });

  it('본문 ① 도입에도 검색어가 한 번 들어간다', () => {
    expect(body).toContain('챗GPT 나 성적표(ChatGPT Wrapped)');
  });
});
