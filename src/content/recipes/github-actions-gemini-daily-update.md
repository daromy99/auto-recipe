---
title: "PC 안 켜고 매일 사이트 자동 업데이트 (GitHub Actions + Gemini)"
description: "매일 새벽 GitHub Actions가 데이터를 모으고 Gemini로 요약해 빌드·커밋·배포까지 끝내는 워크플로 하나와 안전한 API 호출 코드를 정리했습니다."
tools: [github-actions, gemini, cloudflare]
level: pipeline
goals: [collect-summarize, zero-cost, website]
topics: [news]
series: digest
reviewStatus: verified
verifiedAt: 2026-11-29
updatedAt: 2026-11-29
estimatedMinutes: 90
prerequisites:
  - GitHub 계정과 저장소 (private 가능)
  - Node.js 22 이상과 TypeScript 기본 지식
  - Google AI Studio에서 발급한 Gemini API 키
  - 정적 사이트 프로젝트 (Astro 등)와 Cloudflare 계정 (배포까지 자동화할 때)
monthlyCost: "0원(무료 한도 내)"
alwaysOnPc: false
requiredAccounts: ["GitHub", "Google AI Studio", "Cloudflare"]
featured: true
---

## ① 한눈에 요약

내 PC를 켜 두지 않아도 매일 정해진 시각에 사이트가 스스로 갱신되도록 만드는 구성입니다. 워크플로 파일은 하나이고, 한 번 실행될 때 아래 순서로 진행합니다.

1. 수집: 원본 데이터를 내려받아 JSON 파일로 저장한다.
2. 요약: 바뀐 항목만 Gemini API로 요약한다.
3. 테스트: 단위 테스트와 데이터 검증을 돌린다.
4. 빌드: 정적 사이트를 빌드한다.
5. 커밋: 변경분과 실행 기록(heartbeat)을 저장소에 커밋한다.
6. 배포: Cloudflare에 배포한다.

핵심 설계는 다섯 가지입니다.

- 실행 시각은 `cron: '0 21 * * *'` 입니다. GitHub의 cron은 UTC 기준이라 한국 시간 매일 06:00에 해당합니다.
- `concurrency` 로 동시에 두 번 돌지 않게 하고, 푸시 전에 `git pull --rebase` 를 합니다.
- 설정값은 `${{ vars.X || secrets.X || '기본값' }}` 형태로 읽어서, 변수와 시크릿 어느 쪽에 등록해도 동작하게 합니다.
- Gemini 호출은 속도 제한(RPM)을 스스로 지키고, 429 응답에는 대기 후 재시도하며, 연속 3회 실패하면 멈춥니다.
- 모델 이름은 코드에 박지 않고 `GEMINI_MODEL` 변수로 뺍니다.

> 무료 한도, 모델 이름, 정책은 자주 바뀝니다. 아래 내용은 2026-11 기준이며, 적용 전에 Google AI와 GitHub Actions 공식 문서를 확인하세요.

## ② 준비물

- GitHub 저장소 하나. Actions 사용이 켜져 있어야 합니다.
- Gemini API 키. Google AI Studio에서 발급합니다. 이 글의 예시는 모두 `YOUR_GEMINI_API_KEY` 같은 자리표시자입니다. 실제 키를 파일이나 로그에 남기지 마세요.
- (배포까지 자동화할 때) Cloudflare API 토큰과 계정 ID. 마찬가지로 시크릿에만 넣습니다.
- 저장소 설정에서 Actions 권한을 "Read and write permissions" 로 두거나, 워크플로에 `permissions: contents: write` 를 명시합니다.

등록할 값은 다음과 같습니다.

| 이름 | 종류 | 용도 |
| --- | --- | --- |
| `GEMINI_API_KEY` | Secret | Gemini 호출용 키 |
| `GEMINI_MODEL` | Variable | 사용할 모델 이름 (예: `YOUR_MODEL_NAME`) |
| `CLOUDFLARE_API_TOKEN` | Secret | 배포용 토큰 |
| `CLOUDFLARE_ACCOUNT_ID` | Secret | 배포 대상 계정 |
| `PUBLIC_SITE_URL` | Variable | 사이트 주소. 예시는 `https://my-site.example.com` |

## ③ 폴더 구조

```text
.
├─ .github/
│  └─ workflows/
│     └─ daily-update.yml      # 수집 -> 요약 -> 테스트 -> 빌드 -> 커밋 -> 배포
├─ data/
│  ├─ items/                   # 항목별 JSON (원본 + 요약)
│  └─ heartbeat.json           # 마지막 실행 시각 기록
├─ scripts/
│  ├─ collect.ts               # 원본 수집
│  ├─ summarize.ts             # 변경 항목만 AI 요약
│  └─ ai/
│     └─ gemini.ts             # REST 클라이언트 (스로틀·재시도·예산)
├─ tests/
└─ package.json
```

## ④ 복붙 설정 파일

### 1) .github/workflows/daily-update.yml

```yaml
name: daily-update

on:
  schedule:
    - cron: '0 21 * * *' # UTC 21:00 = 한국 시간 06:00 (다음 날)
  workflow_dispatch:

# 같은 워크플로가 겹쳐 돌면 커밋이 충돌하므로 하나만 실행한다.
concurrency:
  group: daily-update
  cancel-in-progress: false

permissions:
  contents: write

jobs:
  update:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    env:
      GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}
      GEMINI_MODEL: ${{ vars.GEMINI_MODEL || secrets.GEMINI_MODEL || 'YOUR_MODEL_NAME' }}
      PUBLIC_SITE_URL: ${{ vars.PUBLIC_SITE_URL || secrets.PUBLIC_SITE_URL || 'https://my-site.example.com' }}
      SITE_ENV: production
      # secrets 는 if: 조건식에서 직접 쓸 수 없으므로 env 로 한 번 옮겨 둔다.
      HAS_CF_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN != '' }}
    steps:
      - uses: actions/checkout@v7 # 사용 시점의 최신 메이저 버전을 확인하세요
      - uses: actions/setup-node@v7
        with:
          node-version: 22
          cache: npm
      - run: npm ci

      - name: 수집
        run: npx tsx scripts/collect.ts

      - name: AI 요약 (바뀐 항목만)
        run: npx tsx scripts/summarize.ts

      - name: 테스트
        run: npm test

      - name: 빌드
        run: npm run build

      - name: 커밋 (heartbeat 포함)
        run: |
          date -u +"{\"lastRun\":\"%Y-%m-%dT%H:%M:%SZ\"}" > data/heartbeat.json
          git config user.name "github-actions[bot]"
          git config user.email "bot@example.com"
          git add -A data
          if git diff --cached --quiet; then
            echo "변경 없음"
          else
            git commit -m "chore: daily data update"
            git pull --rebase
            git push
          fi

      - name: 배포
        if: env.HAS_CF_TOKEN == 'true'
        uses: cloudflare/wrangler-action@v4
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: deploy
```

설계 이유를 짚어 둡니다.

- `HAS_CF_TOKEN` 게이트: 시크릿은 `if:` 에서 바로 참조할 수 없습니다. env로 옮긴 뒤 `env.HAS_CF_TOKEN` 으로 비교하면 토큰이 없는 포크나 초기 단계에서도 워크플로가 실패하지 않고 배포만 건너뜁니다.
- heartbeat 커밋: public 저장소는 60일 동안 활동이 없으면 예약 실행이 자동으로 꺼집니다([워크플로 트리거 이벤트 문서](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), 2026-11-29 확인). 데이터가 안 바뀐 날에도 기록을 갱신하는 커밋을 남기면 이를 피할 수 있습니다. 위 예시는 변경이 있을 때만 커밋하므로, 매일 바뀌는 `heartbeat.json` 이 사실상 활동 기록 역할을 합니다.
- `GITHUB_TOKEN` 으로 푸시한 커밋은 다른 워크플로를 새로 실행시키지 않습니다. 그래서 별도의 "푸시되면 배포" 워크플로에 기대지 말고, 같은 워크플로 안에서 빌드와 배포까지 끝내야 합니다.

### 2) scripts/ai/gemini.ts

```ts
// Gemini REST 호출 최소 클라이언트. 스로틀 + 재시도 + 연속 429 중단 + 시간 예산.
const MODEL = process.env.GEMINI_MODEL ?? 'YOUR_MODEL_NAME';
const API_KEY = process.env.GEMINI_API_KEY ?? ''; // 예: YOUR_GEMINI_API_KEY (실제 값은 시크릿에만)
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const RPM = 8; // 분당 요청 수. 사용 중인 등급의 한도보다 낮게 잡는다.
const MIN_INTERVAL_MS = Math.ceil(60_000 / RPM);
const MAX_RETRIES = 4;
const MAX_CONSECUTIVE_429 = 3;
const TIME_BUDGET_MS = 20 * 60_000; // 전체 실행 시간 상한

const startedAt = Date.now();
let lastCallAt = 0;
let consecutive429 = 0;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class QuotaStop extends Error {}

/** 응답 본문의 retryDelay("12s" 형태)나 Retry-After 헤더(초)가 있으면 밀리초로 바꾼다. 둘 다 없을 수 있으므로 호출부는 지수 백오프를 기본으로 쓴다. */
function parseRetryMs(res: Response, bodyText: string): number | undefined {
  const header = res.headers.get('retry-after');
  if (header && /^\d+$/.test(header)) return Number(header) * 1000;
  const m = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(bodyText);
  return m ? Math.ceil(Number(m[1]) * 1000) : undefined;
}

export async function generate(prompt: string): Promise<string> {
  if (!API_KEY) throw new Error('GEMINI_API_KEY 가 설정되지 않았습니다');

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (Date.now() - startedAt > TIME_BUDGET_MS) throw new QuotaStop('시간 예산 초과');
    if (consecutive429 >= MAX_CONSECUTIVE_429) throw new QuotaStop('429 연속 발생, 오늘은 중단');

    // 스로틀: 직전 호출과의 간격을 보장한다.
    const wait = lastCallAt + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCallAt = Date.now();

    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // 키는 URL 쿼리가 아니라 헤더로 보낸다. 로그에 URL이 남아도 키가 새지 않는다.
        'x-goog-api-key': API_KEY,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2 }, // 일부 최신 모델은 temperature 를 무시한다 (API 문서 확인)
      }),
    });

    if (res.ok) {
      consecutive429 = 0;
      const json = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      return json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    }

    const bodyText = await res.text();
    if (res.status === 429) {
      consecutive429++;
      const hinted = parseRetryMs(res, bodyText);
      const backoff = Math.min(60_000, 2 ** attempt * 2_000); // 2s, 4s, 8s ...
      await sleep(Math.max(hinted ?? 0, backoff));
      continue;
    }
    if (res.status >= 500) {
      await sleep(Math.min(60_000, 2 ** attempt * 2_000));
      continue;
    }
    // 400/403/404 등은 재시도해도 소용없다. 본문에 키가 섞이지 않도록 길이를 자른다.
    throw new Error(`Gemini ${res.status}: ${bodyText.slice(0, 300)}`);
  }
  throw new Error('재시도 횟수 초과');
}
```

호출하는 쪽에서는 `QuotaStop` 을 잡아서 "오늘은 여기까지" 로 정상 종료하고, 요약하지 못한 항목은 다음 실행에서 이어서 처리하게 두면 됩니다.

### 3) scripts/summarize.ts 의 뼈대

```ts
import { generate, QuotaStop } from './ai/gemini';

interface Item {
  id: string;
  title: string;
  body: string; // 원본 텍스트
  summary?: string;
  summarizedFrom?: string; // 요약에 사용한 원본의 해시
  hash: string; // 원본 필드의 해시
}

export async function run(items: Item[]): Promise<void> {
  for (const item of items) {
    if (item.summary && item.summarizedFrom === item.hash) continue; // 안 바뀐 항목은 건너뜀
    try {
      item.summary = await generate(`다음 내용을 3문장 이내로 요약하세요.\n\n${item.body}`);
      item.summarizedFrom = item.hash;
    } catch (e) {
      if (e instanceof QuotaStop) {
        console.warn(String(e.message));
        break; // 정상 종료. 남은 항목은 다음 실행에서 처리
      }
      console.warn(`요약 실패: ${item.id}`);
    }
  }
}
```

## ⑤ 단계

1. 저장소를 만들고 위 폴더 구조대로 파일을 추가합니다. 처음에는 `collect.ts` 가 예시 데이터만 만들어도 됩니다.
2. 저장소 Settings의 Secrets and variables에서 ② 표의 값을 등록합니다. 키는 반드시 Secrets 탭에 넣습니다.
3. 로컬에서 `GEMINI_API_KEY` 환경변수를 지정하고 `npx tsx scripts/summarize.ts` 를 먼저 돌려 봅니다. 한두 항목만 요약해 응답이 오는지 확인합니다.
4. 워크플로를 푸시한 뒤 Actions 탭에서 `workflow_dispatch` 로 수동 실행합니다. 로그에서 단계별 성공 여부와 `git push` 결과를 확인합니다.
5. 배포 단계가 건너뛰어졌다면 `CLOUDFLARE_API_TOKEN` 등록 여부를 점검합니다. 의도한 동작이면 그대로 두면 됩니다.
6. 다음 날 06:00 무렵(GitHub 사정에 따라 수 분에서 수십 분 늦을 수 있음)에 자동 실행이 되었는지 확인합니다. 정각(`:00`)은 혼잡해 지연되기 쉬우므로 가능하면 `17 21 * * *` 처럼 어긋난 분을 쓰는 편이 낫습니다.
7. 요약 프롬프트는 "숫자·날짜·주소는 원문 그대로" 같은 규칙을 넣고, 결과를 사람이 한 번 훑어본 뒤 운영을 시작합니다.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| 429가 연달아 나고 로그가 에러로 가득함 | 분당·일일 한도 초과 상태에서 계속 재시도 | RPM을 낮추고, 응답에 `retryDelay` 나 `Retry-After` 가 있으면 그만큼, 없으면 지수 백오프로 기다린 뒤 재시도한다. 연속 3회면 그날은 중단하고 다음 실행에서 이어간다 |
| 몇 주 뒤 예약 실행이 멈춤 | public 저장소에 60일 동안 활동이 없으면 예약 워크플로가 비활성화됨 | 매 실행마다 heartbeat 파일을 갱신해 커밋한다. 이미 꺼졌다면 Actions 탭에서 다시 활성화한다 |
| `API key not valid` 또는 빈 값 오류 | 키를 Variable에 넣었거나 이름이 다름 | 키는 Secrets 탭에 `GEMINI_API_KEY` 로 등록한다. Variable에 넣으면 로그에 노출될 수 있다. 이미 노출됐다면 키를 폐기하고 새로 발급한다 |
| 어제까지 되던 모델이 404 또는 동작 변경 | 모델 폐기·전환 | 모델 이름을 코드에 두지 않고 `GEMINI_MODEL` 변수로 관리한다. [가격 페이지](https://aistudio.google.com/docs/pricing)와 [지원 중단 페이지](https://aistudio.google.com/docs/deprecations)(2026-11-29 확인)에 따르면 2026-12-01부터 `gemini-2.5-flash` 요청은 `gemini-3.5-flash-lite` 로, `gemini-2.5-pro` 요청은 Gemini 3.8 Flash로 라우팅되고 새 모델 요금이 적용된다. `gemini-2.5-flash-lite` 는 별도 안내가 있을 때까지 계속 제공된다. 응답 품질이나 비용이 달라질 수 있으니 공식 공지를 확인하자 |
| 푸시는 됐는데 배포가 안 됨 | `GITHUB_TOKEN` 푸시는 다른 워크플로를 트리거하지 않음 | 배포를 같은 워크플로의 마지막 단계로 둔다 |
| `git push` 가 non-fast-forward 로 거부됨 | 실행 중에 다른 커밋이 들어옴 | `git pull --rebase` 후 푸시하고, `concurrency` 로 중복 실행을 막는다 |
| 배포 단계에서 `if:` 조건이 항상 거짓 | 시크릿을 `if:` 에서 직접 참조함 | env로 옮긴 `HAS_CF_TOKEN` 값을 비교한다 |
| 한국 시간과 실행 시각이 안 맞음 | cron은 UTC 기준 | 한국 시간에서 9시간을 뺀다. 06:00 KST는 `0 21 * * *` 이다 (전날 21시) |

## ⑦ 비용

- GitHub Actions: public 저장소는 표준 러너가 무료이고, private 저장소는 플랜별 월 포함 사용량이 시간이 아니라 금액으로 안내되어 있습니다(Free 플랜 월 $12 상당, [GitHub Actions 과금](https://docs.github.com/en/billing/concepts/product-billing/github-actions), 2026-11-29 확인). 하루 1회 10분 안팎 실행이면 포함 사용량 안에서 운영하기 쉽습니다.
- Gemini API: 무료 등급이 있지만 모델별 분당·일일 한도와 학습 데이터 사용 조건이 다릅니다. 민감한 내용은 보내지 않는 것이 안전합니다.
- Cloudflare: 정적 자산 배포는 무료 플랜 한도 안에서 가능합니다.

모든 한도와 정책은 바뀔 수 있으므로 운영 전에 각 공식 문서와 가격 페이지를 확인하세요. 모델별 비용 비교는 [AI 비용 계산기](/tools/ai-cost-calculator)에서 직접 숫자를 넣어 볼 수 있고, 실행 시각 변환은 [Cron 변환기](/tools/cron-kst)가 도와줍니다.
