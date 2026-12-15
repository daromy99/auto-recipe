---
title: "남은 한도와 리셋 시각을 한눈에 (Claude Code · Codex 사용량)"
description: "ccusage로 로컬 기록에서 5시간·주간 사용량을 읽어 터미널·맥 위젯·터치바에 띄우는 세팅입니다. 어디까지가 공식 한도이고 어디부터가 추정인지도 함께 정리했습니다."
tools: [claude-code, codex]
level: setup
goals: [ai-coding]
topics: [ai]
reviewStatus: verified
verifiedAt: 2026-12-14
updatedAt: 2026-12-14
estimatedMinutes: 40
prerequisites:
  - Claude Code를 설치하고 한 번 이상 대화한 맥(터미널에서 claude 실행 가능)
  - Node.js 18 이상과 npx
  - Codex까지 함께 보려면 ChatGPT 로그인 상태의 codex CLI (선택)
monthlyCost: "무료(로컬 실행)"
accessCost: paid
accessNote: "이미 쓰고 있는 Claude Code·Codex 기록을 읽기만 하므로 추가 결제는 없습니다(도구 구독은 별도)."
alwaysOnPc: false
requiredAccounts: ["Claude", "ChatGPT"]
featured: false
---

## ① 한눈에 요약

AI 코딩 도구를 쓰다 보면 "지금 얼마나 남았고, 언제 다시 채워지나" 를 자주 찾게 됩니다. 그런데 이 숫자는 확인하는 곳마다 성격이 다릅니다. 이 레시피는 **로컬 기록으로 계산하는 추정치**와 **구독 플랜이 알려 주는 공식 값**을 구분해서, 늘 보이는 자리에 두는 방법입니다.

| 확인 수단 | 보여 주는 것 | 정확도 | 준비물 |
| --- | --- | --- | --- |
| `ccusage blocks --active` | 5시간 블록의 사용량·남은 시간·소진 속도 | 로컬 기록 기반 **추정** | Node.js |
| Claude Code 상태줄 `rate_limits` | 5시간·7일 한도 사용률과 리셋 시각 | Pro·Max·Ultra 구독에서 **공식 값** | Claude Code |
| `/usage` | 플랜 한도 막대와 사용 내역 | **공식 값** | Claude Code |
| Codex `/usage daily` | 계정의 토큰 활동 | **공식 값** | codex CLI |
| 바탕화면 위젯·터치바 | 위 값을 화면에 계속 표시 | 위젯마다 다름 | 맥 앱 |

숫자를 화면에 계속 띄우는 방법은 세 가지입니다.

1. **터미널** — `ccusage blocks --active` 를 필요할 때 실행합니다. 설치할 것이 가장 적습니다.
2. **바탕화면 위젯** — [Übersicht](https://tracesof.net/uebersicht/) 위젯이 5시간 창의 사용률·리셋 남은 시간을 카드로 그려 줍니다([ai-usage.widget](https://github.com/BarryLius/ai-usage.widget), 2026-12-14 확인).
3. **터치바** — Touch Bar가 있는 MacBook Pro에서 Claude·Codex의 남은 비율과 리셋까지 남은 시간을 터치바에 상시 표시합니다([touchbar-layers](https://github.com/Genesius001/touchbar-layers), 2026-12-14 확인).

> 쓰기 전에 알아 둘 것: **"남은 한도" 를 로컬에서 100% 정확히 알 수는 없습니다.** 도구들이 읽는 것은 내 컴퓨터의 세션 기록이고, 실제 한도는 계정·플랜에 따라 서버가 정합니다. 공식 값은 Claude Code의 `/usage` 와 상태줄의 `rate_limits`, Codex의 `/usage` 가 줍니다. 아래 ⑥에 어떤 숫자가 추정인지 정리했습니다.

## ② 준비물

- **macOS** — 위젯과 터치바 앱은 맥 전용입니다. 터미널 명령은 리눅스·WSL에서도 그대로 동작합니다.
- **Node.js 18 이상, npx** — `ccusage` 는 npm 패키지입니다(2026-12-14 기준 최신 20.1.3).
- **jq** — ④-5의 경고 스크립트에서 JSON을 읽을 때만 필요합니다. 맥은 `brew install jq`.
- **Claude Code 사용 기록** — Claude Code를 쓰면 `~/.claude` 아래에 세션 JSONL이 자동으로 쌓입니다. 이 파일이 없으면 읽을 것도 없습니다.
- **Codex CLI(선택)** — ChatGPT에 로그인한 상태로 한 번 대화하면 `~/.codex` 아래에 세션이 쌓입니다.
- **위젯을 쓸 경우** — Übersicht와 `python3`.
- **터치바를 쓸 경우** — Touch Bar가 달린 MacBook Pro(Apple Silicon), macOS 15, Xcode 명령줄 도구(`xcode-select --install`), Node.js.

개인 계정 정보나 API 키는 어디에도 넣지 않습니다. 아래 명령은 전부 내 컴퓨터의 파일만 읽습니다.

## ③ 폴더 구조

```text
~
├─ .claude/
│  ├─ projects/<프로젝트>/<세션>.jsonl   # Claude Code 기록 (ccusage가 읽는 원본)
│  └─ hooks/
│     └─ usage-check.sh                  # 기준 초과 경고 (선택)
├─ .codex/
│  └─ sessions/                          # Codex CLI 기록 (선택)
└─ Library/Application Support/Übersicht/widgets/
   └─ ai-usage.widget/                   # 바탕화면 위젯 (선택)
      ├─ index.jsx
      └─ fetch-usage.py
```

## ④ 복붙 설정 파일

### 1) 지금 상태를 터미널에서 보기

```bash
# 진행 중인 5시간 블록만 자세히
npx -y ccusage@latest blocks --active

# 기계가 읽기 좋은 형태(JSON)
npx -y ccusage@latest blocks --active --json

# 네트워크 없이(가격표를 내장 값으로) 실행
npx -y ccusage@latest blocks --active --offline

# Codex는 블록 대신 일별 사용량으로 본다
npx -y ccusage@latest codex daily
```

처음 실행하면 텔레메트리 안내가 한 번 나옵니다. 이 문구는 표준 출력이 아니라 표준 오류로 나가므로 `--json` 파이프를 깨뜨리지 않습니다. 신경 쓰이면 `--offline` 을 붙이거나 `CCUSAGE_TELEMETRY_DISABLED=1` 을 두면 됩니다.

`ccusage blocks` 는 **Claude Code 전용**입니다. 공식 문서에도 "블록 보고서는 claude 외 다른 소스에 없다" 고 적혀 있습니다([블록 보고서 문서](https://ccusage.com/guide/blocks-reports), 2026-12-14 확인). Codex는 `codex daily`·`codex weekly` 로 봅니다.

### 2) `%` 의 기준을 내 한도에 맞추기

`blocks` 의 `%` 열과 `REMAINING` 행은 기준이 되는 토큰 한도가 있어야 계산됩니다. 기준을 주지 않으면 **보고서 안에서 가장 큰 완료 블록**을 한도로 삼습니다. 그래서 처음 보면 "내 한도" 가 아니라 "내 최고 기록" 과 비교한 숫자가 나옵니다.

```bash
# 내 5시간 한도를 대략 이 정도로 보고 계산 (값은 본인 사용량에 맞게)
npx -y ccusage@latest blocks --token-limit 1000000 --recent
```

### 3) 바탕화면 위젯(Übersicht) — ai-usage.widget

1. 저장소의 `ai-usage.widget` 폴더(안에 `index.jsx`, `fetch-usage.py`)를 `~/Library/Application Support/Übersicht/widgets/` 에 넣습니다.
2. 위젯이 부를 명령이 먼저 동작하는지 확인합니다.

```bash
npx ccusage@latest blocks --active --json
```

JSON이 나오면 준비 끝입니다. 매번 `npx` 가 느리면 `npm i -g ccusage` 로 전역 설치하고, `fetch-usage.py` 의 `command` 를 `["ccusage", "blocks", "--active", "--json"]` 로 바꾸면 됩니다.

3. `fetch-usage.py` 위쪽 `CONFIG` 에서 카드 문구와 기준선을 고칩니다(이름은 저장소 README 기준).

| 항목 | 뜻 | 주의 |
| --- | --- | --- |
| `plan` | 카드 오른쪽 위에 표시할 배지 문구 | 자유 입력 |
| `metric` | `cost`(달러) 또는 `tokens`(백만 토큰) | 카드에 무엇을 크게 보여 줄지 |
| `cost_limit` / `token_limit` | 진행 막대의 기준선 | **내가 정하는 값**. 공식 한도가 아니다 |
| `stats_limits` | 일·주·월 남은 양 계산에 쓰는 참고 한도 | README도 "비공식 추정치" 라고 밝힌다 |
| `chatgpt.command` | Codex 쪽 사용량을 부를 명령 | 비워 두면 카드에 "not configured" |
| `NPX` | `npx` 의 절대 경로 | Homebrew 기본은 `/opt/homebrew/bin/npx` |

위젯은 네트워크 요청도, 자격 증명 사용도 없이 로컬에서만 동작한다고 README에 적혀 있습니다. 키체인을 열지 않습니다.

### 4) 터치바 — touchbar-layers

```bash
cd ~/Downloads
curl -fLO https://github.com/Genesius001/touchbar-layers/releases/latest/download/touchbar-layers.zip
unzip -oq touchbar-layers.zip && cd touchbar-layers && ./scripts/install.sh
```

설치 뒤 한 번만 손으로 하는 일이 셋 있습니다.

1. **Fn 버튼 켜기** — 시스템 설정 → 일반 → 로그인 항목 및 확장 프로그램 → 확장 프로그램 → 빠른 동작 → Touch Bar 에서 다섯 개를 체크합니다. macOS는 앱이 대신 켜 주는 것을 허용하지 않습니다.
2. **Claude Code 로그인** — 터미널에서 `cd ~/Library/Application\ Support/touchbar-layers/probe && ~/.local/bin/claude` 를 실행해 로그인하고, 폴더를 신뢰하겠냐는 질문에 Yes를 고른 뒤 `/exit` 로 나옵니다. 이 폴더는 한도 확인만 하는 빈 폴더입니다.
3. **위치 권한** — 날씨 타일을 쓸 때만 필요합니다. 좌표를 0.1도 단위로 반올림해 Open-Meteo에 보내고, 자동 위치를 끄면 설정에 적은 도시 좌표를 보냅니다. 위치를 아예 보내지 않으려면 날씨 타일을 빼면 됩니다.

### 5) 기준선을 넘으면 경고하기 (선택)

```bash
#!/bin/bash
# ~/.claude/hooks/usage-check.sh
# 이번 5시간 블록이 내 기준(기본 1,000,000 토큰)의 80%를 넘으면 경고한다
LOCAL_LIMIT="${LOCAL_LIMIT:-1000000}"

json=$(npx -y ccusage@latest blocks --active --json --offline 2>/dev/null)
tokens=$(echo "$json" | jq -r '[.blocks[] | select(.isActive)][0].totalTokens // 0')
left=$(echo "$json" | jq -r '[.blocks[] | select(.isActive)][0].projection.remainingMinutes // empty')

pct=$(( tokens * 100 / LOCAL_LIMIT ))
echo "이번 5시간 블록: ${tokens} 토큰 (내 기준 ${LOCAL_LIMIT} 대비 ${pct}%)"
[ -n "$left" ] && echo "블록 종료까지 약 ${left}분"

if [ "$pct" -ge 80 ]; then
  echo "WARNING: 기준의 80%를 넘었습니다. 무거운 작업은 다음 블록으로 미루세요."
  exit 1
fi
exit 0
```

무거운 작업을 시작하기 전에 직접 돌리거나, [상태줄 스크립트](/dev/claude-code-statusline-hooks-alert)에 붙여 늘 보이게 할 수 있습니다. 종료 코드로 결과를 알리므로 자동화에서도 그대로 씁니다.

## ⑤ 단계

1. Claude Code로 아무 작업이나 한 번 합니다. 기록이 생겼는지 확인합니다.

   ```bash
   ls ~/.claude/projects
   ```

2. 진행 중인 블록을 봅니다.

   ```bash
   npx -y ccusage@latest blocks --active
   ```

   `No active session block found.` 가 나오면 마지막 블록이 이미 끝났다는 뜻입니다. 5시간 블록은 **첫 메시지를 보낸 시각을 정시로 내린 지점**에서 시작해 5시간 동안 이어집니다. 블록이 끝난 뒤 대화가 없으면 그 사이는 빈 구간(`inactive`)이 되고, 다시 대화를 시작하면 새 블록이 열립니다.

3. 같은 값의 JSON을 열어 필드를 봅니다. `isActive` 가 `true` 인 블록의 `totalTokens`, `burnRate`, `projection` 같은 값이 뒤에서 스크립트·위젯에 넘길 숫자입니다.

4. 기준선을 내 한도에 맞춥니다. 2)의 `--token-limit` 을 붙여 `%` 와 `REMAINING` 이 그럴듯한지 봅니다. 처음부터 정확할 필요는 없고, `/usage` 의 공식 막대와 비슷해질 때까지 두세 번 조정하면 됩니다.

5. Codex도 함께 봅니다.

   ```bash
   npx -y ccusage@latest codex daily
   ```

   `No Codex usage data found.` 가 나오면 아직 Codex 세션이 없다는 뜻입니다. `codex` 를 한 번 실행해 대화하면 생깁니다.

6. 화면에 계속 띄웁니다. 바탕화면 위젯(3)과 터치바(4) 중 하나만 골라도 충분합니다. 설치 직후 카드가 `N/A` 이거나 비어 있으면 로그가 아직 없다는 뜻이니, Claude Code로 한 번 더 대화한 뒤 위젯을 새로 고칩니다.

7. 공식 값과 나란히 놓고 봅니다. Claude Code에서 `/usage` 를 열면 플랜 한도 막대가 나옵니다. 추정치와 차이가 크면 `token_limit`(위젯)이나 `--token-limit`(터미널) 값을 조정합니다.

8. 며칠 지나면 추이를 봅니다.

   ```bash
   npx -y ccusage@latest daily --last 7
   ```

9. 상태줄에 모델·컨텍스트·한도를 직접 띄우고 싶다면 [상태줄·훅 알림 레시피](/dev/claude-code-statusline-hooks-alert)로 이어집니다.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| `No active session block found.` | 지금 진행 중인 5시간 블록이 없음 | 정상입니다. 작업을 시작하면 블록이 생깁니다 |
| `No Codex usage data found.` | `~/.codex` 에 세션이 없음 | `codex` 로 한 번 대화한 뒤 다시 실행합니다 |
| `%` 가 실제 한도와 다르게 나옴 | 기준 없이 실행하면 "가장 큰 완료 블록" 이 한도가 됨 | `--token-limit` 으로 내 기준을 줍니다 |
| `--live` 옵션이 없다고 나옴 | 실시간 감시 기능은 없음 | 공식 문서가 상태줄 명령을 대신 쓰라고 안내합니다 |
| 첫 실행에서 안내 문구가 섞여 보임 | 텔레메트리 고지 1회 | 표준 오류로 나갑니다. `--offline` 또는 `CCUSAGE_TELEMETRY_DISABLED=1` |
| 위젯이 계속 "loading" / "command not found" | Übersicht가 띄운 셸의 PATH에 node·npx가 없음 | 로그인 셸에서 `which npx` 확인, `NPX` 에 절대 경로를 적습니다 |
| "Command timed out" | 첫 `npx` 내려받기가 느림 | 한 번 기다리거나 `npm i -g ccusage` 로 전역 설치 |
| 위젯의 주·월 남은 양이 실제와 다름 | `stats_limits` 는 비공식 참고치 | 공식 값은 `/usage` 로 확인하고, 참고용으로만 봅니다 |
| 터치바 Claude 타일이 `N/A` | Pro·Max 구독이 아니거나 첫 확인 전 | 로그인 후 첫 대화까지 마치고 10분쯤 기다립니다 |
| 다른 기기에서 쓴 양이 안 보임 | 로컬 기록만 읽음 | 기기마다 그 기기에서 실행합니다. 계정 전체 합계가 아닙니다 |

## ⑦ 비용

- **ccusage** — MIT 오픈소스로 무료입니다. 로컬 파일만 읽고, 가격표는 내장 값으로 계산할 수 있습니다(`--offline`). 텔레메트리는 하루 최대 한 번(버전·OS·CPU 종류·첫 명령 이름·임의 설치 ID)이며 로그 내용은 보내지 않고, `ccusage telemetry disable` 로 끌 수 있습니다([텔레메트리 문서](https://ccusage.com/guide/telemetry), 2026-12-14 확인).
- **Übersicht·터치바 앱** — 무료 오픈소스입니다.
- **구독 한도** — 조회 자체로는 한도가 줄지 않습니다. 다만 터치바 앱의 Claude 확인은 실제 1글자 요청을 보내므로 아주 조금 소모됩니다(README 기준 10분마다, 하루 144회 남짓). 부담되면 해당 백그라운드 작업의 주기를 늘리거나 끄면 됩니다.
- 모델별 단가로 비용을 비교하려면 [AI 비용 계산기](/tools/ai-cost-calculator)를 쓰세요. 이 글에는 가격을 적지 않았습니다.
