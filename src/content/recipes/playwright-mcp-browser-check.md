---
title: "AI가 직접 브라우저 열어 화면·버튼 검사하기 (Playwright MCP)"
description: "Claude Code에 Playwright MCP를 연결해 로컬 개발 서버를 실제 브라우저로 열고 버튼·폼·콘솔 에러·모바일 화면을 점검시키는 설치법과 복붙 프롬프트입니다."
tools: [claude-code, playwright]
level: setup
goals: [ai-coding, website]
topics: [ai]
reviewStatus: verified
verifiedAt: 2026-11-29
updatedAt: 2026-11-29
estimatedMinutes: 30
prerequisites:
  - Node.js 20 이상 (Playwright MCP 공식 README 기준)
  - Claude Code가 설치되어 있고 로그인된 상태
  - "로컬에서 띄울 수 있는 웹 프로젝트 (예: http://localhost:4321)"
monthlyCost: "0원(MCP 서버 무료)"
accessCost: paid
accessNote: "Claude Code 구독 또는 Anthropic API 키가 필요하고, Playwright MCP 서버는 무료입니다."
alwaysOnPc: false
requiredAccounts: ["Claude 구독 또는 Anthropic API"]
featured: false
---

## ① 한눈에 요약

- Claude Code에 Playwright MCP 서버를 한 줄로 연결하면, AI가 실제 브라우저로 로컬 개발 서버를 열 수 있습니다.
- AI는 화면 이미지 대신 접근성 스냅샷(페이지 구조 텍스트)을 읽고 버튼 클릭, 폼 입력, 콘솔 에러 확인, 화면 크기 변경을 합니다.
- 코드를 고친 뒤 "사람이 직접 열어 보는" 확인 단계를 AI에게 맡길 수 있습니다.
- `CLAUDE.md`에 "UI를 바꾸면 Playwright MCP로 확인" 규칙을 넣어 두면 매번 지시하지 않아도 됩니다.
- 로그인이 필요한 사이트와 운영 사이트에는 쓰지 마세요. 로컬 개발 서버 전용으로 시작하는 것이 안전합니다.

> 이 내용은 2026-11 기준이며, 옵션과 도구 이름은 바뀔 수 있습니다. 적용 전에 [Playwright MCP 공식 저장소](https://github.com/microsoft/playwright-mcp)와 [Claude Code MCP 문서](https://code.claude.com/docs/en/mcp)를 확인하세요.

설계 단계부터 AI와 함께 만드는 방법은 [/dev/claude-code-plan-mode-mvp](/dev/claude-code-plan-mode-mvp)에서 다룹니다. 이 글은 만든 뒤의 "화면 검사"만 다룹니다.

## ② 준비물

- Node.js 20 이상. 공식 README에 요구 버전으로 적혀 있습니다(2026-11-29 확인).
- Claude Code. `claude mcp ...` 명령이 동작해야 합니다.
- 검사할 로컬 개발 서버. 이 글은 `http://localhost:4321` 을 예시로 씁니다. 포트는 프로젝트마다 다릅니다.
- 브라우저. 처음 실행할 때 브라우저가 없다는 오류가 나면 ⑥ 표를 참고하세요.

자주 쓰는 옵션은 아래와 같습니다. 모두 공식 README의 옵션 표에서 확인한 것입니다(2026-11-29 확인).

| 옵션 | 설명 |
| --- | --- |
| `--headless` | 브라우저 창 없이 실행. 기본값은 창이 보이는 모드 |
| `--browser` | 사용할 브라우저 또는 채널: `chrome`, `firefox`, `webkit`, `msedge` |
| `--viewport-size` | 화면 크기. 예: `1280x720` |
| `--device` | 기기 에뮬레이션. 예: `iPhone 15` |
| `--isolated` | 프로필을 디스크가 아닌 메모리에 두고 세션이 끝나면 버림 |
| `--allowed-origins` | 접속을 허용할 출처 목록(세미콜론 구분). 보안 경계는 아님 |
| `--output-dir` | 자동으로 이름 붙는 결과 파일의 저장 폴더 |
| `--caps` | 추가 기능. 예: `vision`, `pdf`, `devtools` |

## ③ 폴더 구조

```text
my-web-project/
├─ CLAUDE.md              # "UI 변경 후 Playwright MCP로 확인" 규칙
├─ .mcp.json              # (선택) 팀과 공유할 때 project 범위로 생기는 파일
├─ .playwright-mcp/       # (선택) 스냅샷·스크린샷 등 결과물이 쌓일 수 있는 폴더. 실제 위치는 --output-dir 로 지정
├─ src/
└─ package.json
```

`.playwright-mcp/` 폴더가 생기는지, 어디에 생기는지는 버전에 따라 다를 수 있습니다. `--output-dir` 로 위치를 정하고 `.gitignore` 에 넣어 두면 안전합니다.

## ④ 복붙 설정 파일

### 1) 설치 명령 (기본)

```bash
claude mcp add playwright npx @playwright/mcp@latest
```

공식 README가 Claude Code용으로 안내하는 명령입니다(2026-11-29 확인).

### 2) 옵션을 붙인 설치 명령

stdio 서버에 옵션을 넘길 때는 `--` 뒤에 서버 명령을 씁니다. `--` 앞은 Claude Code의 옵션이고, 뒤는 서버에 그대로 전달됩니다([Claude Code MCP 문서](https://code.claude.com/docs/en/mcp), 2026-11-29 확인).

```bash
# 창 없이 + 모바일 기기 에뮬레이션 + 세션이 끝나면 프로필 삭제
claude mcp add playwright -- npx @playwright/mcp@latest --headless --isolated --device "iPhone 15"
```

### 3) .mcp.json (팀과 공유할 때)

`--scope project` 로 추가하면 프로젝트 루트의 `.mcp.json` 에 저장됩니다. 직접 만든다면 공식 README의 표준 설정과 같은 형태입니다.

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest", "--isolated"]
    }
  }
}
```

### 4) CLAUDE.md에 넣을 규칙

```markdown
## UI 검증 규칙
- 화면(UI)을 바꾼 뒤에는 개발 서버(http://localhost:4321)를 띄우고 Playwright MCP로 직접 확인한다.
- 확인 항목: 페이지가 열리는지, 콘솔 에러가 없는지, 바뀐 버튼·링크가 동작하는지, 모바일 폭(375x812)에서 깨지지 않는지.
- 로컬 개발 서버 외의 주소(운영 사이트, 로그인이 필요한 사이트)는 열지 않는다.
- 확인 결과는 "무엇을 열고 무엇을 눌렀고 무엇이 보였는지"를 짧게 보고한다.
```

### 5) 점검 체크리스트 프롬프트 (복붙용)

```text
Playwright MCP로 http://localhost:4321 을 열어서 아래를 순서대로 점검하고 결과를 표로 보고해줘.

1. 첫 화면을 열고 접근성 스냅샷을 읽어서 제목, 메뉴, 주요 버튼이 보이는지 확인
2. 콘솔 메시지를 확인해서 error 와 warning 을 모두 알려줘
3. 메뉴의 각 링크를 눌러서 이동되는지, 404 가 나지 않는지 확인
4. 문의/검색 같은 폼이 있으면 예시 값(user@example.com, 테스트 문장)을 입력하고 제출해서 결과 화면 확인
5. 화면 크기를 375x812 로 바꾸고 메뉴가 열리고 닫히는지, 가로 스크롤이 생기지 않는지 확인
6. 문제를 발견하면 코드는 고치지 말고 먼저 원인 후보와 수정 제안만 알려줘

운영 사이트나 로그인이 필요한 주소는 열지 마. 실제 이메일·비밀번호는 입력하지 마.
```

### 6) 결과를 테스트 코드로 남길 때 쓰는 프롬프트

```text
방금 점검한 흐름(첫 화면 열기 -> 메뉴 클릭 -> 폼 제출)을 Playwright 테스트 코드(TypeScript)로 정리해줘.
- 주소는 하드코딩하지 말고 baseURL 설정을 쓰자
- 요소는 역할(role)과 이름으로 찾자
- 파일은 tests/smoke.spec.ts 에 만들자
```

## ⑤ 단계

1. 프로젝트 폴더에서 ④-1 명령을 실행해 MCP 서버를 추가합니다. 범위를 정하려면 `--scope local`(기본), `--scope project`, `--scope user` 중 하나를 붙입니다.
2. `claude mcp list` 로 `playwright` 가 `Connected` 로 보이는지 확인합니다. Claude Code 안에서는 `/mcp` 로도 상태를 볼 수 있습니다.
3. 개발 서버를 켭니다. 예: `npm run dev`. 주소와 포트를 터미널 출력에서 확인합니다.
4. Claude Code를 실행하고 ④-5 프롬프트를 붙여 넣습니다. 처음 도구를 쓸 때 사용 허가를 묻는 창이 뜨면 내용을 읽고 승인합니다.
5. AI가 브라우저를 열고 `browser_snapshot`, `browser_click`, `browser_type`, `browser_console_messages`, `browser_resize` 같은 도구를 쓰는 과정을 지켜봅니다. 기본이 창이 보이는 모드라 화면이 움직이는 것을 볼 수 있습니다.
6. 보고된 문제는 코드를 고치게 한 뒤 같은 프롬프트로 다시 확인시킵니다.
7. 반복해서 쓸 만하면 ④-4 규칙을 `CLAUDE.md` 에 넣습니다.
8. 같은 점검을 계속 반복해야 하면 ④-6 프롬프트로 테스트 코드를 만들고, 이후에는 AI 없이 `npx playwright test` 로 실행합니다. 공식 README는 `--codegen` 옵션(typescript, python, java, csharp, none)과 `browser_start_recording`·`browser_stop_recording` 도구로 Playwright 코드를 얻는 방법을 소개합니다. 이 도구들은 `--caps=devtools` 같은 추가 기능으로 켜야 할 수 있으므로 README의 해당 항목을 확인하세요(2026-11-29 확인).

모바일 점검은 두 방법이 있습니다. 서버를 `--device "iPhone 15"` 로 시작하거나, 프롬프트로 `browser_resize` 를 시켜 화면 크기만 바꿉니다. 기기 에뮬레이션이 터치·사용자 에이전트까지 흉내 내므로 더 현실적입니다.

### 보안 주의

- Playwright MCP는 보안 경계가 아닙니다. README에 그렇게 명시되어 있습니다. `--allowed-origins` 도 보안 경계가 아니고 리다이렉트에는 영향이 없다고 적혀 있습니다(2026-11-29 확인).
- 기본 설정은 로그인 정보가 프로필에 남는 지속형입니다. README는 로그인 정보가 지속 프로필에 저장된다고 설명합니다. 개인 계정에 로그인한 상태로 AI가 돌아다니지 않게 `--isolated` 를 쓰세요.
- 외부 사이트의 글을 읽는 MCP 서버는 프롬프트 주입 위험이 있습니다. Claude Code 문서도 신뢰하는 서버만 연결하라고 경고합니다. 페이지 안의 글이 AI에게 명령처럼 보일 수 있으므로 로컬 개발 서버만 여는 것이 가장 안전합니다.
- `browser_run_code_unsafe` 는 README가 임의 코드 실행과 같은 위험이 있다고 경고하는 도구입니다. 필요 없다면 허가하지 마세요.
- 운영 사이트에서 폼 제출이나 삭제 버튼을 누르게 하면 실제 데이터가 바뀝니다. 운영 점검은 사람이 하세요.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| `claude mcp list` 에서 `Failed to connect` | Node.js 버전이 낮거나 `npx` 가 서버를 못 받음 | `node -v` 로 20 이상인지 확인하고, 터미널에서 `npx @playwright/mcp@latest --help` 가 도는지 직접 실행해 본다 |
| 첫 실행 때 브라우저를 찾을 수 없다는 오류 | Playwright용 브라우저가 설치되지 않음 | 터미널에서 `npx playwright install chromium` 처럼 브라우저를 설치한다. 명령 형식은 [Playwright 브라우저 문서](https://playwright.dev/docs/browsers)에서 확인한다. 또는 `--browser chrome` 으로 PC의 Chrome을 쓴다 |
| 페이지가 안 열리고 `ERR_CONNECTION_REFUSED` | 개발 서버가 꺼져 있거나 포트가 다름 | `npm run dev` 출력의 실제 주소를 프롬프트에 적는다 |
| 빌드 결과(preview)에서 `/` 주소가 404 | 정적 출력 형식에 따라 `.html` 주소가 필요한 프로젝트가 있음 | 프로젝트 설정을 확인하고 `/recipes.html` 처럼 실제 접근 가능한 주소를 알려준다 |
| 브라우저 창이 계속 떠서 방해됨 | 기본이 창이 보이는 모드 | `--headless` 를 추가한다 |
| 이전 세션의 로그인·쿠키가 남아 있음 | 지속형 프로필이 기본 | `--isolated` 를 추가하거나 프로필 폴더를 지운다 |
| AI가 버튼을 못 찾음 | 버튼에 접근 가능한 이름이 없음(아이콘만 있는 버튼 등) | `aria-label` 을 붙인다. 접근성이 좋아지는 부수 효과가 있다 |
| 도구가 목록에 안 보임 | 일부 도구는 추가 기능을 켜야 노출됨 | `--caps=devtools` 처럼 필요한 기능을 켠다. 목록은 README를 확인한다 |
| Windows에서 서버가 연결되지 않음 | `npx` 실행 방식 차이일 수 있음 | Claude Code MCP 문서의 Windows 관련 안내를 확인한다. 이 글에서는 실기기에서 검증하지 못했다 |

## ⑦ 비용

- Playwright MCP 서버는 오픈소스이며 설치에 비용이 들지 않습니다([공식 저장소](https://github.com/microsoft/playwright-mcp), 2026-11-29 확인). 사용 요금은 없고, 비용은 Claude 사용량에서 나옵니다.
- 접근성 스냅샷과 도구 결과가 대화에 들어가므로 점검을 오래 하면 토큰이 늘어납니다. 점검 항목을 짧게 정하고, 끝나면 대화를 정리하세요.
- Claude 구독 한도 또는 API 요금은 계정 종류에 따라 다르므로 공식 가격 페이지에서 현재 값을 확인하세요.
- 토큰을 줄이는 방법은 [/dev/claude-gemini-hybrid-token-saving](/dev/claude-gemini-hybrid-token-saving)에 정리되어 있고, 사용량은 [토큰 계산기](/tools/token-counter)와 [AI 비용 계산기](/tools/ai-cost-calculator)로 추정할 수 있습니다.
