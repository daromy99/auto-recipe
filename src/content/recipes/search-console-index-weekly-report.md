---
title: "구글 서치콘솔 API 데이터 조회를 매주 자동으로 (Python + Search Console API)"
description: "구글 서치콘솔 API로 색인 상태와 검색어·페이지 실적 데이터를 조회하는 방법. 서비스 계정 준비부터 쿼리 코드, 호출 한도와 흔한 오류까지 매주 자동 리포트 구성으로 정리했습니다."
tools: [search-console, python, github-actions]
level: pipeline
goals: [website, alerts]
topics: [ai]
reviewStatus: verified
verifiedAt: 2026-11-29
updatedAt: 2026-12-12
estimatedMinutes: 90
prerequisites:
  - Search Console에 등록·소유 확인이 끝난 사이트와 sitemap.xml
  - Google Cloud 프로젝트 (Search Console API 사용 설정, 서비스 계정 생성)
  - GitHub 저장소 (Actions와 Issues 사용 가능)
  - Python 기본 문법 (3.10 이상 권장)
monthlyCost: "0원(무료 한도 내)"
alwaysOnPc: false
requiredAccounts: ["Google Search Console", "Google Cloud", "GitHub"]
featured: false
---

## ① 한눈에 요약

매주 월요일 아침, 사이트의 색인 상태 점검 결과가 GitHub 이슈로 도착하게 만드는 구성입니다.

**구글 서치콘솔 API 데이터 조회 — 무엇을 어디서 받나**

| 알고 싶은 것 | 조회 방법 | 이 글에서 쓰는 곳 |
| --- | --- | --- |
| URL 하나가 색인됐는지, 어떤 상태인지 | URL Inspection API (`urlInspection.index.inspect`) | ⑤ 사이트맵 URL 표본 점검 |
| 검색어·페이지별 클릭·노출 | Search Analytics API (`searchanalytics.query`) | ⑤ 지난주 상위 페이지 표 |
| 색인된 페이지 총수·제외 사유별 합계 | 공식 API 확인 안 됨 — 화면 보고서("페이지 색인 생성")로 확인 | ✗ (이 글의 한계로 명시) |
| 데이터를 파일로 받기 | 화면의 내보내기(CSV·Excel) 또는 API 응답(JSON) | 참고 |

- 사이트맵에서 URL 목록을 읽고, 한 번에 정한 개수(기본 50개)만 URL Inspection API로 점검합니다.
- Search Analytics API로 지난 7일 클릭·노출 상위 페이지를 받습니다.
- 두 결과를 마크다운 리포트로 만들어 GitHub 이슈와 Job Summary에 남깁니다.
- 서비스 계정 JSON은 GitHub Secret에만 두고, 파일로 저장하지 않고 읽기 전용 권한으로만 씁니다.
- 실행 시각은 `17 0 * * 1` 입니다. UTC 월요일 00:17은 한국 시간 월요일 09:17입니다.

한계도 분명합니다. Search Console의 "페이지 색인 생성" 보고서 전체 합계(색인된 페이지 수, 제외 사유별 개수)를 가져오는 API는 공식 문서에서 확인하지 못했습니다. URL Inspection API는 URL 하나씩 점검하고 사이트당 하루 호출 한도가 있으므로, 이 레시피는 "전체 집계"가 아니라 "표본 점검"입니다. 이 한계가 아쉬우면 Search Console 화면의 보고서를 함께 보세요.

> 이 글의 API 필드, 한도, 정책은 2026-11 기준입니다. 적용 전에 [Search Console API 문서](https://developers.google.com/webmaster-tools)와 [사용량 한도 페이지](https://developers.google.com/webmaster-tools/limits)를 확인하세요.

## ② 준비물

- Search Console 속성. URL 접두어 속성이면 `https://example.com/` 처럼 끝에 슬래시를 붙이고, 도메인 속성이면 `sc-domain:example.com` 형식으로 씁니다([inspect 문서](https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect), 2026-11-29 확인).
- Google Cloud 프로젝트와 서비스 계정, 그 키(JSON). 프로젝트에서 Search Console API를 사용 설정해야 합니다. 공식 인증 안내는 OAuth 2.0 자격 증명을 웹 앱·서비스 계정·설치형 앱용으로 만들 수 있다고 설명합니다([인증 안내](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing), 2026-11-29 확인).
- 서비스 계정 이메일을 Search Console 속성의 사용자로 추가합니다. 속성 소유자만 사용자를 추가할 수 있습니다([도움말](https://support.google.com/webmasters/answer/7687615), 2026-11-29 확인). 권한 수준은 아래 ⑤ 단계를 참고하세요.
- OAuth 범위는 읽기 전용 `https://www.googleapis.com/auth/webmasters.readonly` 하나만 씁니다. 두 API 모두 이 범위를 허용합니다.

저장소에 등록할 값입니다.

| 이름 | 종류 | 용도 |
| --- | --- | --- |
| `GSC_SERVICE_ACCOUNT_JSON` | Secret | 서비스 계정 키 JSON 전체 |
| `GSC_SITE_URL` | Variable | 속성 주소. 예: `https://example.com/` 또는 `sc-domain:example.com` |
| `SITEMAP_URL` | Variable | 예: `https://example.com/sitemap.xml` |
| `MAX_INSPECT` | Variable (선택) | 한 번에 점검할 URL 수. 기본 50 |

리포트에는 URL별 색인 상태와 검색 클릭·노출 수가 담기고 이슈 본문으로 올라갑니다. public 저장소라면 이 데이터가 누구에게나 공개되므로 **private 저장소에서 운영하기를 권합니다.**

## ③ 폴더 구조

```text
.
├─ .github/
│  └─ workflows/
│     └─ gsc-weekly.yml      # 매주 월요일 실행, 이슈 생성
├─ scripts/
│  └─ gsc_weekly.py          # 사이트맵 읽기, 색인 점검, 리포트 작성
├─ requirements.txt          # google-api-python-client, google-auth
└─ report.md                 # 실행 중에만 생기는 결과물 (커밋하지 않음)
```

## ④ 복붙 설정 파일

### 1) requirements.txt

```text
google-api-python-client
google-auth
```

`google-api-python-client`는 Python 3.10 이상이 필요하다고 안내되어 있습니다([공식 저장소](https://github.com/googleapis/google-api-python-client), 2026-11-29 확인). 운영 전에는 동작을 확인한 버전으로 고정하는 편이 안전합니다.

### 2) scripts/gsc_weekly.py

```python
"""Search Console 주간 리포트. 비밀값은 환경변수로만 받고 파일·로그에 남기지 않는다."""
import json
import os
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import date, timedelta

from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

SCOPES = ["https://www.googleapis.com/auth/webmasters.readonly"]
SITE_URL = os.environ["GSC_SITE_URL"]  # 예: https://example.com/ 또는 sc-domain:example.com
SITEMAP_URL = os.environ["SITEMAP_URL"]  # 예: https://example.com/sitemap.xml
# 사이트당 하루 호출 한도보다 훨씬 낮게 잡는다. 상한 200은 안전장치다.
MAX_INSPECT = min(int(os.environ.get("MAX_INSPECT") or 50), 200)
REPORT_PATH = os.environ.get("REPORT_PATH", "report.md")
NS = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def fetch_text(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "gsc-weekly-report"})
    with urllib.request.urlopen(req, timeout=30) as res:
        return res.read()


def sitemap_urls(url: str, depth: int = 0) -> list[str]:
    """sitemap 또는 sitemap index(한 단계)에서 <loc> 목록을 모은다."""
    root = ET.fromstring(fetch_text(url))
    locs = [e.text.strip() for e in root.findall(".//sm:loc", NS) if e.text]
    if root.tag.endswith("sitemapindex") and depth < 1:
        out: list[str] = []
        for child in locs:
            out.extend(sitemap_urls(child, depth + 1))
        return out
    return locs


def pick_batch(urls: list[str], size: int) -> list[str]:
    """매주 시작 위치를 옮겨 가며 점검해 몇 주에 걸쳐 전체를 훑는다."""
    urls = sorted(set(urls))
    if len(urls) <= size:
        return urls
    week = date.today().isocalendar()[1]
    start = (week * size) % len(urls)
    rotated = urls[start:] + urls[:start]
    return rotated[:size]


def make_service():
    # 키 JSON은 환경변수에서 바로 읽는다. 디스크에 쓰지 않는다.
    info = json.loads(os.environ["GSC_SERVICE_ACCOUNT_JSON"])
    creds = service_account.Credentials.from_service_account_info(info, scopes=SCOPES)
    return build("searchconsole", "v1", credentials=creds, cache_discovery=False)


def top_pages(service) -> tuple[list[dict], str, str]:
    # 공식 문서에 지연 일수는 없다. 최근 며칠은 비어 있거나 바뀔 수 있어(운영 경험) 3일 전까지의 7일을 본다.
    end = date.today() - timedelta(days=3)
    start = end - timedelta(days=6)
    body = {
        "startDate": start.isoformat(),
        "endDate": end.isoformat(),
        "dimensions": ["page"],
        "rowLimit": 10,
        "dataState": "final",
    }
    res = service.searchanalytics().query(siteUrl=SITE_URL, body=body).execute()
    return res.get("rows", []), start.isoformat(), end.isoformat()


def inspect_urls(service, urls: list[str]) -> tuple[list[dict], str | None]:
    results: list[dict] = []
    for u in urls:
        try:
            body = {"inspectionUrl": u, "siteUrl": SITE_URL, "languageCode": "ko-KR"}
            res = service.urlInspection().index().inspect(body=body).execute()
        except HttpError as e:
            status = getattr(e.resp, "status", 0)
            if status in (403, 429):
                # 한도 초과나 권한 문제. 더 두드리지 않고 여기서 멈춘다.
                return results, f"HTTP {status}: 점검을 중단했습니다 ({len(results)}개 완료)"
            results.append({"url": u, "error": f"HTTP {status}"})
            continue
        st = res.get("inspectionResult", {}).get("indexStatusResult", {})
        results.append(
            {
                "url": u,
                "verdict": st.get("verdict", "-"),
                "coverage": st.get("coverageState", "-"),
                "indexing": st.get("indexingState", "-"),
                "fetch": st.get("pageFetchState", "-"),
                "robots": st.get("robotsTxtState", "-"),
                "lastCrawl": st.get("lastCrawlTime", "-"),
            }
        )
        time.sleep(1.0)  # 분당 호출을 훨씬 낮게 유지
    return results, None


def cell(text: str) -> str:
    return str(text).replace("|", "\\|").replace("\n", " ")


def build_report(rows, start, end, inspected, stop_note, total, error_note) -> str:
    lines = [f"# 서치콘솔 주간 리포트 ({date.today().isoformat()})", ""]
    lines += [f"## 지난 7일 상위 페이지 ({start} ~ {end}, 클릭 순)", ""]
    if error_note:
        lines += [f"조회 실패: {error_note}", ""]
    elif rows:
        lines += ["| 페이지 | 클릭 | 노출 | 평균 순위 |", "| --- | ---: | ---: | ---: |"]
        for r in rows:
            lines.append(
                f"| {cell(r['keys'][0])} | {int(r['clicks'])} | {int(r['impressions'])} | {r['position']:.1f} |"
            )
        lines.append("")
    else:
        lines += ["표시할 데이터가 없습니다.", ""]

    lines += [f"## 색인 점검 (사이트맵 {total}개 중 {len(inspected)}개 표본)", ""]
    if stop_note:
        lines += [f"주의: {stop_note}", ""]
    bad = [r for r in inspected if r.get("verdict") not in ("PASS",)]
    lines += [f"- PASS(색인됨): {len(inspected) - len(bad)}개", f"- 그 외(제외·오류·확인 실패): {len(bad)}개", ""]
    if bad:
        lines += ["| URL | verdict | coverageState | indexingState | pageFetchState | lastCrawlTime |", "| --- | --- | --- | --- | --- | --- |"]
        for r in bad:
            if "error" in r:
                lines.append(f"| {cell(r['url'])} | 오류 | {r['error']} | - | - | - |")
            else:
                lines.append(
                    f"| {cell(r['url'])} | {r['verdict']} | {cell(r['coverage'])} | {r['indexing']} | {r['fetch']} | {r['lastCrawl']} |"
                )
        lines.append("")
    lines += [
        "> 이 리포트는 표본 점검입니다. Search Console의 페이지 색인 생성 보고서 전체 합계와 다를 수 있습니다.",
        "",
    ]
    return "\n".join(lines)


def main() -> int:
    service = make_service()
    all_urls = sitemap_urls(SITEMAP_URL)
    batch = pick_batch(all_urls, MAX_INSPECT)

    rows, start, end, error_note = [], "", "", None
    try:
        rows, start, end = top_pages(service)
    except HttpError as e:
        # 본문에는 상태 코드만 남긴다.
        error_note = f"HTTP {getattr(e.resp, 'status', '?')}"
        end = (date.today() - timedelta(days=3)).isoformat()
        start = (date.today() - timedelta(days=9)).isoformat()

    inspected, stop_note = inspect_urls(service, batch)
    report = build_report(rows, start, end, inspected, stop_note, len(all_urls), error_note)
    with open(REPORT_PATH, "w", encoding="utf-8") as f:
        f.write(report)
    print(f"리포트 작성 완료: 점검 {len(inspected)}개 / 사이트맵 {len(all_urls)}개")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

### 3) .github/workflows/gsc-weekly.yml

```yaml
name: gsc-weekly

on:
  schedule:
    - cron: '17 0 * * 1' # UTC 월요일 00:17 = 한국 시간 월요일 09:17
  workflow_dispatch:

permissions:
  contents: read
  issues: write

concurrency:
  group: gsc-weekly
  cancel-in-progress: false

jobs:
  report:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    steps:
      - uses: actions/checkout@v7 # 사용 시점의 최신 메이저 버전을 확인하세요
      - uses: actions/setup-python@v7 # 마찬가지로 최신 메이저 버전을 확인하세요
        with:
          python-version: '3.12'
          cache: pip

      - run: pip install -r requirements.txt

      # 비밀값은 필요한 단계에만 넘긴다 (pip install 같은 단계에는 노출하지 않는다)
      - name: 리포트 생성
        env:
          GSC_SERVICE_ACCOUNT_JSON: ${{ secrets.GSC_SERVICE_ACCOUNT_JSON }}
          GSC_SITE_URL: ${{ vars.GSC_SITE_URL }}
          SITEMAP_URL: ${{ vars.SITEMAP_URL }}
          MAX_INSPECT: ${{ vars.MAX_INSPECT }}
        run: python scripts/gsc_weekly.py

      - name: Job Summary에 기록
        run: cat report.md >> "$GITHUB_STEP_SUMMARY"

      - name: 이슈 생성
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          gh issue create \
            --title "서치콘솔 주간 리포트 $(date -u +%Y-%m-%d)" \
            --body-file report.md
```

`--label` 옵션으로 라벨을 붙일 수 있지만, 존재하지 않는 라벨이면 실패할 수 있으니 저장소에 라벨을 먼저 만든 뒤에 추가하세요.

## ⑤ 단계

1. Google Cloud 콘솔에서 프로젝트를 만들고 Search Console API를 사용 설정합니다. 목록에 API가 보이지 않으면 [공식 안내](https://developers.google.com/webmaster-tools/v1/how-tos/authorizing)를 따라 사용 설정 방법을 확인하세요.
2. 같은 프로젝트에서 서비스 계정을 만들고 JSON 키를 내려받습니다. 이 파일은 프로젝트 폴더 밖에 두고, 저장소에 절대 커밋하지 않습니다.
3. Search Console에서 속성의 Settings > Users and permissions > Add user로 서비스 계정 이메일(`...@...iam.gserviceaccount.com` 형태)을 추가합니다. 필요한 최소 권한 수준(Full user인지 Owner인지)과 서비스 계정 사용 절차는 공식 문서에 명시되어 있지 않습니다. Full user로 먼저 시도하고, 403이 계속되면 Owner로 올려 보세요. 이 방법은 공식 안내가 아니라 시행착오에 기댄 것입니다.
4. 저장소의 Secrets에 `GSC_SERVICE_ACCOUNT_JSON` 이름으로 JSON 파일 내용 전체를 붙여 넣습니다. 등록한 뒤에는 내려받은 파일을 안전하게 보관하거나 삭제합니다.
5. Variables에 `GSC_SITE_URL`과 `SITEMAP_URL`을 등록합니다. URL 접두어 속성이면 끝 슬래시를 잊지 마세요.
6. ④의 세 파일을 저장소에 추가하고 기본 브랜치에 푸시합니다. 예약 실행은 기본 브랜치의 최신 커밋 기준으로만 돕니다([GitHub 문서](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), 2026-11-29 확인).
7. Actions 탭에서 `gsc-weekly`를 `workflow_dispatch`로 수동 실행합니다. Job Summary와 Issues에 리포트가 올라오는지 확인합니다.
8. 처음에는 `MAX_INSPECT`를 10 정도로 낮춰 시험하고, 결과가 정상이면 올립니다.
9. 다음 월요일 09시 무렵에 자동 실행되었는지 확인합니다. 정각이 혼잡해 지연되기 쉬우므로 위 예시처럼 어긋난 분(`:17`)을 썼습니다.
10. public 저장소라면 60일 동안 저장소 활동이 없을 때 예약 실행이 꺼집니다. 이 레시피는 커밋을 만들지 않으므로, 오랫동안 손대지 않는 저장소라면 꺼졌는지 가끔 확인하고 Actions 탭에서 다시 켜세요.

참고로 색인되지 않은 페이지를 발견했을 때 임시 페이지를 noindex로 관리하는 방법은 [애드센스 승인 전 초안 페이지 noindex 관리](/dev/adsense-noindex-draft-pages) 레시피를 보세요.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| `HTTP 403` (User does not have sufficient permission) | 서비스 계정 이메일이 속성에 사용자로 추가되지 않았거나 `siteUrl` 형식이 속성과 다름 | 속성 설정에서 사용자 추가를 확인한다. `https://example.com/`(끝 슬래시)과 `sc-domain:example.com`을 속성 종류에 맞게 쓴다. 그래도 403이면 권한을 Owner로 올려 본다(필요 권한은 공식 문서에 없음) |
| `HTTP 429` 또는 한도 초과 | URL Inspection 한도(사이트당 일일·분당)를 넘김 | 스크립트가 중단하고 그때까지의 결과만 리포트에 싣는다. `MAX_INSPECT`를 낮추고 호출 간격을 늘린다 |
| `Search Console API has not been used in project` | 프로젝트에서 API를 사용 설정하지 않음 | Cloud 콘솔에서 해당 프로젝트에 Search Console API를 사용 설정한다 |
| 상위 페이지 표가 비어 있음 | 지난 7일 데이터가 없거나 아직 확정 전 | 공식 문서에 지연 일수는 없지만 최근 며칠 데이터는 늦게 채워지는 경우가 많다. 조회 기간을 더 과거로 옮기거나 신규 사이트면 며칠 기다린다 |
| `AttributeError: ... has no attribute 'urlInspection'` | 클라이언트 라이브러리 버전 문제 | `pip install -U google-api-python-client`로 올리거나, 동작하던 버전으로 고정한다. 해결되지 않으면 이슈 트래커를 확인한다 |
| `json.decoder.JSONDecodeError` | Secret에 JSON 일부만 붙여 넣었거나 따옴표가 깨짐 | 키 파일 내용을 처음부터 끝까지 그대로 다시 등록한다. 에러 로그에 값이 찍히지 않도록 `print`로 내용을 확인하지 않는다 |
| `gh issue create` 가 권한 오류 | 워크플로에 `issues: write`가 없거나 `GH_TOKEN`이 없음 | `permissions`에 `issues: write`를 추가하고 `GH_TOKEN: ${{ github.token }}`을 env에 넣는다 |
| 수 주 뒤 예약 실행이 멈춤 | public 저장소의 60일 비활동 규칙 | Actions 탭에서 워크플로를 다시 활성화한다 |

## ⑦ 비용

- Search Console API: 요금이 아니라 할당량 제한이 있습니다. [사용량 한도 페이지](https://developers.google.com/webmaster-tools/limits)(2026-11-29 확인)에 따르면 URL Inspection API는 사이트당 하루 2,000회, 분당 600회이고, Search Analytics API는 사이트당 분당 1,200회입니다. 이 레시피는 주 1회 기본 50회 안팎만 호출하므로 한도에 한참 못 미칩니다.
- Search Analytics는 요청당 최대 25,000행까지 받을 수 있지만 이 레시피는 상위 10행만 씁니다([searchanalytics.query 문서](https://developers.google.com/webmaster-tools/v1/searchanalytics/query), 2026-11-29 확인).
- GitHub Actions: public 저장소는 표준 러너가 무료이고, private 저장소는 플랜별 포함 사용량이 있습니다([과금 문서](https://docs.github.com/en/billing/concepts/product-billing/github-actions), 2026-11-29 확인). 주 1회 1분 안팎의 실행이라 포함 사용량 안에서 운영하기 쉽습니다.
- Google Cloud: 서비스 계정 생성과 이 API 호출에 별도 과금 항목은 공식 문서에서 확인하지 못했습니다. 프로젝트에 다른 유료 서비스를 켜지 않았는지만 점검하세요.

모든 한도와 정책은 바뀔 수 있으므로 운영 전에 공식 문서를 확인하세요. AI 요약을 덧붙이려면 [AI 비용 계산기](/tools/ai-cost-calculator)로 비용을 먼저 가늠해 보세요.

## 자주 묻는 질문 (구글 서치콘솔 API 데이터 조회)

### 구글 서치콘솔 API 데이터 조회는 무료인가요?

요금이 아니라 할당량으로 제한됩니다. [사용량 한도 페이지](https://developers.google.com/webmaster-tools/limits)(2026-11-29 확인) 기준으로 URL Inspection API는 사이트당 하루 2,000회·분당 600회, Search Analytics API는 사이트당 분당 1,200회입니다. Google Cloud 쪽 과금 항목은 공식 문서에서 확인하지 못했으니, 프로젝트에 다른 유료 서비스를 켜지 않았는지만 점검하세요. 이 레시피는 주 1회 50회 안팎만 호출합니다.

### 색인된 페이지 수 전체를 API로 받을 수 있나요?

이 글을 쓸 때(2026-11 기준) 공식 문서에서 그런 집계 API를 확인하지 못했습니다. URL Inspection API는 URL을 하나씩 점검하는 방식이라 전체 합계가 아니라 표본 점검입니다. 전체 수치와 제외 사유별 개수는 Search Console 화면의 "페이지 색인 생성" 보고서에서 확인하고, 자동 리포트에는 표본 결과와 상위 페이지 실적을 담는 쪽이 현실적입니다.

### 서비스 계정과 OAuth 중 무엇을 쓰면 되나요?

서버·GitHub Actions처럼 사람이 앉아 있지 않은 실행에는 서비스 계정이 맞습니다. 서비스 계정 이메일을 Search Console 속성의 사용자로 추가하고 JSON 키는 Secret에만 둡니다. 브라우저에서 사람이 로그인한 상태로 쓰는 도구라면 OAuth 2.0이 자연스럽습니다. 두 경우 모두 읽기 전용 범위 `webmasters.readonly` 하나면 됩니다.

### 검색어·페이지 데이터를 엑셀이나 스프레드시트로 받을 수 있나요?

화면의 실적 보고서에서 내보내기로 CSV·Excel을 받을 수 있습니다. API를 쓰면 응답이 JSON이므로, 시트로 옮기려면 CSV로 바꿔 쓰거나 Apps Script·Python에서 시트에 직접 쓰는 편이 낫습니다.

### 최근 며칠 데이터가 비어 있는데 오류인가요?

실적 데이터는 확정까지 시간이 걸려 최근 며칠이 늦게 채워지는 경우가 많습니다. 빈 표가 나오면 조회 기간을 조금 과거로 옮겨 확인하고, 새 사이트라면 며칠 기다리세요. `HTTP 403`·`429` 같은 오류가 함께 보이면 ⑥의 표를 확인합니다.
