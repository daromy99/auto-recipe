---
title: "작업 끝나면 폰으로 알림 오게 (Claude Code 상태줄·훅)"
description: "statusLine으로 모델·컨텍스트·5시간 한도를 상태줄에 띄우고, Notification·Stop 훅으로 승인 대기와 작업 완료를 macOS 알림·텔레그램으로 받는 설정입니다. 스크립트는 그대로 복사해 씁니다."
tools: [claude-code, telegram]
level: setup
goals: [alerts, ai-coding]
topics: [ai]
reviewStatus: verified
verifiedAt: 2026-12-14
updatedAt: 2026-12-14
estimatedMinutes: 30
prerequisites:
  - Claude Code 설치와 로그인 완료 (구독 또는 API)
  - 훅에서 쓸 jq (JSON 처리 도구)
  - 알림을 폰으로 받으려면 텔레그램 계정과 봇 토큰
monthlyCost: "무료(텔레그램 봇)"
accessCost: paid
accessNote: "Claude Code 구독이 있어야 하고, 알림에 쓰는 텔레그램 봇은 무료입니다."
alwaysOnPc: false
requiredAccounts: ["Claude", "Telegram"]
featured: false
---

## ① 한눈에 요약

Claude Code는 오래 도는 작업이 많습니다. 그동안 다른 일을 하다 보면 "승인을 기다리며 멈춰 있는지", "이미 끝났는지" 를 놓치기 쉽습니다. 이 레시피는 아래 세 가지를 붙입니다.

| 붙이는 것 | 무엇을 하나 | 언제 보이나 |
| --- | --- | --- |
| **상태줄(statusLine)** | 터미널 아래 줄에 모델·컨텍스트 사용률·5시간/7일 한도·세션 비용 표시 | 작업하는 동안 계속 |
| **Notification 훅** | 승인 대기·입력 대기 알림 | 자리를 비웠을 때 |
| **Stop 훅** | 응답이 끝났다는 알림 | 작업이 끝난 직후 |

중요한 경계가 하나 있습니다. **훅은 알려 주기만 합니다.** 승인 요청을 대신 눌러 주거나, 권한을 자동으로 허용하지 않습니다. 결정은 사람이 합니다. (같은 이유로 `PermissionRequest` 훅에서 `allow` 를 돌려주는 식으로 승인을 자동화하는 것은 이 글에서 다루지 않습니다.)

상태줄은 Claude Code가 화면을 그릴 때마다 내 스크립트를 실행하고, 스크립트가 표준 출력으로 쓴 한 줄을 그대로 보여 주는 방식입니다. 입력은 표준 입력으로 들어오는 JSON입니다([상태줄 문서](https://code.claude.com/docs/en/statusline), 2026-12-14 확인).

## ② 준비물

- **Claude Code** — `~/.claude/settings.json` 을 고칠 수 있어야 합니다.
- **jq** — 훅과 상태줄에서 JSON을 읽는 데 씁니다. 맥은 `brew install jq`.
- **osascript** — macOS에 기본으로 있습니다. 리눅스·WSL이면 알림 부분을 지우고 텔레그램만 씁니다.
- **텔레그램(선택)** — 봇 토큰과 내 chat_id. 봇은 텔레그램에서 BotFather에게 `/newbot` 으로 만들고, chat_id는 봇에게 말을 건 뒤 `getUpdates` 로 확인합니다([Bot API 문서](https://core.telegram.org/bots/api), 2026-12-14 확인).

토큰은 코드에 쓰지 않습니다. 홈 폴더의 별도 파일에 두고 권한을 좁힙니다.

## ③ 폴더 구조

```text
~
└─ .claude/
   ├─ settings.json          # 상태줄·훅 등록
   ├─ statusline.sh          # 상태줄 스크립트
   └─ hooks/
      ├─ notify.sh           # 알림 스크립트
      └─ telegram.env        # 봇 토큰·chat_id (chmod 600)
```

## ④ 복붙 설정 파일

### 1) `~/.claude/settings.json`

기존 설정이 있으면 **키를 지우지 말고** `statusLine` 과 `hooks` 만 더합니다.

```json
{
  "statusLine": {
    "type": "command",
    "command": "~/.claude/statusline.sh",
    "padding": 0
  },
  "hooks": {
    "Notification": [
      {
        "matcher": "permission_prompt",
        "hooks": [
          { "type": "command", "command": "~/.claude/hooks/notify.sh notify", "timeout": 10 }
        ]
      },
      {
        "matcher": "idle_prompt",
        "hooks": [
          { "type": "command", "command": "~/.claude/hooks/notify.sh notify", "timeout": 10 }
        ]
      }
    ],
    "Stop": [
      {
        "hooks": [
          { "type": "command", "command": "~/.claude/hooks/notify.sh stop", "async": true }
        ]
      }
    ]
  }
}
```

- `padding` 은 상태줄 글자 앞 여백입니다. 기본 0.
- `timeout` 은 초 단위입니다. 알림은 금방 끝나므로 짧게 둡니다.
- `Stop` 훅에 `async: true` 를 주면 알림이 끝날 때까지 응답을 기다리지 않습니다.

### 2) `~/.claude/statusline.sh`

```bash
#!/bin/bash
# 상태줄: 모델 · 컨텍스트 사용률 · 5시간/7일 한도 · 세션 비용
input=$(cat)

model=$(echo "$input" | jq -r '.model.display_name // "claude"')
effort=$(echo "$input" | jq -r '.effort.level // empty')
ctx=$(echo "$input" | jq -r '.context_window.used_percentage // 0' | cut -d. -f1)
five=$(echo "$input" | jq -r '.rate_limits.five_hour.used_percentage // empty')
week=$(echo "$input" | jq -r '.rate_limits.seven_day.used_percentage // empty')
reset=$(echo "$input" | jq -r '.rate_limits.five_hour.resets_at // empty')
cost=$(echo "$input" | jq -r '.cost.total_cost_usd // 0')

[ -n "$effort" ] && model="${model}(${effort})"
line="[${model}] ctx ${ctx}%"

if [ -n "$five" ]; then
  seg="5h ${five}%"
  if [ -n "$reset" ]; then
    left=$(( (reset - $(date +%s)) / 60 ))
    if [ "$left" -gt 0 ]; then
      seg="${seg} ($(printf '%dh%02dm' $((left / 60)) $((left % 60))) 남음)"
    fi
  fi
  line="${line} | ${seg}"
fi
[ -n "$week" ] && line="${line} | 7d ${week}%"
line="${line} | \$$(printf '%.2f' "$cost")"
echo "$line"
```

```bash
chmod +x ~/.claude/statusline.sh
```

표시 예시는 이렇게 나옵니다.

```text
[Opus(high)] ctx 8% | 5h 23.5% (2h10m 남음) | 7d 41.2% | $0.01
```

필드는 없을 수 있습니다. `rate_limits` 는 claude.ai Pro·Max·Ultra 구독에서, 그것도 **그 세션의 첫 응답이 오간 뒤**부터 채워집니다. API 요금제로 쓰면 이 값이 없어서 상태줄에 `ctx` 와 비용만 남습니다. 없는 값을 그냥 건너뛰도록 만든 이유입니다.

### 3) `~/.claude/hooks/notify.sh`

```bash
#!/bin/bash
# 첫 인자로 종류를 받는다: notify(승인 대기·입력 대기) | stop(작업 완료)
kind="${1:-notify}"
input=$(cat)

title="Claude Code"
case "$kind" in
  stop)
    title="Claude Code · 작업 완료"
    body=$(echo "$input" | jq -r '(.last_assistant_message // "작업이 끝났습니다") | gsub("\n"; " ") | .[0:120]')
    ;;
  *)
    body=$(echo "$input" | jq -r '.message // "확인이 필요합니다"')
    case "$(echo "$input" | jq -r '.notification_type // ""')" in
      permission_prompt) title="Claude Code · 승인 대기" ;;
      idle_prompt)       title="Claude Code · 입력 대기" ;;
    esac
    ;;
esac
[ -z "$body" ] && body="확인이 필요합니다"

# 1) macOS 데스크톱 알림 (리눅스·WSL 에서는 이 두 줄을 지운다)
safe=${body//\"/\'}
osascript -e "display notification \"${safe}\" with title \"${title}\"" 2>/dev/null || true

# 2) 텔레그램 (선택)
if [ -f "$HOME/.claude/hooks/telegram.env" ]; then
  . "$HOME/.claude/hooks/telegram.env"
  curl -s -m 5 -o /dev/null -X POST "https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage" \
    --data-urlencode "chat_id=${TG_CHAT_ID}" \
    --data-urlencode "text=[${title}] ${body}" || true
fi
exit 0
```

```bash
chmod +x ~/.claude/hooks/notify.sh
```

알림 본문은 따옴표를 정리하고 줄바꿈을 공백으로 바꿔 한 줄로 만듭니다. 셸 명령에 들어가는 값이므로 이 처리가 없으면 `"` 하나에 알림이 깨집니다.

### 4) 텔레그램 설정 파일(선택)

```bash
mkdir -p ~/.claude/hooks
cat > ~/.claude/hooks/telegram.env <<'EOF'
TG_BOT_TOKEN=YOUR_BOT_TOKEN
TG_CHAT_ID=YOUR_CHAT_ID
EOF
chmod 600 ~/.claude/hooks/telegram.env
```

이 파일은 저장소에 커밋하지 않습니다. 스크립트는 파일이 있을 때만 텔레그램으로 보냅니다.

### 5) 등록 전에 손으로 확인하기

```bash
# 상태줄 스크립트
echo '{"model":{"display_name":"Opus"},"effort":{"level":"high"},"context_window":{"used_percentage":8},"cost":{"total_cost_usd":0.012},"rate_limits":{"five_hour":{"used_percentage":23.5},"seven_day":{"used_percentage":41.2}}}' | ~/.claude/statusline.sh

# 승인 대기 알림
echo '{"notification_type":"permission_prompt","message":"Claude needs your permission to use Bash"}' | ~/.claude/hooks/notify.sh notify

# 작업 완료 알림
echo '{"last_assistant_message":"테스트 12개 통과했습니다.\n커밋할까요?"}' | ~/.claude/hooks/notify.sh stop
```

알림이 뜨면 등록합니다. 설정을 저장한 뒤 Claude Code를 다시 열고, 승인 요청이 뜨는 작업을 시켜 확인합니다.

## ⑤ 단계

1. `~/.claude/statusline.sh` 를 만들고 실행 권한을 줍니다. ④-5의 첫 명령으로 한 줄이 찍히는지 확인합니다. 아무것도 안 찍히면 `chmod +x` 와 `jq` 설치를 먼저 봅니다.
2. `~/.claude/hooks/notify.sh` 를 만들고 ④-5의 두 번째·세 번째 명령으로 알림이 뜨는지 확인합니다.
3. `~/.claude/settings.json` 에 ④-1 내용을 **기존 키와 합쳐서** 넣습니다. JSON이 깨지면 Claude Code가 설정을 읽지 못하므로, 저장 후 `jq . ~/.claude/settings.json` 으로 문법을 한 번 확인합니다.
4. Claude Code를 새로 엽니다. 상태줄이 아래 줄에 보이면 성공입니다. 설정 파일에 `statusLine` 이 있으면 하단 힌트 몇 개는 대신 사라집니다.
5. 승인 대기 알림을 확인합니다. 권한이 필요한 작업을 시키고, 약 6초 동안 키보드를 건드리지 않으면 `permission_prompt` 알림이 옵니다. 이 6초는 "자리를 비운 것으로 보일 때만" 울리는 장치입니다([훅 문서](https://code.claude.com/docs/en/hooks), 2026-12-14 확인). 즉시 울리게 하고 싶다면 `PermissionRequest` 이벤트를 대신 쓸 수 있습니다. 다만 그 이벤트는 승인 여부를 결정하는 자리이기도 하니, 알림만 하려면 결정 필드를 돌려주지 않고 그대로 끝내야 합니다. 그러면 평소처럼 사람에게 묻습니다. 승인 자체를 자동화하는 설정은 이 글에서 다루지 않습니다.
6. 완료 알림을 확인합니다. 작업이 끝나면 `Stop` 훅이 와서 알림이 뜹니다. `idle_prompt` 는 응답이 끝나고 약 60초 동안 입력이 없을 때 오므로, 자리를 비운 채로 두면 끝났다는 알림을 두 번 받을 수 있습니다.
7. 폰에서 받으려면 ④-4 파일을 만들고 5~6단계를 반복합니다. 텔레그램 대화에 알림이 오면 성공입니다.
8. 며칠 쓰면서 알림이 너무 잦으면 매처를 줄입니다. `permission_prompt` 만 남기고 `idle_prompt` 그룹을 지우는 식입니다.
9. 한도까지 상태줄에 넣고 싶다면 같은 파일에서 `ccusage` 를 부르는 방법도 있습니다. [사용량 모니터링 레시피](/dev/claude-codex-usage-limit-monitor)에 그 명령과 주의점을 정리했습니다.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| 상태줄이 안 보임 | 스크립트 실행 권한 없음, `jq` 없음, 출력이 비어 있음 | `chmod +x`, `brew install jq`, ④-5로 직접 실행해 확인 |
| 상태줄에 `ctx 0%` 만 나옴 | 아직 첫 응답 전이거나 필드가 없음 | 정상입니다. 대화가 오가면 채워집니다 |
| `5h`·`7d` 가 아예 안 나옴 | API 요금제이거나 구독이 아님, 또는 첫 응답 전 | 구조상 나올 수 없는 값입니다. `/usage` 로 대신 확인 |
| 훅이 안 울림 | 매처 이름 오타, 설정 파일 문법 오류 | 설정에서 `Notification`·`permission_prompt` 철자를 확인하고 `jq .` 로 검사 |
| 승인 알림이 늦게 옴 | 설계상 6초 지연 | 즉시 필요하면 `PermissionRequest` 이벤트 사용 |
| 같은 일로 알림이 두 번 옴 | `Stop` 에 이어 `idle_prompt` 도 울림 | `idle_prompt` 그룹을 지우고 `Stop` 만 남깁니다 |
| 데스크톱 알림이 안 뜸 | GUI 세션이 없는 곳(SSH·원격) | 맥 데스크톱 세션에서 쓰거나 텔레그램만 사용합니다 |
| 텔레그램 `401 Unauthorized` | 토큰 오타, 앞뒤 공백 | `telegram.env` 를 다시 만들고 `chmod 600` |
| 텔레그램 `chat not found` | chat_id 오타, 봇에게 먼저 말을 안 걸었음 | 봇과 대화를 만든 뒤 `getUpdates` 로 다시 확인 |
| 알림 본문이 깨짐 | 본문에 따옴표·줄바꿈이 섞임 | 스크립트가 이미 정리합니다. 직접 고쳤다면 되돌리세요 |
| 설정을 바꿨는데 그대로 | 세션 재시작 전 | Claude Code를 새로 열거나 `/hooks` 메뉴로 확인 |

## ⑦ 비용

- **Claude Code** — 구독 또는 API 사용료가 듭니다. 상태줄과 훅은 **내 컴퓨터에서 도는 스크립트**라서 토큰을 쓰지 않습니다.
- **텔레그램 Bot API** — 무료입니다. 메시지 발송에 요금이 없습니다.
- **macOS 알림** — 무료입니다.
- 주의할 점은 비용이 아니라 **내용**입니다. `Stop` 훅의 `last_assistant_message` 에는 Claude의 마지막 응답이 담깁니다. 코드 조각이나 민감한 값이 섞일 수 있으니, 텔레그램은 나만 보는 대화나 나만 있는 방으로 보내세요. 여러 사람이 있는 방에 연결하면 그 응답이 함께 공개됩니다.
