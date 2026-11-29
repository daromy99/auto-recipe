// 배포 전에 Worker 의 /api/stats 를 받아 src/data/popularity.json 을 갱신한다.
// 어떤 실패든 기존 파일을 그대로 두고 경고만 남긴 채 exit 0 (배포를 막지 않는다).
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parsePopularity } from '../src/lib/popularity';

const OUT = join(process.cwd(), 'src/data/popularity.json');

export async function fetchPopularity(baseUrl: string | undefined, doFetch: typeof fetch = fetch) {
  if (!baseUrl) return { ok: false as const, reason: 'PUBLIC_SITE_URL 이 없습니다' };
  try {
    const res = await doFetch(new URL('/api/stats', baseUrl), { signal: AbortSignal.timeout(10_000), headers: { accept: 'application/json' } });
    if (!res.ok) return { ok: false as const, reason: `HTTP ${res.status}` };
    const parsed = parsePopularity(await res.json());
    if (!parsed) return { ok: false as const, reason: '응답 형식이 올바르지 않습니다' };
    return { ok: true as const, data: parsed };
  } catch (e) {
    return { ok: false as const, reason: (e as Error).message.slice(0, 120) };
  }
}

async function main() {
  const r = await fetchPopularity(process.env.PUBLIC_SITE_URL);
  if (!r.ok) {
    console.warn(`::warning::인기 집계를 가져오지 못해 기존 popularity.json 을 유지합니다 (${r.reason})`);
    return;
  }
  writeFileSync(OUT, `${JSON.stringify(r.data, null, 2)}\n`);
  console.log(`popularity.json 갱신: ${Object.keys(r.data.up).length}개 레시피`);
}

if (process.argv[1] && /fetch-popularity\.ts$/.test(process.argv[1].replaceAll('\\', '/'))) {
  main().catch((e) => {
    console.warn(`::warning::인기 집계 갱신 중 오류, 기존 파일 유지 (${(e as Error).message})`);
  });
}
