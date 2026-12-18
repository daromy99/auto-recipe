---
title: "카드 결제 알림 자동 정리｜안드로이드 폰 알림을 구글 시트로 모아 이번 달 카드 실적 관리하기 (MacroDroid + Gmail)"
description: "안드로이드 폰에 오는 카드 결제 알림을 Gmail로 모아, 구글 시트에서 카드별 이번 달 사용 합계를 자동으로 볼 수 있게 정리합니다. 설치 약 60분·무료, 카드번호는 저장하지 않으며 PC를 켜 둘 필요 없습니다."
tools: [macrodroid, gmail, apps-script]
level: setup
goals: [daily-life, zero-cost]
topics: [money]
series: card
reviewStatus: verified
verifiedAt: 2026-12-05
reviewApproved: true
updatedAt: 2026-12-18
estimatedMinutes: 60
prerequisites:
  - 안드로이드 폰 (카드사 앱 결제 알림 또는 결제 문자가 오는 폰)
  - Google 계정 (Gmail과 구글 시트 사용)
  - MacroDroid 앱 설치 (Google Play)
  - 자바스크립트 코드를 붙여 넣고 실행해 본 경험 (복붙 수준이면 충분)
monthlyCost: "0원(무료 한도 내)"
alwaysOnPc: false
requiredAccounts: ["Google 계정", "MacroDroid(안드로이드)"]
featured: true
track: beginner
---

## ① 한눈에 요약

> 🔰 **처음이라면** — 폰에 오는 카드 결제 알림을 내 Gmail로 모아 두고, 구글 시트에서 카드별 이번 달 합계를 보는 방법입니다. **안드로이드 폰 전용**이에요(iPhone은 MacroDroid를 쓸 수 없습니다). 앱 설치와 권한 허용, 코드 붙여넣기가 필요해서 약 1시간 걸립니다.

**처음 보는 말 풀이**

- **MacroDroid**: “이런 일이 생기면 저렇게 해 줘”를 앱 안에서 짜 두는 안드로이드 자동화 앱입니다.
- **매크로**: MacroDroid에서 만든 규칙 하나입니다. 여기서는 “카드 알림이 오면 메일로 보내기”입니다.
- **알림 접근 권한**: 다른 앱의 알림을 읽도록 허락하는 안드로이드 설정입니다. 이 권한이 없으면 동작하지 않아요.
- **정규식**: 글 속에서 금액처럼 정해진 모양을 찾아 꺼내는 규칙입니다. 알림 문구가 다르면 이 부분만 고치면 됩니다. 어려우면 위 “내 AI에게 시키기” 버튼으로 도움을 받으세요.

> **막히면 이렇게 하세요.** 이 페이지 위쪽의 “내 AI에게 시키기” 버튼에서 내가 쓰는 AI 앱(Claude 앱·ChatGPT·Gemini 등)을 고르고 복사해서 붙여넣으면, AI가 이 가이드를 쉬운 말로 한 단계씩 같이 따라 해 줍니다. 비밀번호·카드번호는 AI에게 보내지 마세요.

카드 앱에서 결제 알림이 오면 그 내용을 내 Gmail로 모으고, 하루 한 번 구글 시트에 정리해 카드별 이번 달 사용 합계를 보는 구성입니다. PC는 켜 둘 필요가 없습니다. 폰에서는 MacroDroid가, 정리는 Google 서버의 Apps Script가 합니다.

- MacroDroid가 카드 앱의 알림(또는 결제 문자)을 감지해 제목에 고정 태그 `[CARD-LOG]` 를 붙인 메일을 내 Gmail로 보냅니다.
- Gmail 필터가 그 메일에 `card-log` 라벨을 붙입니다.
- Apps Script가 매일 한 번 라벨 메일을 읽어 카드 별칭, 금액, 가맹점을 정규식으로 뽑아 시트에 한 행씩 쌓습니다.
- 시트의 합계 탭이 카드별 이번 달 합계를 계산합니다.
- 카드번호와 끝 4자리는 저장하지 않습니다. 메일 본문 전체도 시트에 남기지 않습니다.
- 이 합계는 **참고용 추정치**입니다. 실적 인정 기준(제외 업종, 취소 반영 시점 등)은 카드사 약관마다 달라서, 혜택 여부는 반드시 카드사 공식 앱·약관으로 확인하세요.

> 이 글은 2026-11 기준입니다. MacroDroid 메뉴 이름과 Apps Script 할당량은 바뀔 수 있으니 적용 전에 각 공식 문서를 확인하세요. 알림 문구와 카드 이름(A카드, B카드)은 모두 가상의 예시입니다.

이메일 영수증을 정리하는 방식이 궁금하다면 [지메일 영수증·결제 메일 구글 시트에 자동 정리](/guides/gmail-receipts-apps-script-sheet)를 보세요. 이 글은 메일이 아니라 폰 알림이 출발점입니다.

## ② 준비물

- 안드로이드 폰. 카드사 앱 알림이 오는 기기입니다. 폰이 꺼져 있거나 앱이 종료되면 그동안의 알림은 기록되지 않습니다.
- MacroDroid 앱. 무료 버전은 만들 수 있는 매크로 수에 제한이 있습니다([Google Play 설명](https://play.google.com/store/apps/details?id=com.arlosoft.macrodroid), 2026-11-29 확인). 이 글은 매크로 1개만 씁니다. 정확한 제한 수는 공식 페이지에서 확인하세요.
- 알림 접근 권한. MacroDroid가 다른 앱의 알림을 읽으려면 안드로이드의 알림 접근 허용이 필요합니다. 앱이 안내하는 화면에서 허용하세요.
- Google 계정. 같은 계정의 Gmail과 구글 시트를 씁니다.
- 빈 구글 시트 하나. 주소창의 `/d/` 와 `/edit` 사이 문자열이 시트 ID입니다.

등록할 스크립트 속성입니다. 시트 ID와 카드 별칭은 코드에 박지 않고 스크립트 속성에 넣습니다.

| 이름 | 용도 | 예시 |
| --- | --- | --- |
| `SHEET_ID` | 결과를 쌓을 시트 ID | `YOUR_SHEET_ID` |
| `CARD_NAMES` | 쉼표로 구분한 카드 별칭 | `A카드,B카드` |

### 내 상황 메모

페이지 위 ‘짧은 문장 복사’에 채울 내 상황 예시입니다. 같은 빈칸으로 AI에게 같이 해 달라고 하면 내 환경에 맞춰 알려 줍니다. 이름·계정·주소는 적지 않습니다.

```text
- 폰 기종: [예: 안드로이드 갤럭시]
- 알림이 오는 곳: [예: 카드사 앱 푸시 알림]
- 한 달 결제 건수: [예: 약 40건]
- 확인하고 싶은 것: [예: 이번 달 전월실적을 채웠는지]
```

## ③ 폴더 구조

```text
안드로이드 폰
└─ MacroDroid
   └─ 매크로 "카드알림 메일 전송"
      ├─ 트리거: 알림 수신 (카드 앱 선택 + 본문에 "승인" 포함)
      └─ 동작: 이메일 보내기 (받는 사람 = 내 Gmail, 제목 = [CARD-LOG] ...)

Gmail
├─ 필터: 제목에 CARD-LOG 포함 -> 라벨 card-log
└─ 라벨 card-log          # 필터가 붙임. 스크립트가 읽는 대상

구글 시트 "카드실적"
├─ 시트 "log"             # A: 일시 | B: 카드 | C: 금액 | D: 가맹점 | E: 메시지ID
└─ 시트 "summary"         # A: 카드 | B: 이번 달 합계 (수식)

Apps Script 프로젝트 (script.google.com)
├─ Code.gs                # 아래 ④의 코드 전체
├─ appsscript.json        # 시간대 Asia/Seoul
└─ 프로젝트 설정
   └─ 스크립트 속성        # SHEET_ID, CARD_NAMES
```

## ④ 복붙 설정 파일

### 1) 가상의 알림 문구 예시

실제 카드사 문구는 회사와 앱마다 다릅니다. 아래는 이 글의 코드가 읽을 수 있게 만든 **가상 형식**입니다. 본인 알림이 다르면 ⑤의 7단계처럼 정규식을 고칩니다.

```text
[A카드] 승인 12,300원 일시불
03/15 14:22 예시마트
```

```text
[B카드] 승인취소 5,000원
03/16 09:10 예시카페
```

### 2) MacroDroid 매크로 구성 (메뉴 이름은 앱 버전에 따라 다를 수 있음)

```text
이름: 카드알림 메일 전송

트리거: 알림 수신 (Notification Received)
  - 앱: A카드 앱 (필요하면 B카드 앱도 선택)
  - 알림 텍스트 조건: "승인" 포함

동작: 이메일 보내기 (Send Email)
  - 받는 사람: user@example.com 자리에 내 Gmail 주소
  - 제목: [CARD-LOG] 카드알림
  - 본문: 알림 본문을 넣는 매직 텍스트 (본문 입력칸의 "..." 선택기에서 알림 텍스트 항목을 고름)
```

### 3) Gmail 검색식 (필터 만들기 전에 검색으로 먼저 확인)

```text
subject:"CARD-LOG" newer_than:7d
```

### 4) appsscript.json (프로젝트 설정에서 "appsscript.json 매니페스트 파일 표시"를 켠 뒤 수정)

```json
{
  "timeZone": "Asia/Seoul",
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8"
}
```

### 5) Code.gs

```js
// 카드 결제 알림 메일 -> 구글 시트 정리. 본문 전체와 카드번호는 저장하지 않는다.
const LABEL_NAME = 'card-log';
const SEARCH_QUERY = 'label:' + LABEL_NAME + ' newer_than:7d';
const MAX_THREADS = 100;

function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  const sheetId = props.getProperty('SHEET_ID');
  if (!sheetId) throw new Error('스크립트 속성 SHEET_ID 가 없습니다.');
  const cards = (props.getProperty('CARD_NAMES') || 'A카드,B카드')
    .split(',')
    .map(function (s) { return s.trim(); })
    .filter(function (s) { return s; });
  return { sheetId: sheetId, cards: cards };
}

// 처음 한 번 실행: 시트와 합계 수식을 만든다.
function setupSheets() {
  const cfg = getConfig_();
  const ss = SpreadsheetApp.openById(cfg.sheetId);

  let log = ss.getSheetByName('log');
  if (!log) log = ss.insertSheet('log');
  if (log.getLastRow() === 0) {
    log.appendRow(['일시', '카드', '금액', '가맹점', '메시지ID']);
  }
  log.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm');
  log.getRange('E:E').setNumberFormat('@'); // 메시지ID가 숫자로 바뀌지 않게 텍스트로 고정

  let sum = ss.getSheetByName('summary');
  if (!sum) sum = ss.insertSheet('summary');
  sum.clear();
  sum.getRange(1, 1, 1, 2).setValues([['카드', '이번 달 합계(추정, 원)']]);
  for (let i = 0; i < cfg.cards.length; i++) {
    const row = i + 2;
    sum.getRange(row, 1).setValue(cfg.cards[i]);
    sum.getRange(row, 2).setFormula(
      '=SUMIFS(log!$C:$C, log!$B:$B, $A' + row +
      ', log!$A:$A, ">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1)' +
      ', log!$A:$A, "<"&EDATE(DATE(YEAR(TODAY()),MONTH(TODAY()),1),1))'
    );
  }
  sum.getRange(cfg.cards.length + 3, 1).setValue(
    '참고용 추정치입니다. 실적 인정 기준은 카드사 공식 앱·약관으로 확인하세요.'
  );
}

// 구글 시트가 수식으로 해석하지 않도록 앞에 작은따옴표를 붙인다.
function guardCell_(value) {
  const s = String(value);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

// 카드번호·끝 4자리 같은 숫자 패턴을 지운다. 금액은 이 함수에 넣지 않는다.
function stripCardDigits_(text) {
  return String(text)
    .replace(/\d{4}[-\s]?[\d*]{2,4}[-\s]?[\d*]{2,4}[-\s]?\d{2,4}/g, '')
    .replace(/\d{10,}/g, '')
    .replace(/끝\s*\d{4}/g, '')
    .replace(/\(\s*\d{4}\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// 가상 알림 형식: "[A카드] 승인 12,300원 일시불 / 03/15 14:22 예시마트"
function parseAlert_(body, cards) {
  let card = '';
  for (let i = 0; i < cards.length; i++) {
    if (body.indexOf(cards[i]) !== -1) { card = cards[i]; break; }
  }
  if (!card) return null;

  const m = body.match(/([\d,]+)\s*원/);
  if (!m) return null;
  let amount = parseInt(m[1].replace(/,/g, ''), 10);
  if (isNaN(amount)) return null;
  if (/취소/.test(body)) amount = -amount;

  // 가맹점: 날짜·시각 다음 줄의 끝부분. 형식이 다르면 이 정규식을 고친다.
  let merchant = '';
  const mm = body.match(/\d{2}\/\d{2}\s+\d{2}:\d{2}\s+(.+)/);
  if (mm) merchant = stripCardDigits_(mm[1]).slice(0, 40);

  return { card: card, amount: amount, merchant: merchant || '(미확인)' };
}

function syncCardLog() {
  const cfg = getConfig_();
  const ss = SpreadsheetApp.openById(cfg.sheetId);
  const log = ss.getSheetByName('log');
  if (!log) throw new Error('먼저 setupSheets() 를 실행하세요.');

  // 이미 기록한 메시지ID는 건너뛴다. 같은 제목의 메일은 한 스레드로 묶일 수 있어서
  // 스레드 라벨이 아니라 메시지 ID로 중복을 막는다.
  const lastRow = log.getLastRow();
  const seen = {};
  if (lastRow > 1) {
    log.getRange(2, 5, lastRow - 1, 1).getValues().forEach(function (r) {
      seen[r[0]] = true;
    });
  }

  const threads = GmailApp.search(SEARCH_QUERY, 0, MAX_THREADS);
  let added = 0;
  let skipped = 0;

  threads.forEach(function (thread) {
    thread.getMessages().forEach(function (msg) {
      const id = msg.getId();
      if (seen[id]) return;
      const parsed = parseAlert_(msg.getPlainBody(), cfg.cards);
      if (!parsed) { skipped++; return; }
      log.appendRow([
        msg.getDate(),
        guardCell_(parsed.card),
        parsed.amount,
        guardCell_(parsed.merchant),
        id,
      ]);
      seen[id] = true;
      added++;
    });
  });

  const when = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm');
  Logger.log(when + ' 추가 ' + added + '건, 읽지 못한 메일 ' + skipped + '건');
}

// 처음 한 번 실행: 매일 06시대에 syncCardLog 를 실행하는 트리거를 만든다.
function installTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'syncCardLog') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('syncCardLog').timeBased().everyDays(1).atHour(6).create();
}
```

## ⑤ 단계

1. **구글 시트 만들기.** 새 구글 시트를 만들고 주소창에서 시트 ID를 복사합니다.
2. **Apps Script 프로젝트 만들기.** 시트의 확장 프로그램에서 Apps Script를 열거나 script.google.com에서 새 프로젝트를 만듭니다. ④의 `Code.gs` 를 붙여 넣고, `appsscript.json` 의 `timeZone` 을 `Asia/Seoul` 로 맞춥니다. 스프레드시트 자체의 시간대(시트의 파일 > 설정)도 서울로 맞춰야 `summary` 의 월 경계 계산이 어긋나지 않습니다.
3. **스크립트 속성 등록.** 프로젝트 설정의 스크립트 속성에 `SHEET_ID` 와 `CARD_NAMES` 를 넣습니다. 카드 별칭은 알림 본문에 나오는 이름(예: `A카드`)과 같아야 합니다.
4. **시트 준비.** `setupSheets` 를 한 번 실행합니다. 처음에는 Gmail과 스프레드시트 접근 권한을 승인하라는 화면이 나옵니다. 내용을 확인하고 본인 계정으로 허용하세요.
5. **MacroDroid 매크로 만들기.** MacroDroid에서 알림 수신 트리거를 만들고 카드 앱을 선택합니다. 알림 텍스트에 "승인"이 들어갈 때만 동작하게 조건을 겁니다. 동작은 이메일 보내기를 고르고 받는 사람을 내 Gmail, 제목을 `[CARD-LOG] 카드알림` 으로 합니다. 본문에는 알림 본문을 넣는 매직 텍스트를 선택합니다. 매직 텍스트 이름은 앱 안의 선택기에서 확인하세요. 결제 문자를 쓰는 카드라면 문자 수신 트리거를 쓰고 발신번호나 문구 조건을 걸 수 있습니다.
6. **MacroDroid 안정화.** 알림 접근을 허용하고, 안드로이드 설정에서 MacroDroid를 배터리 최적화 제외로 둡니다. 제조사마다 백그라운드 제한 메뉴가 달라서, 폰 제조사의 안내를 따릅니다. 테스트용으로 본인에게 가상 알림 형식의 메일을 한 통 보내 보면 정규식 확인에 편합니다.
7. **Gmail 검색으로 확인.** Gmail 검색창에서 `subject:"CARD-LOG" newer_than:7d` 로 검색해 의도한 메일만 나오는지 봅니다. 메일에서 보이는 알림 문구가 ④의 가상 형식과 다르면, `parseAlert_` 의 정규식(금액 `([\d,]+)\s*원`, 가맹점 줄)을 본인 문구에 맞게 고칩니다.
8. **Gmail 필터 만들기.** 검색창의 검색 옵션에서 같은 조건을 입력하고 **필터 만들기**를 눌러 "라벨 적용"으로 `card-log` 라벨을 지정한 뒤 저장합니다([공식 안내](https://support.google.com/mail/answer/6579), 2026-11-29 확인). 필터는 새로 도착하는 메일에 적용되므로, 이미 받은 메일은 직접 라벨을 붙이세요.
9. **수동 실행.** `syncCardLog` 를 직접 실행해 `log` 시트에 행이 쌓이고 `summary` 의 합계가 바뀌는지 확인합니다. 실행 로그에는 추가 건수와 읽지 못한 건수가 남습니다.
10. **트리거 설치.** `installTrigger` 를 한 번 실행합니다. 이후 매일 06시대에 자동으로 돕니다. 시간 기반 트리거는 지정한 시각이 정확하지 않고 그 시간대 안에서 실행됩니다.
11. **합계 읽는 법.** `summary` 시트는 이번 달 1일 이후 기록만 합산합니다. 취소 알림은 마이너스 금액으로 들어갑니다. 이 숫자는 알림 기반 추정치이므로 카드사 앱의 이용내역·실적 화면과 대조하세요.
12. **다음 단계.** 카드별 혜택 조건을 정리해 실적 현황과 함께 보고 싶다면 [카드 혜택 규칙 AI에게 맡기기](/guides/card-benefit-ai-rules)로 이어 가세요.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| 알림이 와도 메일이 오지 않음 | MacroDroid의 알림 접근 권한이 꺼졌거나 폰이 앱을 백그라운드에서 종료함 | 알림 접근을 다시 허용하고, MacroDroid를 배터리 최적화에서 제외합니다. 제조사별 백그라운드 제한 설정도 확인하세요. |
| 일부 알림만 메일로 옴 | 트리거의 텍스트 조건("승인")이 실제 알림 문구와 맞지 않음 | 알림 문구를 확인해 조건을 바꾸거나 조건을 넓힙니다. 실패 시 매크로의 로그를 봅니다. |
| 메일 전송 동작이 실패함 | 보내는 방식(기기의 메일 계정 또는 SMTP 설정) 구성이 안 맞거나 인증이 막힘 | MacroDroid의 이메일 동작 설정과 도움말을 확인합니다. SMTP를 쓴다면 계정 비밀번호 대신 앱 비밀번호를 쓰고, 값은 앱 안에서만 입력하세요. |
| `card-log` 라벨이 안 붙음 | 필터 조건이 제목과 안 맞거나, 필터 생성 전에 받은 메일임 | 검색식으로 대상이 잡히는지 확인하고, 기존 메일은 수동으로 라벨을 붙입니다. |
| `읽지 못한 메일`이 계속 늘어남 | 카드 별칭이 본문에 없거나 금액 형식이 다름 | `CARD_NAMES` 와 알림 문구를 맞추고 `parseAlert_` 정규식을 고칩니다. |
| 시트에 같은 결제가 두 번 들어감 | 같은 알림이 두 번 전송됨 (카드 앱과 문자 알림을 둘 다 감지 등) | 감지 대상을 한쪽(앱 또는 문자)만 남깁니다. 메시지 ID가 다르면 중복으로 보지 않습니다. |
| `summary` 합계가 0원 | 일시 열이 날짜가 아니라 문자열로 들어감 | `setupSheets` 를 다시 실행해 서식을 맞추고, A열이 날짜 값인지 확인합니다. |
| `Exception: Service invoked too many times` 등 한도 오류 | 하루 할당량 초과 | 검색 범위(`newer_than`)와 `MAX_THREADS` 를 줄입니다. ⑦의 공식 할당량 표를 확인하세요. |
| 가맹점 칸에 이상한 값이 들어감 | 알림 문구에 가맹점 줄이 다름 | 가맹점 정규식을 본인 문구에 맞게 고칩니다. 못 읽으면 `(미확인)` 으로 저장됩니다. |

## ⑦ 비용

- 월 비용은 0원(무료 한도 내)입니다. Gmail, 구글 시트, Apps Script는 Google 계정으로 쓰고, 이 글의 구성에서는 AI API를 호출하지 않습니다.
- MacroDroid는 무료 버전에 매크로 수 제한이 있습니다. 이 글은 매크로 1개만 쓰지만, 정확한 제한과 유료 기능은 [Google Play 설명](https://play.google.com/store/apps/details?id=com.arlosoft.macrodroid)과 공식 사이트에서 확인하세요(2026-11-29 확인).
- Apps Script 할당량(일반 gmail.com 계정 기준, 2026-11-29 확인, [공식 할당량 표](https://developers.google.com/apps-script/guides/services/quotas)): 트리거 총 실행 시간 하루 90분, 이메일 읽기/쓰기(발송 제외) 하루 20,000건, 스크립트 1회 실행 6분. 하루 한 번 몇 건을 읽는 이 구성은 이 안에 충분히 들어옵니다. 값은 바뀔 수 있으니 공식 표를 확인하세요.
- 개인정보 주의: 결제 알림에는 가맹점과 금액이 담깁니다. 메일은 본인 Gmail 안에만 두고, 시트를 다른 사람과 공유하지 마세요. 카드번호와 끝 4자리는 시트에 저장하지 않습니다. 알림에 번호가 들어 있다면 MacroDroid 본문 구성에서 아예 빼는 쪽이 더 안전합니다.
- 실적 합계는 참고용 추정치입니다. 인정 업종, 취소 반영 시점은 카드사 약관마다 다르므로 혜택 판단은 카드사 공식 앱·약관 기준으로 하세요.

AI 비용이 필요한 확장(예: 알림 문구를 AI로 분류)을 붙일 때는 [AI 비용 계산기](/tools/ai-cost-calculator)로 먼저 어림해 보세요.
