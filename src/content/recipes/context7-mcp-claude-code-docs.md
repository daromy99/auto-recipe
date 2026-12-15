---
title: "AI가 없는 함수 지어내는 현상 줄이기 (Context7 MCP + Claude Code)"
description: "Claude Code에 Context7 MCP 서버를 연결해 최신 공식 문서를 코드 생성 전에 불러오게 하고, CLAUDE.md 규칙과 .mcp.json으로 팀에 공유하는 방법을 정리했습니다."
tools: [claude-code, context7]
level: setup
goals: [ai-coding]
topics: [ai]
reviewStatus: verified
verifiedAt: 2026-11-29
updatedAt: 2026-11-29
estimatedMinutes: 20
prerequisites:
  - Claude Code가 설치되어 있고 로그인된 상태
  - 터미널에서 claude 명령을 실행할 수 있는 환경
  - Context7 무료 계정(API 키 발급용, 권장)
monthlyCost: "0원(무료 한도 내)"
accessCost: paid
accessNote: "Claude Code 구독 또는 Anthropic API 키가 필요하고, Context7 MCP 서버는 무료입니다."
alwaysOnPc: false
requiredAccounts: ["Claude 구독 또는 Anthropic API", "Context7(무료)"]
featured: false
---

## ① 한눈에 요약

AI가 낡은 학습 데이터로 존재하지 않는 함수나 옵션을 지어내는 일은 라이브러리 버전이 빠르게 바뀔수록 자주 생깁니다. Context7 MCP 서버를 붙이면 Claude Code가 코드를 쓰기 전에 해당 라이브러리의 문서를 조회해 프롬프트에 가져옵니다.

- Context7 공식 문서의 Claude Code 안내는 원격 HTTP 서버(`https://mcp.context7.com/mcp`)와 로컬 `npx` 서버 두 가지입니다. 이 레시피는 설정이 짧은 원격 HTTP 방식을 기본으로 씁니다.
- API 키는 필수가 아니라 "권장"입니다. 키가 있으면 더 높은 호출 한도를 받는다고 안내합니다.
- 프롬프트 끝에 `use context7`을 붙이거나, CLAUDE.md에 "라이브러리 API를 쓸 때는 Context7로 문서를 먼저 확인하라"는 규칙을 넣어 자동으로 쓰게 합니다.
- 연결은 `claude mcp list`와 Claude Code 안의 `/mcp`로 확인합니다.
- 팀과 공유하려면 `--scope project`로 `.mcp.json`을 만들고, 키는 환경변수로 참조합니다.

> 이 글은 2026-11 기준이며 Claude Code와 Context7의 명령, 한도, 요금은 바뀔 수 있습니다. 적용 전에 [Context7 README](https://github.com/upstash/context7)와 [Claude Code MCP 문서](https://code.claude.com/docs/en/mcp)를 확인하세요. Context7은 문서를 가져와 주는 도구이고, 가져온 문서가 항상 정확하거나 환각이 완전히 사라진다는 보장은 없습니다.

## ② 준비물

- Claude Code (구독 또는 Anthropic API 연동). 설치와 첫 사용은 [Plan Mode MVP 레시피](/dev/claude-code-plan-mode-mvp)를 참고하세요.
- Context7 계정과 API 키. [context7.com/dashboard](https://context7.com/dashboard)의 설정 탭에서 무료로 발급한다고 README에 안내되어 있습니다. 이 글의 예시는 자리표시자 `YOUR_API_KEY`만 씁니다.
- 로컬 `npx` 방식을 쓸 경우 Node.js가 필요합니다. 필요한 버전은 `@upstash/context7-mcp` 패키지 안내를 확인하세요.

키는 셸 환경변수에 둡니다. 예시입니다.

```bash
# macOS/Linux (셸 설정 파일에 추가)
export CONTEXT7_API_KEY="YOUR_API_KEY"
```

```powershell
# Windows PowerShell (현재 사용자 환경변수로 저장, 새 터미널에서 적용)
[Environment]::SetEnvironmentVariable("CONTEXT7_API_KEY", "YOUR_API_KEY", "User")
```

## ③ 폴더 구조

```text
my-project/
├─ .mcp.json          # project 스코프로 추가하면 생기는 팀 공유 설정 (키는 넣지 않음)
├─ CLAUDE.md          # Context7 사용 규칙
├─ .gitignore         # .env 등 비밀 파일 제외
└─ src/
```

`local`과 `user` 스코프 설정은 프로젝트 폴더가 아니라 홈 폴더의 `~/.claude.json`에 저장됩니다.

## ④ 복붙 설정 파일

### 1) 원격 HTTP 방식 (Context7 공식 안내)

```bash
claude mcp add --scope user --header "Authorization: Bearer YOUR_API_KEY" --transport http context7 https://mcp.context7.com/mcp
```

### 2) 로컬 npx 방식 (Context7 공식 안내)

```bash
claude mcp add --scope user context7 -- npx -y @upstash/context7-mcp --api-key YOUR_API_KEY
```

두 방식 모두 명령줄에 키를 직접 쓰면 셸 히스토리와 `~/.claude.json`에 평문으로 남을 수 있습니다. 개인 PC 한 대에서만 쓴다면 감수할 수 있지만, 공유 PC나 화면 공유 상황에서는 아래 환경변수 방식을 권합니다.

### 3) 팀 공유용 `.mcp.json` (키는 환경변수 참조)

```json
{
  "mcpServers": {
    "context7": {
      "type": "http",
      "url": "https://mcp.context7.com/mcp",
      "headers": {
        "Authorization": "Bearer ${CONTEXT7_API_KEY}"
      }
    }
  }
}
```

Claude Code 문서에 따르면 `.mcp.json`의 `url`과 `headers`에서 `${VAR}` 형태의 환경변수 확장을 지원합니다. 값이 없는 변수는 글자 그대로 남고 `claude mcp list`에 경고가 표시됩니다.

### 4) CLAUDE.md 규칙

```markdown
## 라이브러리 문서 규칙

- 외부 라이브러리·프레임워크의 API를 쓰거나 설정 방법을 안내할 때는 코드를 쓰기 전에 Context7 MCP로 최신 문서를 먼저 확인한다.
- 먼저 `resolve-library-id`로 라이브러리 ID를 찾고, `query-docs`로 필요한 내용을 조회한다.
- 문서에서 확인되지 않은 함수·옵션·인자는 쓰지 않는다. 확인하지 못했다면 추측하지 말고 그 사실을 알린다.
- 버전이 정해져 있으면 질문에 버전을 함께 적는다.
```

Context7 README도 `ctx7 setup`을 쓰지 않을 경우 이런 규칙을 CLAUDE.md에 넣을 것을 안내합니다. 위 도구 이름(`resolve-library-id`, `query-docs`)은 README에 적힌 MCP 도구입니다.

### 5) 프롬프트 예시

```text
지금 package.json에 있는 버전 기준으로 이 라이브러리의 설정 방법을 알려줘. use context7
```

```text
Supabase 클라이언트 초기화 코드를 작성해줘. use library /supabase/supabase for API and docs.
```

## ⑤ 단계

1. [context7.com/dashboard](https://context7.com/dashboard)에서 로그인하고 설정 탭에서 API 키를 발급합니다.
2. 키를 환경변수 `CONTEXT7_API_KEY`에 저장하고 새 터미널을 엽니다. 키를 코드나 문서에 붙여 넣지 않습니다.
3. 개인용으로 빠르게 시작하려면 ④-1의 원격 HTTP 명령을 실행합니다. 키가 명령줄에 남는 것이 싫다면 `--scope project`로 추가한 뒤 `.mcp.json`을 ④-3처럼 환경변수 참조로 바꿉니다.
4. `claude mcp list`를 실행해 `context7`이 목록에 있고 연결 상태가 정상인지 봅니다. 자세한 정보는 `claude mcp get context7`로 확인합니다.
5. Claude Code를 시작하고 `/mcp`를 입력해 서버 상태와 도구 목록을 확인합니다.
6. 프로젝트 루트의 CLAUDE.md에 ④-4의 규칙을 추가합니다.
7. 평소 쓰던 프롬프트 끝에 `use context7`을 붙여 시험합니다. 도구 호출 허가를 묻는 화면이 나오면 내용을 확인한 뒤 허용합니다.
8. 팀 저장소라면 `.mcp.json`을 커밋합니다. 팀원은 각자 `CONTEXT7_API_KEY`를 설정해야 하고, 처음 열 때 project 스코프 서버를 승인하라는 안내가 나옵니다.
9. 연결을 끊고 싶으면 `claude mcp remove context7`을 실행합니다.

스코프 선택 기준은 아래 표와 같습니다(Claude Code 문서 기준).

| 스코프 | 적용 범위 | 팀 공유 | 저장 위치 |
| --- | --- | --- | --- |
| `local` (기본값) | 현재 프로젝트만 | 아니오 | `~/.claude.json` |
| `project` | 현재 프로젝트만 | 예(버전 관리) | 프로젝트 루트의 `.mcp.json` |
| `user` | 내 모든 프로젝트 | 아니오 | `~/.claude.json` |

계획 단계에서 설계 품질을 높이는 방법은 [Plan Mode 레시피](/dev/claude-code-plan-mode-mvp)에서, 토큰을 아끼는 방법은 [Claude와 Gemini 하이브리드 레시피](/dev/claude-gemini-hybrid-token-saving)에서 다룹니다.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| `claude mcp list`에 context7이 없음 | 다른 스코프나 다른 폴더에 추가함 | 기본 스코프는 `local`이라 추가한 프로젝트에서만 보입니다. 모든 프로젝트에서 쓰려면 `--scope user`로 추가한다 |
| 연결 실패로 표시됨 | URL 오타, 네트워크 차단, 헤더 형식 오류 | URL `https://mcp.context7.com/mcp`와 헤더 `Authorization: Bearer ...` 형식을 다시 확인한다 |
| `.mcp.json`에서 인증 오류, 목록에 경고 | `${CONTEXT7_API_KEY}`가 설정되지 않아 글자 그대로 전달됨 | 환경변수를 설정하고 새 터미널에서 Claude Code를 다시 시작한다 |
| `.mcp.json`의 서버가 로드되지 않음 | project 스코프 서버 승인을 거절했거나 아직 안 함 | `claude mcp reset-project-choices`로 승인 선택을 초기화하고 다시 연다 |
| `use context7`을 써도 문서를 조회하지 않음 | 서버 미연결 또는 모델이 도구를 선택하지 않음 | `/mcp`로 연결을 확인하고, 라이브러리 ID를 `use library /org/project`로 직접 지정한다 |
| 한도 초과 후 응답이 막힘 | 무료 플랜 월간 호출 한도 소진 | ⑦의 한도를 확인하고 호출을 줄이거나 플랜을 검토한다. 프롬프트마다 습관적으로 붙이지 않는다 |
| 엉뚱한 버전의 문서가 나옴 | 버전을 지정하지 않음 | 프롬프트에 쓰고 있는 버전을 함께 적는다 |
| 키가 저장소에 올라감 | `.mcp.json`이나 문서에 키를 직접 적음 | `${CONTEXT7_API_KEY}` 참조만 커밋한다. 이미 올렸다면 대시보드에서 키를 새로 발급한다 |

## ⑦ 비용

- Context7 무료 플랜은 월 1,000회 API 호출이며 Search API와 Context API 호출이 모두 포함됩니다. 한도에 도달하면 월간 초기화까지 하루 20회의 보너스 호출이 제공된다고 안내합니다. 유료 Pro 플랜은 좌석당 월 10달러에 월 2,000회 포함입니다. 출처: [context7.com/plans](https://context7.com/plans) (2026-11-29 확인).
- API 키 자체는 필수가 아니며, 키가 있으면 더 높은 호출 한도를 받는다고 README에 안내되어 있습니다. 구체적인 초당·분당 한도는 공식 페이지에서 확인하지 못했습니다. 출처: [GitHub README](https://github.com/upstash/context7) (2026-11-29 확인).
- Claude Code 자체 비용은 구독 또는 API 사용량에 따릅니다. 조회한 문서가 컨텍스트에 들어가므로 토큰 사용량이 늘 수 있습니다. [토큰 계산기](/tools/token-counter)와 [AI 비용 계산기](/tools/ai-cost-calculator)로 추정해 보세요.
- 이 레시피의 월 비용은 무료 플랜 한도 안에서 쓸 때 0원입니다(Claude Code 이용료 제외).
