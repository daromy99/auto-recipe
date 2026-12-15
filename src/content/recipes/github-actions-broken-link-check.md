---
title: "내 사이트 깨진 링크·404 매일 밤 점검하기 (GitHub Actions)"
description: "GitHub Actions 예약 실행과 lychee로 사이트의 깨진 링크와 404를 밤마다 점검하고, 문제가 있으면 GitHub 이슈를 만들거나 갱신하는 워크플로를 정리했습니다."
tools: [github-actions]
level: setup
goals: [website, zero-cost]
topics: [ai]
reviewStatus: verified
verifiedAt: 2026-11-29
updatedAt: 2026-11-29
estimatedMinutes: 40
prerequisites:
  - GitHub 저장소 (사이트 소스가 들어 있는 저장소)
  - "`npm run build` 로 정적 사이트가 빌드되는 프로젝트 (Astro 등)"
  - 저장소 Issues 기능이 켜져 있을 것
monthlyCost: "0원(무료 한도 내)"
alwaysOnPc: false
requiredAccounts: ["GitHub"]
featured: false
---

## ① 한눈에 요약

사이트를 한 번 배포하고 나면 링크는 조용히 죽습니다. 외부 문서가 사라지거나, 내 글의 주소가 바뀌어 404가 납니다. 이 레시피는 사람이 확인하지 않아도 밤마다 점검하고 결과를 이슈로 남기는 구성입니다.

- 점검 도구는 링크 검사기 [lychee](https://lychee.cli.rs/)이고, GitHub Actions에서는 공식 액션 `lycheeverse/lychee-action@v2` 로 실행합니다.
- 주 방식은 워크플로 안에서 사이트를 빌드하고 `dist/` 폴더를 검사하는 것입니다. 배포 전 상태까지 같은 방법으로 볼 수 있고, 내 사이트 서버에 요청이 몰리지 않습니다.
- 실행 시각은 한국 시간 새벽 02:23입니다. cron은 UTC 기준이므로 `23 17 * * *` 로 씁니다. 정각을 피한 어긋난 분입니다.
- 깨진 링크가 있으면 `link-check` 라벨의 이슈를 만들고, 이미 열린 이슈가 있으면 본문만 갱신합니다. 다시 정상이 되면 이슈를 닫습니다.
- 권한은 `contents: read` 와 `issues: write` 만 줍니다. 수동 실행용 `workflow_dispatch` 도 함께 넣습니다.
- 봇을 막는 사이트(429·403)는 `.lycheeignore` 나 `--accept` 로 다루고, 요청 속도는 `--max-concurrency` 로 낮춥니다.

> 이 글의 액션 버전, 옵션, 정책은 2026-11 기준이며 공식 문서를 확인하세요. 예시 주소는 모두 `example.com` 같은 자리표시자입니다.

## ② 준비물

- GitHub 저장소. Settings에서 Actions와 Issues가 켜져 있어야 합니다.
- 로컬에서 `npm run build` 가 성공하고 결과가 `dist/` 에 생기는 정적 사이트. 구축 방법은 [Astro + Cloudflare 정적 사이트 레시피](/dev/astro-cloudflare-workers-static-site)를 참고하세요.
- 별도의 시크릿은 필요 없습니다. 워크플로가 기본 제공하는 `GITHUB_TOKEN` 만 씁니다.
- 사이트 주소는 `PUBLIC_SITE_URL` 저장소 Variable에 넣어 두면 좋습니다. 예시는 `https://example.com` 입니다. 없어도 아래 워크플로는 기본값으로 동작합니다.

두 가지 점검 방식을 먼저 고르세요.

| 방식 | 대상 | 장점 | 단점 |
| --- | --- | --- | --- |
| A. 빌드한 `dist/` 검사 (이 글의 주 방식) | 방금 빌드한 HTML 파일 | 서버 부하 없음, 배포 전 상태 확인 | 서버 설정(리디렉션 등) 문제는 못 잡음 |
| B. 배포된 실제 사이트 검사 | 사이트맵에 적힌 주소 | 실제 응답 코드(404)를 확인 | 모든 페이지에 요청이 가므로 느리고 부하가 생김 |

방식 B는 ④의 3번 항목에서 보충합니다.

## ③ 폴더 구조

```text
.
├─ .github/
│  └─ workflows/
│     └─ link-check.yml     # 예약 실행 + 수동 실행, 빌드 -> 검사 -> 이슈
├─ .lycheeignore            # 검사에서 제외할 주소 (한 줄에 하나)
├─ src/                     # 사이트 소스
├─ dist/                    # 빌드 결과 (커밋하지 않음, 워크플로가 만든다)
└─ package.json
```

## ④ 복붙 설정 파일

### 1) .github/workflows/link-check.yml

```yaml
name: link-check

on:
  schedule:
    # UTC 17:23 = 한국 시간 다음 날 02:23. 정각(:00)은 피한다.
    - cron: '23 17 * * *'
  workflow_dispatch:

# 겹쳐 돌면 이슈를 중복으로 만들 수 있으므로 하나만 실행한다.
concurrency:
  group: link-check
  cancel-in-progress: false

# 최소 권한: 코드를 읽고, 이슈만 쓴다. 나머지 권한은 none 이 된다.
permissions:
  contents: read
  issues: write

jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    env:
      PUBLIC_SITE_URL: ${{ vars.PUBLIC_SITE_URL || 'https://example.com' }}
      GH_TOKEN: ${{ github.token }}
    steps:
      - uses: actions/checkout@v7 # 사용 시점의 최신 메이저 버전을 확인하세요
      - uses: actions/setup-node@v7
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - name: 빌드
        run: npm run build

      - name: lychee 캐시 복원
        uses: actions/cache@v6
        with:
          path: .lycheecache
          key: cache-lychee-${{ github.run_id }}
          restore-keys: cache-lychee-

      - name: 링크 검사
        id: lychee
        uses: lycheeverse/lychee-action@v2
        with:
          # args 를 지정하면 액션의 기본 args 는 대체된다. 필요한 옵션을 모두 적는다.
          args: >-
            --no-progress
            --cache --max-cache-age 1d
            --root-dir "${{ github.workspace }}/dist"
            --max-concurrency 8
            --max-retries 3
            --retry-wait-time 5
            --timeout 20
            --accept '100..=103,200..=299,429'
            './dist/**/*.html'
          output: lychee/out.md
          fail: false # 실패 처리는 아래 이슈 단계에서 한다
          failIfEmpty: false # 링크 0개(빌드 폴더 비어 있음 등)도 아래 이슈 단계로 넘긴다
          jobSummary: true

      - name: 이슈 만들기·갱신·닫기
        if: ${{ !cancelled() }}
        env:
          LYCHEE_EXIT: ${{ steps.lychee.outputs.exit_code }}
        run: |
          TITLE="깨진 링크 점검 결과"
          LABEL="link-check"
          gh label create "$LABEL" --description "자동 링크 점검" --force

          NUM=$(gh issue list --label "$LABEL" --state open --limit 1 --json number --jq '.[0].number // empty')

          if [ "$LYCHEE_EXIT" != "0" ]; then
            mkdir -p lychee
            [ -s lychee/out.md ] || echo "링크 검사가 결과 파일 없이 끝났습니다. Actions 로그를 확인하세요." > lychee/out.md
            if [ -n "$NUM" ]; then
              gh issue edit "$NUM" --body-file lychee/out.md
            else
              gh issue create --title "$TITLE" --label "$LABEL" --body-file lychee/out.md
            fi
          elif [ -n "$NUM" ]; then
            gh issue close "$NUM" --comment "다시 점검했더니 깨진 링크가 없습니다."
          fi
```

설계 이유를 짚어 둡니다.

- `fail: false` 로 두고 종료 코드를 `steps.lychee.outputs.exit_code` 로 받아 이슈 단계에서 처리합니다. 링크가 하나 깨졌다고 워크플로가 빨갛게 끝나 알림 메일이 쏟아지는 일을 줄입니다. 종료 코드가 0이 아니면 깨진 링크 외에 설정 오류일 수도 있으니, 이슈 본문과 Actions 로그를 함께 보세요.
- `gh` 명령은 `GH_TOKEN` 환경변수로 인증합니다. 토큰은 `github.token` 이며 별도 시크릿이 필요 없습니다.
- `permissions` 에 하나라도 적으면 적지 않은 권한은 `none` 이 되므로, 필요한 두 가지만 명시했습니다.
- 이슈를 새로 만들 때마다 쌓이지 않도록 열린 `link-check` 이슈를 찾아 본문만 고칩니다. 외부 액션을 늘리고 싶지 않아 `gh` CLI를 썼습니다. 외부 액션을 쓰고 싶다면 `peter-evans/create-issue-from-file@v6` 에 `title`, `content-filepath`, `labels` 를 주는 방법도 있습니다. 이 액션은 기존 이슈를 갱신하려면 `issue-number` 를 직접 넘겨야 합니다.
- `--accept` 에 429를 넣으면 "요청이 너무 많다"는 응답을 깨진 링크로 보지 않습니다. 기본 허용 코드는 `100..=103,200..=299` 입니다.
- 액션의 `failIfEmpty` 는 기본값이 `true` 라서, 검사할 링크가 하나도 없으면 `fail: false` 여도 단계가 실패합니다([action.yml](https://github.com/lycheeverse/lychee-action/blob/master/action.yml), 2026-11-29 확인). 그러면 다음 단계가 건너뛰어지므로 `failIfEmpty: false` 를 주고, 이슈 단계에는 `if: ${{ !cancelled() }}` 를 달아 앞 단계가 실패해도 결과를 남기게 했습니다.
- 디렉터리형 링크(`/about/`)는 lychee 기본 설정에서 폴더가 있으면 유효로 봅니다. 그 안에 `index.html` 이 있는지까지 보려면 `--index-files index.html` 을 추가합니다([lychee README](https://github.com/lycheeverse/lychee), 2026-11-29 확인).

### 2) .lycheeignore

```text
# 한 줄에 하나. 정규식도 쓸 수 있고 # 로 시작하는 줄은 주석이다.
# 봇 요청을 막는 대표적인 형태의 예시 (실제로 막히는 주소만 추가한다)
^https://social\.example\.com/
^https://www\.example\.org/members/
# 메일 주소는 검사하지 않는다
^mailto:
```

### 3) (선택) 방식 B: 배포된 사이트맵 주소 검사

빌드 단계 대신 아래 단계를 쓰면 배포된 실제 사이트를 검사합니다. 사이트맵에서 `<loc>` 주소를 뽑아 텍스트 파일로 만들고 lychee 입력으로 넘깁니다.

```bash
# 사이트맵의 모든 주소를 urls.txt 로 저장한다 (사이트맵 인덱스를 쓰면 하위 사이트맵마다 반복)
curl -fsSL "$PUBLIC_SITE_URL/sitemap-0.xml" \
  | grep -o '<loc>[^<]*</loc>' \
  | sed -e 's#<loc>##' -e 's#</loc>##' > urls.txt
wc -l urls.txt
```

이 경우 lychee 단계의 `args` 마지막 입력을 `urls.txt` 로 바꾸고 `--root-dir` 는 뺍니다. lychee는 HTML·Markdown이 아닌 파일을 일반 텍스트 모드로 읽어 그 안의 URL을 검사합니다([lychee README](https://github.com/lycheeverse/lychee), 2026-11-29 확인). 사이트맵 파일 이름(`sitemap-0.xml`, `sitemap.xml` 등)은 사이트마다 다르니 브라우저로 먼저 열어 확인하고, 로컬에서 `lychee urls.txt` 로 한 번 시험한 뒤 워크플로에 넣으세요. 모든 페이지에 요청이 가므로 `--max-concurrency` 를 낮게 유지하세요.

## ⑤ 단계

1. 위 폴더 구조대로 `.github/workflows/link-check.yml` 과 `.lycheeignore` 를 저장소에 추가합니다. `dist/` 는 `.gitignore` 에 넣어 커밋하지 않습니다.
2. 기본 브랜치에 푸시합니다. 예약 실행은 기본 브랜치의 최신 커밋에 있는 워크플로만 돌기 때문입니다([GitHub 문서](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), 2026-11-29 확인).
3. Actions 탭에서 `link-check` 를 선택하고 `Run workflow` 로 수동 실행합니다(`workflow_dispatch`). 첫 실행은 캐시가 없어 오래 걸립니다.
4. 실행 요약(Job summary)과 `lychee/out.md` 내용을 보고, 깨진 링크가 실제로 깨진 것인지 확인합니다. 로컬에서 사이트를 열어 내 글의 주소가 바뀐 경우는 소스를 고칩니다.
5. 봇을 막아 오탐이 나는 사이트는 브라우저로 직접 열어 본 뒤 `.lycheeignore` 에 한 줄 추가합니다. 막히는 이유가 429라면 `--max-concurrency` 를 더 낮추거나 `--accept` 에 429를 둡니다.
6. 이슈가 생겼는지 확인합니다. `link-check` 라벨이 자동으로 만들어지고, 같은 이슈가 계속 갱신됩니다. 링크를 고친 뒤 다시 수동 실행하면 이슈가 닫힙니다.
7. 다음 날 02:23 무렵 예약 실행을 확인합니다. 예약 이벤트는 GitHub가 바쁠 때 늦어질 수 있으므로, 몇 분에서 그 이상 지연되어도 오류가 아닙니다.
8. public 저장소라면 60일 동안 저장소 활동이 없을 때 예약 실행이 자동으로 꺼진다는 점을 기억하세요. 알림 메일이 오면 Actions 탭에서 `Enable workflow` 를 누릅니다.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| 한국 시간과 실행 시각이 안 맞음 | 예약 실행은 기본적으로 UTC 기준 | 한국 시간에서 9시간을 뺍니다. 02:23 KST는 전날 17:23 UTC라서 `23 17 * * *` 입니다 |
| 예약한 시각에 안 돌고 늦게 실행됨 | 부하가 높을 때 `schedule` 이벤트가 지연될 수 있음 | 정확한 시각이 필요한 작업이 아니므로 그대로 둡니다. 정각(`:00`)을 피해 분을 어긋나게 쓰면 도움이 됩니다 |
| 몇 주 뒤 예약 실행이 멈춤 | public 저장소에서 60일간 활동이 없으면 예약 워크플로가 자동 비활성화됨 | Actions 탭에서 `Enable workflow` 로 다시 켭니다. 이 점검 결과를 이슈로 남기고 가끔 커밋이 있으면 활동으로 이어집니다. 필요하면 cron 줄을 수정하는 커밋으로도 되살릴 수 있습니다 |
| `Resource not accessible by integration` 로 이슈 생성 실패 | `issues: write` 권한이 없거나, 조직 정책이 토큰 권한을 막음 | `permissions` 에 `issues: write` 가 있는지 확인하고 저장소 Settings의 Actions 권한 설정을 봅니다 |
| 외부 사이트가 모두 429·403으로 실패 | 봇 요청을 막거나 동시 요청이 너무 많음 | `--max-concurrency` 를 줄이고, `--max-retries` 와 `--retry-wait-time` 을 늘립니다. 계속 막으면 `.lycheeignore` 에 추가합니다 |
| 내부 링크(`/about.html` 등)가 전부 깨진 링크로 나옴 | 절대 경로 링크의 기준 폴더가 없음 | `--root-dir "${{ github.workspace }}/dist"` 를 지정합니다. 로컬 파일의 절대 링크는 이 옵션이 없으면 오류로 처리됩니다 |
| 링크 검사 단계가 빨갛게 실패하고 이슈가 안 생김 | 검사할 링크가 0개(빌드 실패, 폴더 이름 불일치)라 `failIfEmpty`(기본 `true`)가 단계를 실패시킴 | 빌드 단계가 성공했는지, 출력 폴더가 `dist/` 인지 확인합니다. 위 예시처럼 `failIfEmpty: false` 와 `if: ${{ !cancelled() }}` 를 두면 이 경우도 이슈로 남습니다 |
| 이슈가 매번 새로 생김 | 라벨이 달라졌거나 이전 이슈가 닫혀 있음 | 열린 `link-check` 이슈가 있는지 확인합니다. 닫힌 이슈는 의도적으로 다시 만들지 않고 새 이슈를 만듭니다 |

## ⑦ 비용

- GitHub Actions: public 저장소에서 표준 GitHub 호스트 러너는 무료입니다. private 저장소는 Free 플랜 기준 월 $12 상당의 사용량이 포함되고, Linux 2코어 러너는 분당 $0.006입니다([GitHub Actions 과금 문서](https://docs.github.com/en/billing/concepts/product-billing/github-actions), 2026-11-29 확인). 하루 한 번 10분 안팎의 실행이면 포함 사용량 안에서 운영하기 쉽습니다. 이 글은 한 번에 5~10분 정도를 가정했을 뿐, 실제 시간은 사이트 크기와 외부 링크 수에 따라 달라집니다.
- lychee, `gh` CLI, 이슈 기능에는 별도 요금이 없습니다. 추가 유료 서비스도 쓰지 않습니다.
- 한도와 정책은 바뀔 수 있으므로 운영 전에 위 과금 문서를 다시 확인하세요.

AI를 쓰지 않는 레시피라 모델 비용은 없습니다. AI 요약을 함께 돌리고 싶다면 [GitHub Actions + Gemini 일일 업데이트 레시피](/dev/github-actions-gemini-daily-update)와 [AI 비용 계산기](/tools/ai-cost-calculator)를 참고하세요.
