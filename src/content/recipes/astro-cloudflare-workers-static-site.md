---
title: "서버비 0원 정적 사이트 10분 배포 (Astro + Cloudflare Workers)"
description: "Astro 정적 빌드를 Cloudflare Workers Static Assets에 올리는 wrangler 설정, 주소 단일 출처 관리, 미리보기 Worker, 배포 워크플로를 복붙으로 정리했습니다."
tools: [cloudflare, github-actions]
level: copy10
goals: [website, zero-cost]
topics: [ai]
reviewStatus: verified
verifiedAt: 2026-11-29
updatedAt: 2026-11-29
estimatedMinutes: 20
prerequisites:
  - Astro 문서가 요구하는 Node.js(2026-11 기준 v22.23.4 이상)
  - Cloudflare 계정 (무료 플랜)
  - GitHub 저장소 (자동 배포까지 할 때)
monthlyCost: "0원(무료 한도 내)"
alwaysOnPc: false
requiredAccounts: ["Cloudflare", "GitHub"]
featured: true
---

## ① 한눈에 요약

Astro로 만든 정적 사이트를 Cloudflare Workers의 정적 자산(Static Assets) 기능으로 배포하는 가장 짧은 경로입니다. 서버 코드 없이 `dist` 폴더만 올리므로 서버 관리가 필요 없고, 소규모 사이트는 무료 플랜 한도 안에서 운영할 수 있습니다.

이 레시피가 다루는 것은 다음과 같습니다.

- `wrangler.jsonc` 한 장으로 `dist` 폴더를 배포하고, 없는 주소에는 404 페이지를 내려준다.
- `build.format: 'file'` 과 `trailingSlash: 'never'` 로 주소 모양을 하나로 고정한다.
- `PUBLIC_SITE_URL` 한 곳에서 canonical, 사이트맵, robots.txt의 주소를 만든다.
- 운영과 별개로 `-preview` 이름의 Worker를 하나 더 두어 미리보기를 확인한다.
- GitHub Actions에서 `cloudflare/wrangler-action` 으로 자동 배포한다.

> 무료 한도와 설정 이름은 변경될 수 있습니다. 아래는 2026-11 기준이며, 적용 전에 Cloudflare 공식 문서(Workers Static Assets, Wrangler)를 확인하세요.

## ② 준비물

- Cloudflare 계정. 도메인이 없어도 `*.workers.dev` 주소로 먼저 띄울 수 있습니다.
- Astro 프로젝트. 없다면 아래로 새로 만듭니다.

```bash
npm create astro@latest my-site
cd my-site
npm install -D wrangler
```

- 로컬에서 처음 배포할 때는 `npx wrangler login` 으로 브라우저 로그인을 합니다. 자동 배포에는 API 토큰이 필요하며, 토큰은 저장소 Secrets에만 등록하고 파일에 적지 않습니다.

## ③ 폴더 구조

```text
.
├─ .github/workflows/
│  ├─ deploy.yml               # main 푸시 시 운영 배포
│  └─ deploy-preview.yml       # 수동 실행 미리보기 배포
├─ public/                     # 그대로 복사되는 정적 파일
├─ src/
│  ├─ lib/site.ts              # PUBLIC_SITE_URL 단일 출처
│  ├─ layouts/BaseLayout.astro # canonical 메타
│  └─ pages/
│     ├─ 404.astro             # 없는 주소에 내려줄 페이지
│     └─ robots.txt.ts         # 사이트맵 주소 생성
├─ astro.config.mjs
├─ wrangler.jsonc
└─ package.json
```

## ④ 복붙 설정 파일

### 1) wrangler.jsonc

```jsonc
{
  "name": "my-site",
  "compatibility_date": "2026-11-01",
  "assets": {
    "directory": "./dist",
    // 없는 경로는 dist/404.html 을 404 상태로 내려준다.
    "not_found_handling": "404-page"
  }
}
```

`name` 은 Worker 이름이 되고 `*.workers.dev` 주소에 쓰입니다. `compatibility_date` 는 설정을 만든 날짜 근처로 둡니다.

### 2) astro.config.mjs

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// 사이트 주소의 단일 출처. 값이 없을 때는 자리표시자를 쓴다.
const site = process.env.PUBLIC_SITE_URL || 'https://my-site.example.com';

export default defineConfig({
  site,
  output: 'static',
  trailingSlash: 'never', // /about/ 이 아니라 /about 하나로 통일
  build: { format: 'file' }, // /about -> dist/about.html
  integrations: [sitemap()],
});
```

`format: 'file'` 은 `/about` 이 `about.html` 로 생성되어 Cloudflare가 확장자 없는 주소로 자연스럽게 응답하게 합니다. 슬래시 유무로 같은 페이지가 두 주소로 나뉘는 문제도 함께 막습니다.

### 3) src/lib/site.ts 와 canonical

```ts
// 다른 파일에서 도메인을 직접 쓰지 말고 이 값만 가져다 쓴다.
export const SITE_URL = (process.env.PUBLIC_SITE_URL ?? 'https://my-site.example.com').replace(/\/$/, '');
export const IS_PRODUCTION = process.env.SITE_ENV === 'production';
```

```astro
---
// BaseLayout.astro 일부
import { SITE_URL, IS_PRODUCTION } from '../lib/site';
const { path } = Astro.props; // 예: /about
const robots = IS_PRODUCTION ? 'index, follow' : 'noindex, nofollow';
---
<link rel="canonical" href={`${SITE_URL}${path}`} />
<meta name="robots" content={robots} />
```

```ts
// src/pages/robots.txt.ts
import type { APIRoute } from 'astro';
import { SITE_URL } from '../lib/site';

export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap-index.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
```

도메인을 바꿔도 환경변수 하나만 고치면 canonical, 사이트맵, robots.txt가 함께 바뀝니다.

### 4) .github/workflows/deploy.yml

```yaml
name: deploy

on:
  push:
    branches: [main]
  workflow_dispatch:

concurrency:
  group: deploy
  cancel-in-progress: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    env:
      SITE_ENV: production
      PUBLIC_SITE_URL: ${{ vars.PUBLIC_SITE_URL || secrets.PUBLIC_SITE_URL || 'https://my-site.example.com' }}
      HAS_CF_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN != '' }}
    steps:
      - uses: actions/checkout@v7 # 사용 시점의 최신 메이저 버전을 확인하세요
      - uses: actions/setup-node@v7
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test --if-present
      - run: npm run build
      - name: 배포
        if: env.HAS_CF_TOKEN == 'true'
        uses: cloudflare/wrangler-action@v4
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: deploy
```

### 5) .github/workflows/deploy-preview.yml

```yaml
name: deploy-preview

on:
  workflow_dispatch:

jobs:
  preview:
    runs-on: ubuntu-latest
    env:
      SITE_ENV: preview # production 이 아니므로 전체 noindex, nofollow
      PUBLIC_SITE_URL: https://my-site-preview.example.com
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run build
      - uses: cloudflare/wrangler-action@v4
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: deploy --name my-site-preview
```

`deploy --name my-site-preview` 는 `wrangler.jsonc` 의 이름 대신 다른 Worker 이름으로 같은 `dist` 를 올립니다. 운영 Worker는 건드리지 않고 미리보기만 따로 확인할 수 있습니다. 배포 결과 주소는 로그에 출력됩니다.

## ⑤ 단계

1. Astro 프로젝트에서 `npm install -D wrangler @astrojs/sitemap` 을 실행합니다.
2. ④의 `wrangler.jsonc`, `astro.config.mjs`, `site.ts`, `robots.txt.ts` 를 추가합니다.
3. `src/pages/404.astro` 를 만들어 간단한 안내 문구를 넣습니다. `build.format: 'file'` 이면 `dist/404.html` 이 생성됩니다.
4. 빌드와 로컬 미리보기로 확인합니다.

   ```bash
   npm run build
   npx wrangler dev
   ```

5. 첫 배포는 로컬에서 합니다.

   ```bash
   npx wrangler login
   npx wrangler deploy
   ```

   출력된 `*.workers.dev` 주소로 접속해 페이지와 404를 확인합니다.
6. Cloudflare 대시보드에서 API 토큰을 만들고(Workers 편집 권한 범위로 제한), 저장소 Secrets에 `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` 를 등록합니다.
7. ④의 워크플로 두 개를 추가하고 `main` 에 푸시해 자동 배포를 확인합니다.
8. 운영 주소를 연결한 뒤에는 저장소 Variables에 `PUBLIC_SITE_URL` 을 실제 주소로 등록하고, `SITE_ENV=production` 으로 빌드되는지 확인합니다. 새 도메인을 붙이면 Cloudflare 쪽에서 DNS 설정이 필요할 수 있습니다.

## ⑥ 자주 나는 에러·해결

| 증상 | 원인 | 해결 |
| --- | --- | --- |
| 없는 주소에서 404가 아니라 빈 화면이나 홈이 나옴 | `not_found_handling` 설정 누락 | `"not_found_handling": "404-page"` 를 넣고 `404.astro` 가 `dist/404.html` 로 빌드되는지 확인한다 |
| `/about/` 과 `/about` 이 둘 다 열려 중복됨 | trailingSlash 미지정 | `trailingSlash: 'never'` 와 `build.format: 'file'` 을 함께 설정하고 내부 링크도 슬래시 없이 쓴다 |
| canonical·사이트맵이 예시 도메인으로 나옴 | 빌드 때 `PUBLIC_SITE_URL` 이 비어 있음 | CI의 환경변수와 로컬 `.env` 를 확인한다. 프로덕션 빌드에서 기본값이면 빌드를 실패시키는 가드를 두면 안전하다 |
| 배포 단계가 건너뛰어짐 | `HAS_CF_TOKEN` 이 false | `CLOUDFLARE_API_TOKEN` 이 Secrets에 있는지 확인한다 |
| `Authentication error` 류 실패 | 토큰 권한 부족 또는 계정 ID 불일치 | 토큰에 Workers 배포 권한이 있는지, 계정 ID가 같은 계정인지 확인한다 |
| 배포가 파일 개수 때문에 실패 | 버전당 파일 수 한도 초과 (무료 20,000개·유료 100,000개, 파일당 25 MiB — [Workers 한도](https://developers.cloudflare.com/workers/platform/limits/), 2026-11-29 확인) | 페이지 수를 줄이거나 불필요한 정적 파일을 정리한다. 한도는 바뀔 수 있으니 공식 문서를 확인한다 |
| 미리보기 주소가 검색에 노출됨 | 미리보기 빌드에 noindex 미적용 | 프로덕션이 아닐 때 전체 `noindex, nofollow` 를 내보내도록 한다 |

## ⑦ 비용

- Cloudflare Workers의 정적 자산 요청은 무료·무제한으로 안내되어 있고, 무료 플랜에서 걸리는 한도는 버전당 파일 수(20,000개)와 파일당 크기(25 MiB)입니다([정적 자산 과금·제한](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/), 2026-11-29 확인). Worker 스크립트가 먼저 실행되도록 지정한 경로는 Workers 요청 한도에 포함됩니다. 한도는 바뀔 수 있으니 적용 전에 확인하세요.
- 도메인을 직접 구입하면 연 단위 비용이 별도로 듭니다. `*.workers.dev` 주소만 쓰면 0원으로 시작할 수 있습니다.
- GitHub Actions는 public 저장소의 표준 러너가 무료이고, private 저장소는 플랜별 월 포함 사용량 안에서 쓸 수 있습니다([GitHub Actions 과금](https://docs.github.com/en/billing/concepts/product-billing/github-actions), 2026-11-29 확인). 하루 몇 번 짧게 빌드하는 수준이면 포함 사용량 안에서 운영하기 쉽습니다.

정기 실행이 필요하다면 [Cron 변환기](/tools/cron-kst)로 한국 시간을 UTC cron으로 바꿔 보세요.
