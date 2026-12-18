---
title: "나라장터 입찰공고 텔레그램 알림｜매일 뒤지지 않아도 내 키워드 새 공고만 평일 아침에 받는 법 (공공데이터 API·GitHub Actions)"
description: "매일 나라장터 입찰공고를 직접 뒤지다 내 분야 공고를 놓치는 사업자·담당자를 위해, 공고명에 내 키워드가 든 새 공고만 기관·마감일·링크와 함께 평일 아침 텔레그램으로 보내 줍니다. 준비 90분·무료, PC를 켜 둘 필요 없습니다."
tools: [public-data, github-actions, telegram, python]
level: pipeline
goals: [alerts, collect-summarize, zero-cost]
topics: [news]
reviewStatus: verified
verifiedAt: 2026-12-18
updatedAt: 2026-12-18
estimatedMinutes: 90
prerequisites:
  - 공공데이터포털 회원가입과 조달청 나라장터 입찰공고정보서비스 활용 신청
  - 텔레그램 계정과 스마트폰 앱
  - GitHub 계정과 저장소 하나 (private 권장)
  - Python 기본 문법 (함수, 딕셔너리, 파일 읽기·쓰기)
monthlyCost: "0원(무료 한도 내)"
alwaysOnPc: false
requiredAccounts: ["공공데이터포털", "GitHub", "텔레그램"]
featured: false
template: nine
problem: "나라장터에 매일 올라오는 입찰공고를 직접 뒤지다 보면 내 분야 공고를 늦게 보거나 놓칩니다."
outcome: "평일 아침마다 공고명에 내 키워드가 든 새 공고만 기관·마감일·상세 링크와 함께 텔레그램으로 받고, 같은 공고는 다시 오지 않습니다."
privacyTip: "인증키·봇 토큰·chat_id는 저장소 Secrets에만 넣고 코드·로그·캡처에 남기지 마세요. 보는 키워드와 보낸 공고 기록이 드러나지 않게 저장소는 private을 권장합니다."
limits:
  - "용역 공고 오퍼레이션 하나만 조회합니다. 물품·공사·외자 공고는 오퍼레이션을 바꾸거나 더해야 합니다."
  - "공고명에 키워드가 글자 그대로 들어 있어야 잡힙니다. 띄어쓰기·동의어 차이는 키워드를 여러 개 적어 보완합니다."
  - "오퍼레이션·응답 필드 이름은 활용신청 후 받는 참고문서 기준이며, 포털이 명세를 바꾸면 CONFIG 블록을 고쳐야 합니다."
  - "GitHub 예약 실행은 몇 분에서 수십 분 늦어질 수 있어, 마감이 임박한 공고 확인용으로는 부족합니다."
  - "참여 여부는 나라장터 원문 공고로 최종 확인하세요. 알림은 공고를 찾는 보조 수단입니다."
relatedSlugs:
  - public-data-api-dedupe-typescript
  - rss-gemini-telegram-digest
  - github-actions-gemini-daily-update
---

## ① 해결할 문제

나라장터에는 매일 많은 입찰공고가 올라옵니다. 내 분야 공고를 찾으려고 날마다 검색하면 시간이 들고, 바쁜 날에는 공고를 늦게 보거나 마감 전에 놓칩니다.

이 레시피는 평일 아침마다 새 입찰공고를 조회하고, 공고명에 내가 정한 키워드가 들어 있는 건만 텔레그램으로 보내 줍니다. PC를 켜 둘 필요가 없습니다.

- 조회 대상은 공공데이터포털의 `조달청_나라장터 입찰공고정보서비스`입니다. 요청 기본 주소는 `https://apis.data.go.kr/1230000/ad/BidPublicInfoService02` 입니다(데이터셋 페이지, 2026-12-18 확인).
- 이 서비스는 용역·물품·공사·외자별로 조회 오퍼레이션이 나뉩니다. 예를 들어 `홈페이지`, `유지보수` 같은 용역 공고는 용역 목록 조회 오퍼레이션(`getBidPblancListInfoServc02`)으로 조회합니다.
- 2026-11-10 데이터셋 페이지 공지로 모든 오퍼레이션의 조회 기간이 최대 1개월에서 7일로 줄었습니다. 이 레시피는 최근 3일만 조회합니다.

> 2026-12 기준 설명입니다. 조회 기간 제한, 호출 한도, 오퍼레이션 이름은 바뀔 수 있으니 [데이터셋 페이지](https://www.data.go.kr/data/15129394/openapi.do)와 활용가이드(참고문서)를 확인하세요.

## ② 예상 결과

- 평일 아침 08:37쯤(한국 시간) 새 키워드 공고마다 텔레그램 메시지가 한 통씩 옵니다. 메시지에는 공고명, 공고기관, 입찰마감일시, 공고번호·차수, 상세 링크가 들어 있습니다.
- 이미 보낸 공고는 `data/sent.json` 에 기록되고, 워크플로가 이 파일을 저장소에 커밋합니다. 같은 공고가 두 번 오지 않습니다.
- 새 키워드 공고가 많은 날에는 20건까지만 보내고 "그 밖에 새 공고 N건이 더 있습니다" 안내를 덧붙입니다. 남은 공고는 다음 실행에서 다시 후보가 됩니다.
- 파이썬 스크립트는 `requests` 하나만 쓰고, 공고명 필터링은 스크립트에서 직접 합니다.

## ③ 준비물

- 공공데이터포털 계정과 `조달청_나라장터 입찰공고정보서비스`의 활용 신청. 승인 직후에는 키가 바로 동작하지 않을 수 있습니다. 인증키는 Decoding 키를 쓰고, 결과 코드(HTTP 200인데 본문이 오류)를 확인하는 방법은 [공공데이터 API 수집·중복 제거](/dev/public-data-api-dedupe-typescript) 레시피에 정리해 두었습니다.
- 텔레그램 봇 토큰과 내 chat_id. 만드는 방법은 ⑤의 실행 단계에 있습니다.
- GitHub 저장소 하나. 공고 번호 기록이 저장소에 남으므로 private을 권장합니다.
- Claude Code(선택). ⑤의 프롬프트로 파일을 만들게 할 수 있습니다. 쓰지 않아도 ⑤의 설정 파일을 그대로 복사하면 됩니다.

### 저장소에 등록할 값

| 이름 | 종류 | 용도 |
| --- | --- | --- |
| `DATA_API_KEY` | Secret | 공공데이터포털 인증키 (Decoding 키) |
| `TELEGRAM_BOT_TOKEN` | Secret | BotFather가 준 봇 토큰 |
| `TELEGRAM_CHAT_ID` | Secret | 알림을 받을 chat_id |
| `BID_KEYWORDS` | Variable | 쉼표로 구분한 키워드 (예: `홈페이지,유지보수`) |

### 폴더 구조

```text
.
├─ .github/
│  └─ workflows/
│     └─ bid-alert.yml      # 평일 아침 실행 -> 조회 -> 전송 -> sent.json 커밋
├─ data/
│  └─ sent.json             # 이미 보낸 공고 (키: 공고번호-차수, 값: 보낸 날짜)
├─ scripts/
│  └─ bid_alert.py          # 조회 + 필터 + 텔레그램 전송
└─ requirements.txt         # requests
```

## ④ 개인정보 보호 팁

- 이 글의 예시는 모두 자리표시자(`YOUR_DATA_API_KEY`, `YOUR_BOT_TOKEN`, `YOUR_CHAT_ID`, `OWNER/REPO`)입니다. 실제 인증키·봇 토큰·chat_id는 저장소 Settings의 **Secrets** 탭에만 넣고, 코드·커밋·이슈에 적지 않습니다.
- 봇 토큰은 요청 주소 안에 들어갑니다. 스크립트는 예외가 나도 주소나 예외 메시지 전체를 출력하지 않고 예외 종류만 남깁니다. 이 부분을 고칠 때도 주소를 로그에 찍지 마세요.
- `getUpdates` 주소(`https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates`)에도 토큰이 들어 있습니다. 화면 공유나 캡처에 주의하고, 유출되면 `@BotFather` 에서 `/token` 으로 새로 만듭니다.
- 저장소를 public으로 두면 `BID_KEYWORDS` 기본값과 `sent.json` 의 공고 번호로 어떤 공고를 보는지 드러납니다. private을 권장합니다.
- Claude Code에 프롬프트를 보낼 때도 키·토큰은 붙여넣지 말고 자리표시자로 둡니다.

## ⑤ 복붙 실행 프롬프트

Claude Code를 쓰면 빈 저장소에서 아래 프롬프트를 보내 파일을 만들게 할 수 있습니다. 결과는 아래 "복붙 설정 파일"과 같은지 대조합니다. Claude Code 없이 따라 하려면 이 프롬프트는 건너뛰고 설정 파일을 그대로 복사하세요.

```text
이 저장소에 나라장터 입찰공고 키워드 알리미를 만들어 줘. 키·토큰은 묻지 말고 자리표시자로 둬.

만들 파일:
1. requirements.txt: requests 한 줄
2. scripts/bid_alert.py:
   - 공공데이터포털 "조달청_나라장터 입찰공고정보서비스" 용역 목록 조회
     (기본 주소 https://apis.data.go.kr/1230000/ad/BidPublicInfoService02, 오퍼레이션 getBidPblancListInfoServc02)
   - 요청변수: serviceKey, pageNo, numOfRows, inqryDiv=1, inqryBgnDt·inqryEndDt(yyyyMMddHHmm, 최근 3일), type=json
   - 결과 코드가 00이 아니면 종료. 예외 메시지·URL은 출력하지 말고 예외 종류만 출력
   - 공고명(bidNtceNm)에 BID_KEYWORDS 중 하나가 든 공고만 텔레그램 sendMessage로 한 통씩 전송 (최대 20건)
   - 보낸 공고는 data/sent.json 에 "공고번호-차수": "보낸 날짜"로 기록하고 60일 지난 기록은 지움
   - 환경변수: DATA_API_KEY, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, BID_KEYWORDS
3. .github/workflows/bid-alert.yml: 한국 시간 평일 08:37 실행(cron은 UTC), workflow_dispatch,
   concurrency 하나, contents: write, 실행 후 data/sent.json 이 바뀌었으면 커밋·푸시

다 만들면 가짜 응답으로 조회 -> 필터 -> 전송 -> 중복 방지 흐름을 시험하는 방법을 알려 줘.
실제 API와 텔레그램은 호출하지 마.
```

### 복붙 설정 파일

#### 1) requirements.txt

```text
requests
```

#### 2) scripts/bid_alert.py

`CONFIG` 블록의 기본 주소·요청변수는 데이터셋 페이지(2026-12-18 확인), 오퍼레이션·응답 필드 이름은 활용신청 후 받는 참고문서 기준입니다. 포털이 명세를 바꾸면 이 블록만 고칩니다.

```python
"""나라장터 입찰공고 키워드 알리미: 조회 -> 키워드 필터 -> 텔레그램 전송 -> 보낸 목록 저장."""
import json
import os
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

# ---------------------------------------------------------------------------
# CONFIG: 기본 주소·요청변수는 데이터셋 페이지(2026-12-18 확인), 오퍼레이션·응답 필드는
# 활용신청 후 받는 참고문서(활용가이드) 기준 값이다. 포털이 명세를 바꾸면 이 블록만 고친다.
# ---------------------------------------------------------------------------
BASE_URL = "https://apis.data.go.kr/1230000/ad/BidPublicInfoService02"

# "입찰공고목록 정보에 대한 용역조회" 오퍼레이션. 물품·공사는 다른 오퍼레이션을 쓴다.
OPERATION = "getBidPblancListInfoServc02"

# 응답 항목 이름 (참고문서의 응답 필드)
FIELD_NO = "bidNtceNo"         # 입찰공고번호
FIELD_ORD = "bidNtceOrd"       # 입찰공고차수
FIELD_NAME = "bidNtceNm"       # 입찰공고명
FIELD_ORG = "ntceInsttNm"      # 공고기관명
FIELD_CLOSE = "bidClseDt"      # 입찰마감일시
FIELD_URL = "bidNtceDtlUrl"    # 입찰공고 상세 URL

INQRY_DIV = "1"        # 조회구분: 1 = 공고게시일시 기준 (데이터셋 페이지 요청변수 설명)
LOOKBACK_DAYS = 3      # 최근 며칠을 조회할지. 조회 기간 상한은 데이터셋 페이지 확인 (7일)
NUM_OF_ROWS = 100      # 페이지당 건수. 허용 최대값은 활용가이드 확인
MAX_PAGES = 10         # 무한 반복 방지
MAX_SEND = 20          # 한 번에 보낼 최대 알림 수
KEEP_DAYS = 60         # sent.json 에서 이 일수보다 오래된 기록은 지운다
# ---------------------------------------------------------------------------

KST = timezone(timedelta(hours=9))
SENT_FILE = Path("data/sent.json")
TELEGRAM_LIMIT = 4096  # sendMessage text 길이 상한 (공식 API 문서)


def die(msg: str) -> None:
    print(msg, file=sys.stderr)
    sys.exit(1)


def load_sent() -> dict:
    if SENT_FILE.exists():
        return json.loads(SENT_FILE.read_text(encoding="utf-8"))
    return {}


def save_sent(sent: dict) -> None:
    cutoff = (datetime.now(KST) - timedelta(days=KEEP_DAYS)).strftime("%Y-%m-%d")
    kept = {k: v for k, v in sent.items() if v >= cutoff}
    SENT_FILE.parent.mkdir(parents=True, exist_ok=True)
    # 키 정렬 + 끝 개행: 내용이 같으면 항상 같은 바이트가 되어 git diff 가 작다.
    SENT_FILE.write_text(
        json.dumps(kept, ensure_ascii=False, indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )


def extract_items(body: dict) -> list:
    """items 가 목록이거나 {"item": [...]} 형태일 수 있어 둘 다 처리한다."""
    items = body.get("items") or []
    if isinstance(items, dict):
        items = items.get("item") or []
    if isinstance(items, dict):  # 1건만 올 때 객체로 오는 경우
        items = [items]
    return items


def fetch_bids(api_key: str) -> list:
    now = datetime.now(KST)
    begin = (now - timedelta(days=LOOKBACK_DAYS)).strftime("%Y%m%d%H%M")  # yyyyMMddHHmm
    end = now.strftime("%Y%m%d%H%M")
    url = f"{BASE_URL}/{OPERATION}"
    results: list = []

    for page in range(1, MAX_PAGES + 1):
        params = {
            "serviceKey": api_key,  # requests 가 한 번만 인코딩한다 -> Decoding 키를 넣는다
            "pageNo": page,
            "numOfRows": NUM_OF_ROWS,
            "inqryDiv": INQRY_DIV,
            "inqryBgnDt": begin,
            "inqryEndDt": end,
            "type": "json",
        }
        try:
            res = requests.get(url, params=params, timeout=30)
            res.raise_for_status()
            data = res.json()
        except (requests.RequestException, ValueError) as e:
            # 예외 메시지에 serviceKey 가 든 URL 이 섞일 수 있어 종류만 기록한다.
            die(f"공고 조회 실패: {type(e).__name__}")

        resp = data.get("response", {})
        code = resp.get("header", {}).get("resultCode")
        if code and code != "00":  # 결과 코드: HTTP 200 이어도 오류일 수 있다
            die(f"API 결과 코드 {code}: {resp.get('header', {}).get('resultMsg', '')}")

        body = resp.get("body", {})
        results.extend(extract_items(body))
        total = int(body.get("totalCount") or 0)
        if page * NUM_OF_ROWS >= total:
            break
        time.sleep(0.5)
    else:
        # MAX_PAGES 를 다 돌고도 남은 공고가 있으면 놓친 것이므로 로그에 남긴다.
        print(f"주의: {MAX_PAGES}쪽까지만 조회했습니다(전체 {total}건). LOOKBACK_DAYS 를 줄이거나 MAX_PAGES 를 늘리세요.", file=sys.stderr)
    return results


def make_id(item: dict) -> str:
    no = str(item.get(FIELD_NO, "")).strip()
    order = str(item.get(FIELD_ORD, "")).strip() if FIELD_ORD else ""
    return f"{no}-{order}" if order else no


def format_message(item: dict) -> str:
    lines = [
        f"[새 공고] {item.get(FIELD_NAME, '')}",
        f"기관: {item.get(FIELD_ORG, '')}",
        f"마감: {item.get(FIELD_CLOSE, '')}",
        f"번호: {make_id(item)}",
    ]
    if FIELD_URL and item.get(FIELD_URL):
        lines.append(str(item[FIELD_URL]))
    return "\n".join(lines)[:TELEGRAM_LIMIT]


def send_telegram(token: str, chat_id: str, text: str) -> bool:
    # 토큰이 URL 에 들어가므로 URL 이나 예외 메시지를 절대 출력하지 않는다.
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    try:
        res = requests.post(url, json={"chat_id": chat_id, "text": text}, timeout=30)
    except requests.RequestException as e:
        print(f"텔레그램 전송 실패: {type(e).__name__}", file=sys.stderr)
        return False
    if res.status_code != 200:
        print(f"텔레그램 응답 코드 {res.status_code}", file=sys.stderr)
        return False
    return True


def main() -> None:
    api_key = os.environ.get("DATA_API_KEY", "")
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "")
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "")
    keywords = [k.strip() for k in os.environ.get("BID_KEYWORDS", "").split(",") if k.strip()]
    if not (api_key and token and chat_id and keywords):
        die("DATA_API_KEY, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, BID_KEYWORDS 를 설정하세요.")

    sent = load_sent()
    today = datetime.now(KST).strftime("%Y-%m-%d")

    bids = fetch_bids(api_key)
    hits = []
    for item in bids:
        name = str(item.get(FIELD_NAME, ""))
        bid_id = make_id(item)
        if bid_id and bid_id not in sent and any(k in name for k in keywords):
            hits.append((bid_id, item))
    print(f"조회 {len(bids)}건, 새 키워드 공고 {len(hits)}건")

    sent_count = 0
    failed = False
    try:
        for bid_id, item in hits[:MAX_SEND]:
            if not send_telegram(token, chat_id, format_message(item)):
                failed = True
                break  # 실패한 건은 sent 에 넣지 않아 다음 실행에서 다시 시도한다
            sent[bid_id] = today
            sent_count += 1
            time.sleep(1)  # 연속 전송 간격
        if not failed and len(hits) > MAX_SEND:
            send_telegram(token, chat_id, f"그 밖에 새 공고 {len(hits) - MAX_SEND}건이 더 있습니다.")
    finally:
        save_sent(sent)  # 중간에 실패해도 이미 보낸 건은 기록한다
    print(f"전송 {sent_count}건")


if __name__ == "__main__":
    main()
```

초과분 안내 메시지(`그 밖에 …`)는 `sent` 에 기록하지 않았으므로, 초과한 공고는 다음 실행에서 다시 후보가 됩니다.

#### 3) .github/workflows/bid-alert.yml

```yaml
name: bid-alert

on:
  schedule:
    # UTC 일~목 23:37 = 한국 시간 월~금 08:37. 정각을 피해 지연을 줄인다.
    - cron: '37 23 * * 0-4'
  workflow_dispatch:

# 겹쳐 돌면 sent.json 커밋이 충돌하므로 하나만 실행한다.
concurrency:
  group: bid-alert
  cancel-in-progress: false

permissions:
  contents: write # sent.json 커밋용

jobs:
  alert:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7 # 사용 시점의 최신 메이저 버전을 확인하세요
      - uses: actions/setup-python@v7
        with:
          python-version: '3.13'
          cache: 'pip'
      - run: pip install -r requirements.txt

      - name: 조회와 전송
        env:
          DATA_API_KEY: ${{ secrets.DATA_API_KEY }}
          TELEGRAM_BOT_TOKEN: ${{ secrets.TELEGRAM_BOT_TOKEN }}
          TELEGRAM_CHAT_ID: ${{ secrets.TELEGRAM_CHAT_ID }}
          BID_KEYWORDS: ${{ vars.BID_KEYWORDS || '홈페이지,유지보수' }}
        run: python scripts/bid_alert.py

      - name: sent.json 커밋
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "bot@example.com"
          git add data/sent.json
          if git diff --cached --quiet; then
            echo "변경 없음"
          else
            git commit -m "chore: update sent bids"
            git pull --rebase
            git push
          fi
```

`data/sent.json` 은 처음에 `{}` 한 줄짜리 파일로 만들어 커밋해 둡니다.

```json
{}
```

#### 저장 방식을 커밋으로 정한 이유

중복 방지 기록은 actions/cache 대신 파일 커밋으로 했습니다.

- 기록이 저장소 파일로 남아 무엇을 보냈는지 `git log` 로 눈에 보이고, 잘못 들어간 항목을 직접 고칠 수 있습니다.
- 캐시는 보관·삭제 정책이 따로 있어 기록이 사라질 수 있습니다. 사라지면 같은 공고가 다시 옵니다. 정책은 공식 문서에서 확인하세요.
- 대신 알림이 있는 날마다 커밋이 쌓입니다. 노이즈가 싫다면 별도 `data` 브랜치에 커밋하는 방법도 있습니다.

### 실행 단계

1. 공공데이터포털에서 `조달청_나라장터 입찰공고정보서비스`를 검색해 활용 신청을 합니다. 승인 뒤 마이페이지에서 Decoding 키를 확인합니다.
2. 데이터셋 상세 페이지의 요청변수 표에서 `serviceKey`, `pageNo`, `numOfRows`, `inqryDiv`, `inqryBgnDt`, `inqryEndDt`, `type` 이 있는지 봅니다. 활용신청 후 받는 참고문서에서 `CONFIG` 의 오퍼레이션·응답 필드 이름이 같은지 한 번 대조합니다. 물품·공사 공고를 보려면 해당 오퍼레이션으로 바꿉니다.
3. 텔레그램에서 `@BotFather` 에게 `/newbot` 을 보내 봇 이름과 사용자 이름을 정하면 토큰을 받습니다. 사용자 이름은 `bot` 으로 끝나야 합니다.
4. 만든 봇에게 먼저 아무 메시지나 보냅니다. 그다음 로컬에서 `getUpdates` 를 호출해 응답 안의 chat 항목에서 `id` 를 확인합니다. 업데이트는 24시간을 넘겨 보관되지 않으므로 메시지를 보낸 직후에 확인합니다.
5. 저장소 Settings의 Secrets and variables에서 ③ 표의 값을 등록합니다. 세 가지 비밀값은 반드시 Secrets 탭에 넣습니다.
6. 위 파일들을 만들어 푸시합니다. 먼저 로컬에서 환경변수를 지정하고 `python scripts/bid_alert.py` 를 실행해 봅니다. 알림이 하나라도 오면 조회·필터·전송이 모두 연결된 것입니다.
7. Actions 탭에서 `bid-alert` 를 `workflow_dispatch` 로 수동 실행합니다. 로그에 `조회 N건, 새 키워드 공고 M건` 이 찍히고 `sent.json` 이 커밋되는지 봅니다.
8. 한 번 더 수동 실행해 같은 공고가 다시 오지 않는지 확인합니다.
9. 다음 평일 아침 실행을 기다립니다. 예약 실행은 부하가 높으면 늦어질 수 있습니다.

## ⑥ 실제 결과 예시

아래는 가짜 응답으로 스크립트를 돌려 얻은 출력입니다(2026-12-18, 키워드 `홈페이지,유지보수`). **기관명·공고번호·주소는 임의 값입니다.**

텔레그램 메시지 한 통:

```text
[새 공고] ○○구청 홈페이지 개편 용역
기관: ○○구청
마감: 2026-12-24 10:00
번호: R00000001-000
https://example.com/bid/R00000001
```

Actions 로그:

```text
조회 3건, 새 키워드 공고 2건
전송 2건
```

같은 날 다시 실행하면 `조회 3건, 새 키워드 공고 0건` 으로 바뀌고 메시지가 오지 않습니다. 이때 `data/sent.json` 은 다음과 같습니다.

```json
{
  "R00000001-000": "2026-12-18",
  "R00000003-000": "2026-12-18"
}
```

가짜 응답으로는 결과 코드 오류(종료), 1건만 객체로 오는 응답, 두 쪽에 걸친 응답, 텔레그램 전송 실패(실패한 건은 기록하지 않음)도 시험했습니다. 실제 API·텔레그램 호출은 개인 키가 있어야 하므로 ⑤의 실행 단계 6\~8번에서 직접 확인합니다.

## ⑦ 결과가 마음에 안 들 때 다시 시키는 프롬프트

Claude Code에 그대로 보내거나, 직접 고칠 때 체크리스트로 씁니다.

```text
scripts/bid_alert.py 에서 물품 공고도 받고 싶어. 참고문서의 물품 목록 조회 오퍼레이션 이름을 내가 알려 줄 테니,
OPERATION 을 목록으로 바꿔 용역·물품을 차례로 조회하고 결과를 합쳐 줘. 공고번호-차수 중복은 한 번만 보내게 해 줘.
```

```text
키워드 알림에 원하지 않는 공고가 섞여. BID_EXCLUDE 환경변수(쉼표 구분)를 추가해서
공고명에 제외어가 들어 있으면 보내지 않게 해 줘. 기존 BID_KEYWORDS 동작은 그대로 둬.
```

```text
알림이 하루에 너무 많이 와. 공고마다 한 통씩 보내는 대신, 새 공고를 한 메시지에 목록으로 묶어서 보내 줘.
텔레그램 메시지 길이 상한(4096자)을 넘으면 여러 통으로 나누고, sent.json 기록 방식은 그대로 둬.
```

```text
Actions 로그에 "API 결과 코드" 오류가 나. 로그 한 줄을 붙여 줄게. 인증키는 붙이지 않을 거야.
원인 후보를 결과 코드 기준으로 정리하고, 내가 포털에서 확인할 순서를 알려 줘.
```

## ⑧ 한계·주의사항

- 용역 공고 오퍼레이션 하나만 조회합니다. 물품·공사·외자 공고는 ⑦의 첫 번째 프롬프트처럼 오퍼레이션을 바꾸거나 더해야 합니다.
- 공고명에 키워드가 글자 그대로 들어 있어야 잡힙니다. `홈페이지` 로는 `웹사이트` 공고를 잡지 못하므로 키워드를 여러 개 적습니다.
- 오퍼레이션·응답 필드 이름은 참고문서 기준입니다. 포털이 명세를 바꾸면 `CONFIG` 블록을 고쳐야 합니다.
- 최근 3일을 100건씩 최대 10쪽(1,000건)까지 조회합니다. 넘으면 로그에 `주의: …` 가 남으니 `LOOKBACK_DAYS` 를 줄이거나 `MAX_PAGES` 를 늘립니다.
- GitHub 예약 실행은 늦어질 수 있어 마감 임박 공고 확인용으로는 부족합니다. 참여 여부는 나라장터 원문 공고로 최종 확인하세요.

### 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| HTTP 404 또는 결과가 비어 있음 | 오퍼레이션 이름이 바뀌었거나 다른 업무구분(물품·공사) 오퍼레이션을 씀 | 참고문서의 오퍼레이션 이름과 `CONFIG` 를 대조한다 |
| `API 결과 코드 …` 로 종료 | 활용 신청 미승인, 키 오류, 호출 한도 초과 등 | 결과 코드 의미는 [공공데이터 API 수집·중복 제거](/dev/public-data-api-dedupe-typescript)와 포털의 오류 안내를 본다. Encoding 키를 넣지 않았는지도 확인한다 |
| 조회가 0건 또는 파라미터 오류 | 날짜 형식이 `yyyyMMddHHmm`(페이지 예시 `202607010000`)이 아니거나 조회 기간이 상한(7일)을 넘음 | `LOOKBACK_DAYS` 를 줄이고 형식을 데이터셋 페이지와 대조한다 |
| 키워드 공고가 분명 있는데 알림이 없음 | 키워드 철자 차이, 필드 이름 오기입, 조회 구간 밖 | 공고명 필드가 맞는지 로그로 확인하고 키워드를 줄여 시험한다 |
| 로그에 `주의: 10쪽까지만 조회했습니다` | 조회 구간의 공고가 1,000건을 넘음 | `LOOKBACK_DAYS` 를 줄이거나 `MAX_PAGES` 를 늘린다 |
| 텔레그램 응답 코드 400 | `chat_id` 오류, 또는 봇에게 먼저 말을 걸지 않음 | 봇에게 메시지를 보낸 뒤 `getUpdates` 로 id를 다시 확인한다 |
| 텔레그램 응답 코드 401 | 토큰이 틀리거나 폐기됨 | Secrets 값을 확인하고, 유출 의심이면 `/token` 으로 재발급한다 |
| 같은 공고가 매일 다시 옴 | `sent.json` 이 커밋되지 않음 (권한·`git push` 실패) | `permissions: contents: write` 와 브랜치 보호 규칙을 확인한다 |
| 평일 아침에 실행되지 않음 | cron 은 UTC 기준, 기본 브랜치에서만 실행, public 저장소는 60일 무활동 시 자동 중지 | 한국 시간에서 9시간을 뺀 값인지 확인하고 Actions 탭에서 다시 활성화한다. 알림 커밋이 없는 기간이 길면 [일일 업데이트 레시피](/dev/github-actions-gemini-daily-update)의 heartbeat 방식을 참고한다 |
| 로그에 토큰이나 키가 보임 | 예외·URL 전체를 출력함 | 예외 종류만 출력하게 두고, 노출됐다면 토큰과 키를 즉시 재발급한다 |

### 비용

- 공공데이터포털 인증키 발급과 활용 신청에는 이용료가 없습니다. 데이터셋 페이지에는 이용료 무료, 개발계정 트래픽 1,000건(운영계정은 활용사례 등록 시 증가 신청 가능)으로 안내되어 있습니다(2026-12-18 확인, [데이터셋 페이지](https://www.data.go.kr/data/15129394/openapi.do)). 이 레시피는 실행당 한두 번(페이지 수만큼) 호출하므로 한도 안에서 충분합니다.
- 텔레그램: 봇 생성은 BotFather 대화로 끝납니다. 메시지 전송 횟수 제한은 [Bot API 문서](https://core.telegram.org/bots/api)에서 확인하세요. 이 레시피는 한 번에 최대 20건 안팎만 보냅니다.
- GitHub Actions: 하루 한 번 몇 분 실행하는 정도입니다. 저장소 종류별 포함 사용량은 [GitHub Actions 과금 문서](https://docs.github.com/en/billing/concepts/product-billing/github-actions)를 확인하세요.
- 월 비용은 위 사용량 기준 0원(무료 한도 내)으로 잡았습니다. 한도·요금 정책은 바뀔 수 있습니다.

AI 요약을 붙이고 싶다면 비용을 [AI 비용 계산기](/tools/ai-cost-calculator)로 먼저 추정해 보세요.

## ⑨ 관련 레시피

- [공공데이터 API dedupe(중복 제거) 뜻과 구현 (TypeScript)](/dev/public-data-api-dedupe-typescript): 결과 코드 확인과 중복 제거 원리
- [관심 사이트 RSS 매일 아침 요약해 텔레그램 받기 (Python + Gemini)](/dev/rss-gemini-telegram-digest): 같은 텔레그램 전송 구조에 AI 요약을 붙인 예
- [PC 안 켜고 매일 사이트 자동 업데이트 (GitHub Actions + Gemini)](/dev/github-actions-gemini-daily-update): 예약 실행이 멈추지 않게 하는 heartbeat 방식
