---
title: "AI 토큰 비용 줄이는 하이브리드 워크플로 (Claude Code + Gemini)"
description: "설계·코드·검증은 Claude Code로, 대량 요약은 파이프라인 안의 저렴한 Gemini 모델로 나누고 해시 캐시와 숫자 검증으로 비용과 오류를 함께 줄이는 방법입니다."
tools: [claude-code, gemini]
level: setup
goals: [collect-summarize, zero-cost]
topics: [ai]
reviewStatus: verified
verifiedAt: 2026-11-29
updatedAt: 2026-11-29
estimatedMinutes: 45
prerequisites:
  - Claude Code 사용 환경
  - Gemini API 키 (Google AI Studio에서 발급)
  - 요약할 원본 데이터를 JSON 등으로 저장하는 수집 단계
monthlyCost: "구독·API 요금"
alwaysOnPc: false
requiredAccounts: ["Claude", "Google AI Studio"]
featured: false
---

## ① 한눈에 요약

AI 비용은 "무엇에 어떤 모델을 쓰느냐" 로 크게 갈립니다. 이 레시피는 역할을 둘로 나눕니다.

| 역할 | 맡길 도구 | 이유 |
| --- | --- | --- |
| 설계, 코드 작성, 검증, 디버깅 | Claude Code | 저장소 전체를 읽고 판단해야 해서 성능이 중요하다 |
| 파이프라인 안의 대량 반복 요약 | Gemini의 저렴한 모델 | 같은 형식의 작업을 많이 하므로 단가가 중요하다 |

여기에 세 가지 안전장치를 더합니다.

1. AI는 문장(설명문)만 쓴다. 숫자, 날짜, 주소(URL)는 원본에서 그대로 가져온다.
2. 요약 결과에 나온 숫자가 원본에도 있는지 검사한다(그라운딩 체크). 없으면 AI 문장을 버리고 원문 기반 대체 문구를 쓰며, 그 페이지는 noindex로 둔다.
3. 원본 해시로 캐시한다. 원본이 안 바뀐 항목은 다시 요약하지 않는다.

절감 폭은 데이터 크기, 변경 빈도, 모델 선택에 따라 달라지므로 이 글은 구체적인 비율을 제시하지 않습니다. 직접 계산해 보세요: [AI 비용 계산기](/tools/ai-cost-calculator).

> 모델 이름, 가격, 무료 한도는 자주 바뀝니다. 아래는 2026-11 기준이며, 각 공급사의 공식 가격 페이지를 확인하세요.

## ② 준비물

- Claude Code: 파이프라인 코드를 만들고 검증하는 데 씁니다.
- Gemini API 키: 자리표시자 `YOUR_GEMINI_API_KEY`. 실제 값은 환경변수나 Secrets에만 둡니다.
- 모델 이름은 변수로 관리합니다(`GEMINI_MODEL`). 모델이 바뀌거나 폐기될 때 코드를 고치지 않으려는 목적입니다.
- 원본 데이터가 항목별 JSON으로 저장되어 있고, 항목마다 원본 해시가 계산되어 있는 상태. 해시 방법은 [공공데이터 API 중복 제거 패턴](/dev/public-data-api-dedupe-typescript) 레시피를 참고하세요.

## ③ 폴더 구조

```text
.
├─ CLAUDE.md                    # Claude Code 작업 규칙
├─ data/
│  └─ items/                    # 항목별 JSON (raw + 요약 결과)
├─ scripts/
│  ├─ summarize.ts              # 캐시 확인 -> Gemini 호출 -> 검증
│  ├─ lib/
│  │  ├─ grounding.ts           # 숫자 그라운딩 체크
│  │  └─ prompt.ts              # 프롬프트 템플릿
│  └─ ai/gemini.ts              # API 클라이언트
└─ tests/
   └─ grounding.test.ts
```

## ④ 복붙 설정 파일

### 1) 프롬프트: AI에게 숫자를 쓰게 하지 않는다

```ts
// scripts/lib/prompt.ts
export function buildPrompt(sourceText: string): string {
  return [
    '아래 원문을 한국어 두세 문장으로 요약하세요.',
    '규칙:',
    '- 원문에 없는 내용을 추가하지 마세요.',
    '- 숫자, 날짜, 금액, 주소는 원문에 적힌 그대로만 쓰세요. 바꾸거나 계산하지 마세요.',
    '- 판단, 추천, 전망은 쓰지 마세요.',
    '',
    '원문:',
    sourceText,
  ].join('\n');
}
```

### 2) 숫자 그라운딩 체크

```ts
// scripts/lib/grounding.ts
/** 쉼표를 제거한 숫자 토큰을 추출한다. 예: "1,200" -> "1200" */
export function extractNumbers(text: string): string[] {
  return (text.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, ''));
}

/** 요약에 나온 숫자가 모두 원문에도 있으면 통과. 하나라도 없으면 실패. */
export function isGrounded(summary: string, source: string): boolean {
  const sourceNums = new Set(extractNumbers(source));
  return extractNumbers(summary).every((n) => sourceNums.has(n));
}
```

```ts
// tests/grounding.test.ts
import { describe, expect, it } from 'vitest';
import { isGrounded } from '../scripts/lib/grounding';

describe('isGrounded', () => {
  it('원문에 있는 숫자는 통과', () => {
    expect(isGrounded('신청 기간은 30일입니다', '접수 30일간 진행')).toBe(true);
  });
  it('원문에 없는 숫자가 나오면 실패', () => {
    expect(isGrounded('최대 500명 모집', '모집 인원은 별도 공지')).toBe(false);
  });
});
```

이 검사는 완벽하지 않습니다. 원문의 "3월 1일" 을 요약이 "3/1" 로 바꿔 쓰면 형식이 달라 통과하지 못할 수 있고, 반대로 숫자가 맞아도 맥락이 틀린 문장은 잡지 못합니다. "명백한 환각을 걸러내는 1차 방어선" 으로 쓰고, 중요한 항목은 사람이 표본 검수합니다.

### 3) 캐시와 폴백

```ts
// scripts/summarize.ts
import { generate, QuotaStop } from './ai/gemini';
import { buildPrompt } from './lib/prompt';
import { isGrounded } from './lib/grounding';

interface Item {
  id: string;
  rawText: string;
  rawHash: string; // 원본 필드만으로 계산한 해시
  summary?: string;
  summarizedFrom?: string; // 요약에 쓴 원본 해시
  needsReview?: boolean; // true 면 페이지를 noindex 로 둔다
}

/** 원문 앞부분을 잘라 만든 대체 문구. AI 없이도 만들 수 있는 안전한 기본값. */
const fallbackSummary = (text: string) => text.replace(/\s+/g, ' ').slice(0, 120);

export async function summarizeAll(items: Item[]): Promise<void> {
  for (const item of items) {
    // 1) 캐시: 원본이 안 바뀌었고 이미 검증을 통과한 요약이 있으면 건너뛴다
    if (item.summary && item.summarizedFrom === item.rawHash && !item.needsReview) continue;

    try {
      const text = await generate(buildPrompt(item.rawText));
      // 2) 그라운딩: 원문에 없는 숫자가 있으면 AI 문장을 버린다
      if (isGrounded(text, item.rawText)) {
        item.summary = text.trim();
        item.needsReview = false;
      } else {
        item.summary = fallbackSummary(item.rawText);
        item.needsReview = true; // 검수 전까지 noindex
      }
      item.summarizedFrom = item.rawHash;
    } catch (e) {
      if (e instanceof QuotaStop) break; // 한도 문제면 오늘은 여기까지
      item.summary ??= fallbackSummary(item.rawText);
      item.needsReview = true;
    }
  }
}
```

`gemini.ts` 클라이언트(스로틀, 재시도, 연속 429 중단)는 [GitHub Actions + Gemini 일일 업데이트](/dev/github-actions-gemini-daily-update) 레시피의 코드를 그대로 쓰면 됩니다.

### 4) CLAUDE.md의 역할 분담 규칙

```markdown
## AI 사용 원칙
- 코드 설계, 구현, 리뷰는 Claude Code가 한다.
- 파이프라인(scripts/)의 요약 호출은 GEMINI_MODEL 변수가 가리키는 저렴한 모델만 쓴다.
- 요약문에는 원본에 없는 숫자·날짜·URL을 쓰지 않는다. 검사는 scripts/lib/grounding.ts 가 한다.
- 모델 이름을 코드에 직접 쓰지 않는다.
```

## ⑤ 단계

1. 수집 단계에서 항목별 원본 해시(`rawHash`)를 계산해 저장합니다. 요약이나 분류 같은 파생 값은 해시에 넣지 않습니다.
2. Claude Code에게 ④의 `prompt.ts`, `grounding.ts`, `summarize.ts` 를 만들게 하고, 그라운딩 테스트가 통과하는지 확인합니다.
3. 소량(예: 5개 항목)으로 실제 호출을 돌립니다. 요약이 자연스러운지, 그라운딩 실패가 얼마나 나는지 봅니다.
4. 같은 입력으로 한 번 더 돌려 두 번째 실행에서 API 호출이 0건인지 확인합니다. 캐시가 동작하는 것입니다.
5. 원본을 일부러 고친 항목만 다시 요약되는지 확인합니다.
6. `needsReview: true` 인 항목은 페이지에서 noindex를 적용하고, 사람이 확인한 뒤 해제하도록 합니다.
7. 모델을 바꿔 비교하고 싶다면 `GEMINI_MODEL` 값만 바꿔 같은 5개 항목으로 품질을 비교합니다. 단가는 [AI 비용 계산기](/tools/ai-cost-calculator)에 호출량과 글자 수를 넣어 계산합니다.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| 매번 모든 항목을 다시 요약함 | 해시에 파생 필드가 섞여 있거나 캐시 키를 저장하지 않음 | 원본 필드만으로 해시를 만들고 `summarizedFrom` 에 저장한다 |
| 요약에 원문에 없는 숫자가 들어감 | 모델이 계산하거나 추정함 | 프롬프트에서 계산·추정을 금지하고, 그라운딩 체크로 걸러 폴백한다 |
| 그라운딩이 너무 자주 실패함 | 숫자 표기 형식 차이(쉼표, 한글 단위) | 정규화 규칙을 추가하되, 실패 항목은 대체 문구로 안전하게 처리한다 |
| 429가 계속 남 | 분당·일일 요청 한도 초과 (한도는 API 키가 아니라 프로젝트 단위) | 클라이언트에 요청 간격 조절과 재시도, 연속 3회 중단을 둔다 |
| 모델 교체 후 결과 형식이 달라짐 | 모델별 응답 스타일 차이 | 소량으로 비교 검증하고, 프롬프트에 출력 형식을 명시한다 |
| 비용이 예상보다 큼 | 긴 원문을 통째로 보냄 | 필요한 필드만 보내고, 길이 상한을 둔다 |
| 개인정보가 포함된 원문이 외부 API로 전송됨 | 입력 선별 부재 | 개인정보가 들어올 수 있는 필드는 보내지 않는 규칙을 만들고 Gemini의 데이터 사용 조건을 확인한다 |

## ⑦ 비용

- Claude Code: 구독 또는 API 사용료가 듭니다. 요금제와 한도는 2026-11 기준이며 바뀔 수 있습니다.
- Gemini API: 무료 등급과 유료 등급이 있고 모델별 한도와 단가가 다릅니다([Gemini API 가격](https://aistudio.google.com/docs/pricing), 2026-11-29 확인).
- 비용은 (호출 횟수) x (입력·출력 토큰) x (모델 단가)로 결정됩니다. 캐시는 호출 횟수를 줄이고, 원문 길이 제한은 토큰을 줄입니다.
- 숫자를 직접 넣어 비교하려면 [AI 비용 계산기](/tools/ai-cost-calculator)를 사용하세요. 이 글에는 가격을 적어 두지 않았습니다. 가격은 계산기의 기준일과 출처 링크를 확인하세요.
