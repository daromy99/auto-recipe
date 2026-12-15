---
title: "긴 작업에서 한도 아끼는 법 (Claude Code 토큰 다이어트)"
description: "CLAUDE.md를 짧게 줄이고, /context·/usage로 새는 지점을 찾고, 탐색과 테스트를 서브에이전트에 맡겨 메인 컨텍스트와 한도를 아끼는 실전 규칙을 정리했습니다."
tools: [claude-code]
level: setup
goals: [ai-coding, zero-cost]
topics: [ai]
reviewStatus: verified
verifiedAt: 2026-12-14
updatedAt: 2026-12-14
estimatedMinutes: 45
prerequisites:
  - Claude Code 설치와 로그인 완료
  - git 저장소로 관리하는 프로젝트 (CLAUDE.md와 .claude/ 를 둘 곳)
  - npm test 같은 검사 명령이 있는 프로젝트 (없어도 됩니다)
monthlyCost: "구독 요금 그대로"
alwaysOnPc: false
requiredAccounts: ["Claude"]
featured: false
---

## ① 한눈에 요약

토큰은 "대화가 다시 읽는 양" 으로 늘어납니다. 같은 파일을 열 번 고치면 그 파일 내용이 매 요청에 다시 실립니다. 그래서 한도를 아끼는 일은 대부분 **컨텍스트를 작게 유지하는 일**입니다.

| 방법 | 줄어드는 것 | 크게 줄어드는 경우 |
| --- | --- | --- |
| `CLAUDE.md` 를 짧게 (200줄 이내 권장) | 매 요청에 실리는 고정 지시 | 지시가 길고 잡다할수록 |
| `/clear` 로 작업 사이 비우기 | 앞 작업의 잔여 대화 | 주제가 바뀔 때마다 |
| `/compact` 로 요약하며 이어 가기 | 누적된 대화 길이 | 같은 작업을 오래 끌 때 |
| 탐색·테스트를 **서브에이전트**로 분리 | 메인 대화에 남는 로그·파일 덩어리 | 큰 로그, 넓은 코드 탐색 |
| 훅으로 출력을 미리 다듬기 | 도구 결과로 들어오는 양 | 테스트·빌드 출력이 길 때 |
| 모델·effort 를 작업에 맞추기 | 요청당 단가 | 단순 작업에 큰 모델을 쓸 때 |

먼저 솔직하게 짚어 둘 것이 있습니다. **서브에이전트도 같은 사용 한도를 씁니다.** 서브에이전트는 자기 몫의 요청을 따로 보내고, 그 요청도 내 구독 한도에 들어갑니다([서브에이전트 문서](https://code.claude.com/docs/en/sub-agents), 2026-12-14 확인). 서브에이전트로 아끼는 것은 "한도 자체" 가 아니라 **메인 대화가 그 내용을 계속 다시 읽지 않게 하는 몫**입니다. 그래서 아래 순서도 "고정 지시 줄이기 → 컨텍스트 비우기 → 큰 덩어리 분리" 로 잡았습니다.

## ② 준비물

- **Claude Code** — `/context`, `/usage`, `/compact`, `/clear` 를 쓸 수 있는 버전.
- **git 저장소** — `CLAUDE.md` 와 `.claude/` 를 프로젝트에 둡니다.
- **선택: jq** — ④-5의 훅 스크립트에서 씁니다.

## ③ 폴더 구조

```text
project/
├─ CLAUDE.md                  # 매 세션 읽히는 짧은 규칙
├─ .claude/
│  ├─ rules/
│  │  ├─ tests.md             # 테스트 규칙 (paths 로 범위 제한)
│  │  └─ frontend.md          # 화면 규칙 (paths 로 범위 제한, 선택)
│  ├─ agents/
│  │  ├─ explorer.md          # 읽기 전용 탐색 담당
│  │  └─ test-runner.md       # 테스트 실행·요약 담당
│  ├─ hooks/
│  │  └─ trim-test-output.sh  # 긴 출력 줄이기
│  └─ settings.json           # 훅 등록
└─ docs/
   └─ NOTES.md                # 절차·배경은 여기로 (필요할 때만 읽힘)
```

## ④ 복붙 설정 파일

### 1) 짧은 `CLAUDE.md`

길게 쓰지 말고, **매 세션 알아야 하는 것만** 남깁니다. 공식 문서도 파일당 200줄 이내를 권하고, 여러 단계짜리 절차는 스킬이나 경로 한정 규칙으로 옮기라고 안내합니다([메모리 문서](https://code.claude.com/docs/en/memory), 2026-12-14 확인).

```markdown
# 프로젝트 규칙

## 명령
- 개발: npm run dev
- 테스트: npm test
- 타입 검사: npm run check

## 구조
- 화면은 src/views, 공용 로직은 src/lib 에 둔다.

## 작업 원칙
- 코드를 바꾸면 npm test 와 npm run check 를 먼저 통과시킨다.
- 새 파일을 만들기 전에 같은 역할의 기존 파일을 먼저 찾는다.
- 값(주소·이름)은 한 곳에서만 정하고 나머지는 가져다 쓴다.
- 비밀 값은 코드에 쓰지 않는다. 자리표시자만 쓴다.

## 하지 말 것
- 요청 범위 밖의 리팩터링
- 푸시와 배포 (사람이 확인한 뒤에만)

## 압축 지침
When you are using compact, please focus on test output and code changes
```

마지막 `## 압축 지침` 은 `/compact` 가 대화를 요약할 때 무엇을 남길지 알려 주는 자리입니다. 공식 문서가 같은 형태의 절을 예로 듭니다.

### 2) 경로 한정 규칙 — `.claude/rules/tests.md`

프런트매터의 `paths` 가 맞는 파일을 다룰 때만 읽힙니다. 항상 실려 있던 규칙을 여기로 옮기면 그만큼 매 요청이 가벼워집니다.

```markdown
---
paths:
  - "tests/**/*.ts"
  - "src/**/*.test.ts"
---

# 테스트 규칙

- 새 동작에는 테스트를 하나 이상 붙인다.
- 네트워크를 타는 테스트는 만들지 않는다. 대신 주입한 함수를 쓴다.
- 실패 메시지는 "무엇이·왜" 를 담는다.
```

주의할 점이 하나 있습니다. 경로 한정 규칙은 **그 파일을 읽거나 고칠 때** 실립니다. 작업이 그 경로를 건드리지 않으면 아예 안 실리므로, "항상 지켜야 하는 안전 규칙" 은 여기가 아니라 `CLAUDE.md` 에 둡니다.

### 3) 탐색 담당 서브에이전트 — `.claude/agents/explorer.md`

```markdown
---
name: explorer
description: 코드베이스에서 파일·심볼·설정을 찾아 요약만 돌려준다. 수정은 하지 않는다.
tools: Read, Grep, Glob
model: haiku
---

너는 탐색 담당이다. 파일을 고치지 않는다.
- 요청받은 것을 찾아 "어느 파일 몇 번째 줄에 무엇이 있는지" 만 정리해 돌려준다.
- 파일 내용을 통째로 붙이지 않는다. 필요한 줄만 인용한다.
- 찾지 못하면 찾아본 경로와 검색어를 적는다.
```

`tools` 에서 Edit·Write 를 빼 두면 실수로 고치는 일이 없고, `model: haiku` 로 값싼 모델에 맡길 수 있습니다.

### 4) 테스트 담당 서브에이전트 — `.claude/agents/test-runner.md`

```markdown
---
name: test-runner
description: 테스트와 타입 검사를 실행하고 실패 원인만 요약한다.
tools: Bash, Read
---

너는 검사 담당이다.
- npm test 와 npm run check 를 실행한다.
- 결과는 "통과 개수 / 실패 목록(파일·테스트명·한 줄 원인)" 으로만 보고한다.
- 로그 전체를 붙이지 않는다. 실패한 부분만 인용한다.
- 코드를 고치지 않는다. 고칠 곳을 제안만 한다.
```

### 5) 긴 출력을 미리 줄이는 훅 — `.claude/hooks/trim-test-output.sh`

테스트 출력이 수백 줄이면 그 전부가 대화에 남습니다. 아래 훅은 테스트 명령일 때만 **마지막 100줄**로 잘라서 실행합니다.

```bash
#!/bin/bash
# PreToolUse(Bash): 테스트 명령의 출력을 마지막 100줄만 남긴다
input=$(cat)
cmd=$(echo "$input" | jq -r '.tool_input.command')

pattern='^(npm test|npx vitest run|pytest|go test)( [^;&|<>`$#[:cntrl:]]*)?$'
if [[ "$cmd" =~ $pattern ]]; then
  new_cmd="$cmd 2>&1 | tail -n 100"
  echo "$input" | jq --arg c "$new_cmd" \
    '{hookSpecificOutput: {hookEventName: "PreToolUse", updatedInput: (.tool_input + {command: $c})}}'
else
  echo '{}'
fi
```

```bash
chmod +x .claude/hooks/trim-test-output.sh
```

등록은 프로젝트의 `.claude/settings.json` 에 넣습니다. 이 파일은 저장소에 커밋해 팀이 함께 쓸 수 있습니다.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          { "type": "command", "command": ".claude/hooks/trim-test-output.sh" }
        ]
      }
    ]
  }
}
```

`tail` 로 잘라도 실패 줄이 사라질 수 있습니다. 실패가 의심되면 잘라진 명령이 아니라 원래 명령을 한 번 더 돌려 확인하세요.

## ⑤ 단계

1. **지금 상태를 잽니다.** Claude Code에서 `/context all` 을 실행합니다. 목록의 **Memory files** 에 `CLAUDE.md` 가 잡히는지, 몇 줄인지 봅니다. 파일 줄 수는 `wc -l CLAUDE.md` 로 확인합니다.

2. **낭비 지점을 공식 기능으로 찾습니다.** `/usage` 를 열고 `d`(24시간)와 `w`(7일)를 오가며 봅니다. Pro·Max·Ultra·Team 같은 플랜에서는 최근 사용이 무엇에 쓰였는지(스킬·서브에이전트·플러그인·MCP 서버)와 **추천 행**이 나옵니다. 추천 행은 `25% Trim ~/code/api/CLAUDE.md · 49k tokens per request` 처럼, 어떤 파일이 요청마다 몇 토큰을 쓰는지 알려 줍니다. 이 숫자가 이 작업의 출발점입니다.

   > 이 분석은 이 컴퓨터의 로컬 기록으로 계산한 근사치이고, 다른 기기나 웹에서 쓴 양은 들어가지 않습니다.

3. **`CLAUDE.md` 를 줄입니다.** ④-1 형태로 다시 씁니다. 기준은 세 가지입니다.
   - 매 세션 필요한가? 아니면 `docs/NOTES.md` 로 옮깁니다.
   - 특정 파일에서만 필요한가? `.claude/rules/` 의 `paths` 규칙으로 옮깁니다.
   - 여러 단계짜리 절차인가? 스킬로 옮깁니다.

4. **줄인 뒤 다시 잽니다.** 새 세션을 열고 `/context all` 로 Memory files 크기가 줄었는지 확인합니다. `/doctor prompt-audit` 를 쓰면 오래된 지시·서로 모순되는 지시를 찾아 제안해 줍니다(이 기능은 Claude Code 2.1.283 이상).

5. **큰 덩어리를 서브에이전트로 넘깁니다.** ④-3, ④-4 파일을 만든 뒤 이렇게 시킵니다.

   ```text
   explorer 서브에이전트로 이 저장소에서 결제 관련 코드가 어디에 있는지 찾아 요약만 가져와 줘.
   파일 내용은 붙이지 말고 위치와 역할만.
   ```

   탐색 결과가 메인 대화에 쏟아지지 않고 요약만 남습니다.

6. **긴 출력을 훅으로 자릅니다.** ④-5를 등록하고 테스트를 한 번 돌립니다. 대화에 남는 출력이 짧아졌는지 `tail` 이 붙은 명령이 실행됐는지로 확인합니다.

7. **작업 사이를 비웁니다.** 새 주제로 넘어갈 때 `/clear` 를 씁니다. 나중에 돌아올 작업이면 `/rename` 으로 이름을 남기고 지운 뒤 `/resume` 으로 돌아옵니다.

8. **같은 작업을 길게 끌 때는 `/compact` 를 씁니다.** 요약에 집중할 내용을 함께 적으면 보존되는 정보가 달라집니다.

   ```text
   /compact 테스트 결과와 바뀐 API 시그니처 중심으로 남겨 줘
   ```

9. **모델·effort 를 작업에 맞춥니다.** 단순 수정은 가벼운 쪽으로, 설계·디버깅은 큰 쪽으로 `/model`, `/effort` 로 바꿉니다. 서브에이전트는 파일 프런트매터의 `model` 로 따로 정합니다.

10. **결과를 비교합니다.** 며칠 뒤 `/usage` 의 24시간·7일 숫자와 추천 행이 줄었는지 봅니다. 단가 비교는 [AI 비용 계산기](/tools/ai-cost-calculator)에 호출량과 글자 수를 넣어 계산합니다.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| 서브에이전트를 썼는데 한도가 그대로 | 서브에이전트 요청도 같은 한도를 씀 | 정상입니다. 메인 대화가 가벼워지는 것이 목적입니다 |
| `/compact` 뒤에 규칙을 잊음 | 대화가 요약되며 앞부분이 압축됨 | 항상 지켜야 할 규칙은 대화가 아니라 `CLAUDE.md` 에 둡니다 |
| 경로 한정 규칙이 안 먹음 | 그 경로를 아직 읽거나 고치지 않음 | 해당 파일을 다룰 때 실립니다. 상시 규칙은 `CLAUDE.md` 로 |
| 서브에이전트가 `CLAUDE.md` 를 모름 | `omitClaudeMd: true` 로 시작했거나 위임 메시지에 맥락이 없음 | 필요한 맥락을 위임 메시지에 적거나 `omitClaudeMd` 를 뺍니다 |
| 컨텍스트가 줄지 않음 | 도구 결과·MCP 목록이 큰 쪽이 원인 | `/context all` 로 항목별 크기를 보고, 안 쓰는 MCP 서버를 끕니다 |
| 훅이 테스트 명령을 못 잡음 | 명령이 패턴과 다름(`npm run test:unit` 등) | 스크립트의 `pattern` 에 실제 명령을 추가합니다 |
| 훅 등록 후 테스트가 안 돎 | 스크립트 권한·jq 없음 | `chmod +x`, `brew install jq` 확인 |
| `used_percentage` 가 모델 한도와 다름 | 자동 압축 기준 창을 분모로 씀 | 모델 전체 창 대비로 보려면 토큰 수를 직접 계산합니다 |
| 줄였는데 비용이 그대로 | 모델·출력 길이가 더 큰 요인 | `/usage` 로 모델별 사용을 보고 모델 선택을 먼저 조정합니다 |
| 추천 행이 안 보임 | 플랜·버전 차이, 또는 로컬 기록 부족 | `/context` 로 직접 보고, 기록이 쌓인 뒤 다시 확인 |

## ⑦ 비용

- 이 레시피는 **새로 드는 비용이 없습니다.** 이미 쓰는 Claude Code 구독·API 요금 안에서 컨텍스트를 줄이는 방법입니다.
- 줄어드는 것은 요청당 토큰이고, 청구는 구독이면 한도 소모, API면 토큰 단가입니다. 단가가 궁금하면 [AI 비용 계산기](/tools/ai-cost-calculator)로 모델별 차이를 비교하세요.
- 훅과 서브에이전트 정의 파일은 내 컴퓨터에 있는 텍스트라서 그 자체로는 비용이 없습니다. 다만 서브에이전트를 부를 때마다 요청이 한 번 더 나가므로, 아주 작은 일은 서브에이전트 없이 직접 시키는 편이 낫습니다.
