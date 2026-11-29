import { describe, expect, it, vi } from 'vitest';
import { createGemini, QuotaStop } from '../scripts/ai/gemini';

const KEY = 'TEST_KEY_PLACEHOLDER_123';

function ok(text: string): Response {
  return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }), { status: 200 });
}
function status(code: number, body = '', headers: Record<string, string> = {}): Response {
  return new Response(body, { status: code, headers });
}

function make(responses: Response[], extra: Record<string, unknown> = {}) {
  const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => {
    const r = responses.shift();
    if (!r) throw new Error('no more responses');
    return r;
  });
  const sleeps: number[] = [];
  let t = 0;
  const client = createGemini({
    apiKey: KEY,
    model: 'test-model',
    fetch: fetchMock as unknown as typeof fetch,
    sleep: async (ms) => {
      sleeps.push(ms);
      t += ms;
    },
    now: () => t,
    ...extra,
  });
  return { client, fetchMock, sleeps };
}

function bodyOf(fetchMock: ReturnType<typeof make>['fetchMock'], call = 0) {
  return JSON.parse(fetchMock.mock.calls[call][1]!.body as string);
}

describe('gemini client', () => {
  it('성공: 텍스트를 돌려주고 키는 헤더로만 보낸다', async () => {
    const { client, fetchMock } = make([ok('안녕')]);
    expect(await client.generate('hi')).toBe('안녕');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).not.toContain(KEY);
    expect(url).toContain('test-model');
    expect((init!.headers as Record<string, string>)['x-goog-api-key']).toBe(KEY);
  });

  it('json 옵션: responseMimeType 설정, 기본은 미설정', async () => {
    const a = make([ok('{}')]);
    await a.client.generate('hi', { json: true });
    expect(bodyOf(a.fetchMock).generationConfig.responseMimeType).toBe('application/json');
    const b = make([ok('x')]);
    await b.client.generate('hi');
    expect(bodyOf(b.fetchMock).generationConfig.responseMimeType).toBeUndefined();
  });

  it('429 한 번 후 성공: retryDelay 를 존중한다', async () => {
    const { client, fetchMock, sleeps } = make([status(429, '{"retryDelay": "12s"}'), ok('done')]);
    expect(await client.generate('hi')).toBe('done');
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(sleeps).toContain(12_000);
  });

  it('Retry-After 헤더를 존중한다', async () => {
    const { client, sleeps } = make([status(429, '', { 'retry-after': '30' }), ok('done')]);
    await client.generate('hi');
    expect(sleeps).toContain(30_000);
  });

  it('연속 429 3회면 QuotaStop', async () => {
    const { client, fetchMock } = make([status(429), status(429), status(429), ok('never')]);
    await expect(client.generate('hi')).rejects.toBeInstanceOf(QuotaStop);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('400 은 재시도 없이 던지고 키가 메시지에 없다', async () => {
    const { client, fetchMock } = make([status(400, `bad request key=${KEY} ${'x'.repeat(1000)}`)]);
    const err = (await client.generate('hi').catch((e) => e)) as Error;
    expect(err).toBeInstanceOf(Error);
    expect(err).not.toBeInstanceOf(QuotaStop);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(err.message).not.toContain(KEY);
    expect(err.message.length).toBeLessThan(400);
  });

  it('5xx 는 재시도한다', async () => {
    const { client, fetchMock } = make([status(503), ok('ok')]);
    expect(await client.generate('hi')).toBe('ok');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('시간 예산 초과면 QuotaStop', async () => {
    const { client } = make([ok('a'), ok('b')], { timeBudgetMs: 1000, rpm: 1 });
    await client.generate('1');
    await expect(client.generate('2')).rejects.toBeInstanceOf(QuotaStop);
  });

  it('RPM 스로틀: 두 번째 호출 전에 간격만큼 잔다', async () => {
    const { client, sleeps } = make([ok('a'), ok('b')], { rpm: 6 });
    await client.generate('1');
    await client.generate('2');
    expect(sleeps).toEqual([10_000]);
  });

  it('키가 없으면 호출 없이 실패', async () => {
    const fetchMock = vi.fn();
    const saved = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const c = createGemini({ fetch: fetchMock as unknown as typeof fetch });
      await expect(c.generate('x')).rejects.toThrow('GEMINI_API_KEY');
    } finally {
      if (saved !== undefined) process.env.GEMINI_API_KEY = saved;
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
