---
title: "공공데이터 API dedupe(중복 제거) 뜻과 구현 (TypeScript)"
description: "dedupe(중복 제거) 뜻부터 정리합니다. 공공데이터포털 API를 수집하며 원본 해시로 변경분만 저장하고, 삭제·급감을 안전하게 처리하는 TypeScript 패턴을 담았습니다."
tools: [public-data, github-actions]
level: pipeline
goals: [collect-summarize]
topics: [news]
reviewStatus: verified
verifiedAt: 2026-11-29
updatedAt: 2026-12-12
estimatedMinutes: 60
prerequisites:
  - 공공데이터포털 회원가입과 사용할 API의 활용 신청
  - Node.js 22 이상과 TypeScript 기본 지식
  - 수집 결과를 JSON 파일로 저장해 git으로 관리하려는 계획
monthlyCost: "0원(무료 한도 내)"
alwaysOnPc: false
requiredAccounts: ["공공데이터포털", "GitHub"]
featured: false
---

## ① 한눈에 요약

공공데이터포털의 오픈 API를 매일 수집해 파일로 저장할 때 반복해서 만나는 문제를 정리한 패턴 모음입니다. 공공데이터 수집에서 흔히 겪는 시행착오를 일반화했습니다.

**dedupe 뜻** — de-duplicate의 줄임말로, 같은 항목이 두 번 저장되지 않도록 **중복을 제거하는 일**입니다. 수집 자동화에서는 두 가지를 함께 뜻합니다. ① 같은 항목이 여러 번 내려와도 한 번만 저장하기 ② 이미 저장된 항목과 내용이 같은지 비교해 바뀐 것만 쓰기.

| 중복 판단 기준 | 방법 | 장점 | 주의 |
| --- | --- | --- | --- |
| 고유 ID | `{source}-{sourceId}` 를 키로 사용 | 빠르고 단순 | API가 ID를 안정적으로 주지 않으면 같은 항목이 다른 ID로 들어옵니다 |
| 원본 필드 해시 | 비교할 필드만 정렬한 JSON을 sha256으로 해시 | 내용 변경도 감지 | 해시에 넣을 필드를 정해야 하고, 형식이 바뀌면 해시가 모두 달라집니다 |
| 전체 내용 비교 | 저장된 사본과 통째로 비교 | 정확함 | 데이터가 커지면 느리고, 부가 필드 변경에도 반응합니다 |

아래에서는 **고유 ID로 식별하고, 원본 필드 해시로 변경을 감지하는 조합**을 씁니다.

- 인증키는 포털이 보여 주는 두 종류(Encoding, Decoding) 중 Decoding 키를 저장하고, 코드에서 URL 인코딩을 한 번만 한다. 이중 인코딩을 피하기 위해서다. 데이터셋 명세의 `serviceKey` 예시도 함께 확인한다.
- 활용 신청이 승인되기 전이나 키가 잘못됐을 때 HTTP 403이 나오기도 하지만, 많은 API는 HTTP 200 응답 본문에 결과 코드를 담아 오류를 알린다(데이터셋 명세 예: 20 서비스 접근 거부, 22 일일 호출 한도 초과, 30 등록되지 않은 키, 31 기한 만료). 상태 코드와 결과 코드를 함께 확인한다. 데이터셋마다 신청과 승인이 따로 필요하다.
- 항목의 고유 ID는 `{source}-{sourceId}` 형태로 만든다.
- 변경 감지는 정렬된 키의 canonical JSON을 만들어 sha256으로 해시한다. 해시는 원본(RAW) 필드에만 적용한다.
- 내용이 바뀐 항목만 파일에 쓰고, 키를 정렬해 저장해서 git diff를 작게 유지한다.
- 목록에서 사라진 항목은 3회 연속으로 안 보일 때만 삭제한다.
- 이전 대비 항목 수가 30% 넘게 줄었으면 저장을 중단한다(급감 가드).
- `\r\n` 은 `\n` 으로 정규화한 뒤 해시한다.

> 포털의 화면 구성, 키 종류, 호출 한도는 바뀔 수 있습니다. 2026-11 기준 설명이며, 사용할 데이터셋의 공식 안내를 확인하세요.

## ② 준비물

- 공공데이터포털 계정과 사용할 API에 대한 활용 신청. 신청 후 승인까지 시간이 걸릴 수 있고, 데이터셋별로 따로 신청해야 합니다.
- 발급된 인증키. 이 글의 예시는 자리표시자 `YOUR_DATA_API_KEY` 만 씁니다. 실제 키는 환경변수나 저장소 Secrets에만 둡니다.
- 의존성은 `tsx`(실행용)와 `vitest`(테스트용) 정도면 충분합니다.

```bash
npm install -D tsx vitest typescript
```

환경변수 예시입니다.

```text
DATA_API_KEY=YOUR_DATA_API_KEY      # Decoding 키를 넣는다
DATA_API_BASE=https://api.example.com/openapi
```

## ③ 폴더 구조

```text
.
├─ data/
│  ├─ items/                  # 항목당 JSON 하나 (키 정렬된 상태로 저장)
│  │  ├─ source-a-1001.json
│  │  └─ source-a-1002.json
│  └─ state.json              # 연속 누락 횟수 등 수집 상태
├─ scripts/
│  ├─ collect.ts              # 호출 + 정규화 + 저장
│  └─ lib/
│     ├─ hash.ts              # canonical JSON + sha256
│     ├─ store.ts             # 변경분만 쓰기, 삭제 유예
│     └─ guards.ts            # 급감 가드
└─ tests/
   ├─ hash.test.ts
   └─ guards.test.ts
```

## ④ 복붙 설정 파일

### 1) 호출: 키는 Decoding 값을 저장하고 코드에서 한 번만 인코딩

```ts
// scripts/lib/api.ts
const KEY = process.env.DATA_API_KEY ?? ''; // Decoding 키 (예: YOUR_DATA_API_KEY)
const BASE = process.env.DATA_API_BASE ?? 'https://api.example.com/openapi';

export async function fetchPage(page: number, perPage = 100): Promise<unknown> {
  const url = new URL(BASE);
  // URLSearchParams 가 값을 인코딩한다. Encoding 키를 넣으면 %가 한 번 더 인코딩되어 인증에 실패한다.
  url.searchParams.set('serviceKey', KEY);
  url.searchParams.set('page', String(page));
  url.searchParams.set('perPage', String(perPage));
  url.searchParams.set('returnType', 'json');

  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (res.status === 403) {
    throw new Error('HTTP 403: 활용 신청 승인 여부와 키 종류(Decoding)를 확인하세요');
  }
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = (await res.json()) as { response?: { header?: { resultCode?: string; resultMsg?: string } } };
  // 많은 API가 HTTP 200 + 결과 코드로 오류를 알린다. 필드 경로는 데이터셋 명세에 맞게 고친다.
  const code = body.response?.header?.resultCode;
  if (code && code !== '00') {
    throw new Error(`API 결과 코드 ${code}: ${body.response?.header?.resultMsg ?? ''}`);
  }
  return body;
}
```

키·페이지·형식 파라미터 이름(`serviceKey`, `page`, `perPage`, `returnType`)과 결과 코드 필드 위치는 데이터셋마다 다르므로 안내문에서 확인합니다. 위 코드는 예시입니다. 오류 로그에는 URL 전체를 찍지 마세요. 키가 쿼리에 들어 있기 때문입니다.

### 2) 고유 ID와 정규화

```ts
// scripts/lib/normalize.ts
export interface RawItem {
  sourceId: string;
  title: string;
  body: string;
  // ...원본 그대로의 필드들
}

export const makeId = (source: string, sourceId: string) => `${source}-${sourceId}`;

/** 줄바꿈과 앞뒤 공백을 정리한다. 원본의 의미를 바꾸는 가공은 하지 않는다. */
export const normalizeText = (s: string) => s.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
```

### 3) 해시: 원본 필드만, 키 정렬 후 sha256

```ts
// scripts/lib/hash.ts
import { createHash } from 'node:crypto';

/** 키를 재귀적으로 정렬해 항상 같은 문자열이 나오게 한다. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).filter((k) => obj[k] !== undefined).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

export const sha256 = (s: string) => createHash('sha256').update(s, 'utf8').digest('hex');

/**
 * 원본(RAW) 필드만 해시한다.
 * 분류 결과나 요약처럼 우리가 파생시킨 필드를 포함하면, 분류 규칙을 고칠 때마다
 * 모든 항목의 해시가 바뀌어 AI 요약이 불필요하게 다시 돌아간다.
 */
export function hashRaw(raw: Record<string, unknown>): string {
  return sha256(canonicalJson(raw));
}
```

### 4) 저장: 바뀐 항목만 쓰고, 삭제는 유예

```ts
// scripts/lib/store.ts
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'data/items';
const MISS_LIMIT = 3; // 연속 3회 안 보여야 삭제

interface Stored {
  id: string;
  hash: string;
  raw: Record<string, unknown>;
  derived?: Record<string, unknown>; // 요약 등. 해시에는 포함하지 않는다
}

function stableStringify(v: unknown): string {
  // 키 정렬 + 들여쓰기 고정 + 끝 개행. 같은 내용이면 항상 같은 바이트가 된다.
  const sort = (x: unknown): unknown =>
    Array.isArray(x)
      ? x.map(sort)
      : x && typeof x === 'object'
        ? Object.fromEntries(Object.keys(x as object).sort().map((k) => [k, sort((x as Record<string, unknown>)[k])]))
        : x;
  return JSON.stringify(sort(v), null, 2) + '\n';
}

export function saveIfChanged(item: Stored): boolean {
  mkdirSync(DIR, { recursive: true });
  const file = join(DIR, `${item.id}.json`);
  if (existsSync(file)) {
    const prev = JSON.parse(readFileSync(file, 'utf8')) as Stored;
    if (prev.hash === item.hash) return false; // 원본이 같으면 쓰지 않는다
    item.derived = prev.derived; // 파생 값은 유지하되, 다음 단계에서 재생성 대상으로 표시
  }
  writeFileSync(file, stableStringify(item), 'utf8');
  return true;
}

/** 이번 수집에서 안 보인 항목의 누락 횟수를 올리고, 한도에 이르면 삭제한다. */
export function sweepMissing(seenIds: Set<string>, misses: Record<string, number>): string[] {
  const removed: string[] = [];
  for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json'))) {
    const id = f.replace(/\.json$/, '');
    if (seenIds.has(id)) {
      delete misses[id];
      continue;
    }
    misses[id] = (misses[id] ?? 0) + 1;
    if (misses[id] >= MISS_LIMIT) {
      unlinkSync(join(DIR, f));
      delete misses[id];
      removed.push(id);
    }
  }
  return removed;
}
```

일시적인 API 오류나 부분 응답 때문에 목록에서 잠깐 빠진 항목을 바로 지우지 않으려는 장치입니다. `misses` 는 `data/state.json` 에 저장해 다음 실행으로 이어 갑니다.

### 5) 급감 가드

```ts
// scripts/lib/guards.ts
/** 이전 개수 대비 30% 넘게 줄었으면 저장하지 않는다. */
export function isSuspiciousDrop(previousCount: number, currentCount: number, maxDropRatio = 0.3): boolean {
  if (previousCount === 0) return false;
  return (previousCount - currentCount) / previousCount > maxDropRatio;
}
```

```ts
// scripts/collect.ts 일부
if (isSuspiciousDrop(previousCount, fetched.length)) {
  console.error(`항목 수 급감: ${previousCount} -> ${fetched.length}. 저장을 중단합니다.`);
  process.exit(1); // 워크플로를 실패시켜 사람이 확인하게 한다
}
```

### 6) 테스트

```ts
// tests/hash.test.ts
import { describe, expect, it } from 'vitest';
import { hashRaw } from '../scripts/lib/hash';

describe('hashRaw', () => {
  it('키 순서가 달라도 같은 해시', () => {
    expect(hashRaw({ a: 1, b: 2 })).toBe(hashRaw({ b: 2, a: 1 }));
  });
  it('값이 바뀌면 다른 해시', () => {
    expect(hashRaw({ a: 1 })).not.toBe(hashRaw({ a: 2 }));
  });
});
```

## ⑤ 단계

1. 공공데이터포털에서 사용할 API의 활용 신청을 합니다. 승인 전에는 403이나 접근 거부 결과 코드가 올 수 있으니 신청을 먼저 해 둡니다.
2. 마이페이지에서 인증키를 확인하고 Decoding 키를 환경변수 `DATA_API_KEY` 에 넣습니다. 로컬에서는 `.env` 파일을 쓰되 `.gitignore` 에 추가합니다.
3. 데이터셋 안내 문서에서 요청 주소, 파라미터 이름, 응답 필드를 확인하고 `fetchPage` 와 정규화 코드를 맞춥니다.
4. 응답 중 원본 그대로인 필드만 `raw` 에 넣습니다. 분류 결과나 요약처럼 우리가 만든 값은 `derived` 로 분리합니다.
5. `hashRaw` 테스트를 먼저 통과시킨 뒤, 수집 스크립트를 한 페이지만 돌려 파일이 생성되는지 확인합니다.
6. 같은 스크립트를 한 번 더 돌려 `git status` 에 변경이 없는지 봅니다. 변경이 생긴다면 해시나 저장 형식이 불안정하다는 뜻입니다.
7. 급감 가드와 삭제 유예가 동작하는지 테스트 데이터를 줄여서 확인합니다.
8. [GitHub Actions + Gemini 일일 업데이트](/dev/github-actions-gemini-daily-update) 레시피의 워크플로에 수집 단계로 붙입니다. API 키는 저장소 Secrets에 등록합니다.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| HTTP 403, 또는 HTTP 200인데 결과 코드 20·30·31 | 해당 데이터셋의 활용 신청이 승인되지 않았거나 키가 잘못됨·만료됨 | 포털에서 신청 상태와 승인 여부를 확인한다. 데이터셋마다 신청이 따로 필요하다 |
| 키가 맞는데 인증 오류 | Encoding 키를 코드가 한 번 더 인코딩함(이중 인코딩) | Decoding 키를 저장하고 코드에서 한 번만 인코딩한다 |
| 로그에 키가 노출됨 | 오류 메시지에 요청 URL을 그대로 출력 | URL 대신 상태 코드와 데이터셋 이름만 기록한다. 노출됐다면 키를 재발급한다 |
| 매일 모든 파일이 바뀐 것으로 나옴 | JSON 키 순서가 일정하지 않거나 공백 처리 차이 | 정렬된 키로 저장하고 `\r\n` 을 `\n` 으로 정규화한다 |
| 분류 규칙을 고쳤더니 AI 요약이 전부 다시 실행됨 | 파생 필드까지 해시에 포함함 | 해시는 원본 필드로만 계산하고 파생 값은 별도 필드로 둔다 |
| 항목이 갑자기 몇 개씩 사라졌다 돌아옴 | 일시적 누락을 즉시 삭제 | 3회 연속 누락 시에만 삭제한다 |
| 어느 날 항목 수가 크게 줄어 저장됨 | API 장애로 부분 응답 | 이전 대비 30% 넘는 급감이면 저장을 중단하고 워크플로를 실패시킨다 |
| 같은 항목이 두 번 저장됨 | 고유 ID가 일정하지 않음 | `{source}-{sourceId}` 처럼 원본이 주는 안정적인 ID로 만들고 제목 등 바뀔 수 있는 값은 쓰지 않는다 |

## ⑦ 비용

- 공공데이터포털 API는 대부분 무료로 신청할 수 있지만 데이터셋별로 일일 호출 한도가 있고 정책은 바뀔 수 있습니다. 2026-11 기준 안내이며, 사용할 데이터셋의 이용 조건을 확인하세요.
- 공공데이터를 재배포할 때는 데이터셋의 이용 허락 범위(출처 표시 등)를 확인합니다.
- 수집은 GitHub Actions에서 하루 1회 짧게 돌리는 정도면 무료 한도 안에서 운영하기 쉽습니다. AI 요약을 붙이는 경우의 비용은 [AI 비용 계산기](/tools/ai-cost-calculator)로 추정해 보세요.

## 자주 묻는 질문 (dedupe·중복 제거)

### dedupe 뜻이 뭐예요?

de-duplicate의 줄임말로 "중복 제거"를 뜻합니다. 같은 데이터가 여러 번 들어와도 한 번만 남기고, 이미 있던 항목은 바뀐 경우에만 갱신하는 처리를 말합니다. 이 글의 문맥에서는 수집한 공공데이터를 파일에 **중복 없이 쌓는 규칙**입니다.

### 중복 제거와 `distinct` 는 무엇이 다른가요?

`distinct` 는 메모리에 올린 목록에서 같은 값을 걸러 내는 일회성 연산입니다. 이 글에서 다루는 중복 제거는 날짜가 바뀌어도 유지되어야 하는 **누적 저장**이라, 고유 ID로 같은 항목을 찾고 원본 해시로 변경 여부를 판단합니다. 어제 받은 항목이 오늘 또 내려오면 저장하지 않고, 내용이 바뀌었을 때만 파일을 갱신합니다.

### 왜 전체 내용이 아니라 원본 필드만 해시하나요?

수집한 시각이나 내부 관리 필드처럼 자주 바뀌는 값까지 해시에 들어가면, 실제 내용이 같아도 매번 "바뀌었다"고 판단해 파일이 계속 달라집니다. 그래서 API가 준 원본(RAW) 필드만 정렬된 키로 묶어 해시하고, 가공·추가 필드는 해시에서 뺍니다. 줄바꿈은 `\n` 으로 맞춘 뒤 해시합니다.

### 항목이 잠깐 안 보이면 바로 삭제해도 되나요?

아니요. API가 하루 정도 일부 항목을 빼고 내려주는 일이 있어, 한 번 안 보였다고 지우면 다시 나타날 때 새 항목으로 저장됩니다. 이 패턴은 **3회 연속** 안 보일 때만 삭제하고, 전체 항목 수가 이전 대비 30% 넘게 줄면 저장을 중단해 이상 여부를 먼저 보게 합니다.
