// Gemini REST 호출 최소 클라이언트. 스로틀 + 재시도 + 연속 429 중단 + 시간 예산.
// fetch / sleep / now 를 주입할 수 있어 테스트에서 실제 네트워크 없이 검증한다.

export class QuotaStop extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'QuotaStop';
  }
}

export interface GeminiOptions {
  apiKey?: string;
  model?: string;
  /** 분당 요청 수. 사용 중인 등급의 한도보다 낮게 잡는다. */
  rpm?: number;
  maxRetries?: number;
  maxConsecutive429?: number;
  /** 전체 실행 시간 상한(ms). */
  timeBudgetMs?: number;
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
}

export interface GenerateOptions {
  /** true 면 generationConfig.responseMimeType = "application/json". */
  json?: boolean;
  temperature?: number;
}

export interface GeminiClient {
  generate(prompt: string, opts?: GenerateOptions): Promise<string>;
  readonly model: string;
}

/** 응답 본문의 retryDelay("12s" 형태)나 Retry-After 헤더(초)를 밀리초로 바꾼다. */
export function parseRetryMs(headers: { get(name: string): string | null }, bodyText: string): number | undefined {
  const header = headers.get('retry-after');
  if (header && /^\d+$/.test(header)) return Number(header) * 1000;
  const m = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(bodyText);
  return m ? Math.ceil(Number(m[1]) * 1000) : undefined;
}

export function createGemini(options: GeminiOptions = {}): GeminiClient {
  const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY ?? '';
  const model = options.model ?? process.env.GEMINI_MODEL ?? 'YOUR_MODEL_NAME';
  const rpm = options.rpm ?? 8;
  const maxRetries = options.maxRetries ?? 4;
  const maxConsecutive429 = options.maxConsecutive429 ?? 3;
  const timeBudgetMs = options.timeBudgetMs ?? 20 * 60_000;
  const doFetch = options.fetch ?? fetch;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const now = options.now ?? (() => Date.now());

  const minIntervalMs = Math.ceil(60_000 / rpm);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const startedAt = now();
  let lastCallAt: number | undefined;
  let consecutive429 = 0;

  /** 오류 메시지에 키가 섞이지 않게 가리고 길이를 자른다. */
  const safe = (text: string) => {
    let t = text;
    if (apiKey) t = t.split(apiKey).join('[REDACTED]');
    return t.slice(0, 300);
  };

  async function generate(prompt: string, opts: GenerateOptions = {}): Promise<string> {
    if (!apiKey) throw new Error('GEMINI_API_KEY 가 설정되지 않았습니다');

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (now() - startedAt > timeBudgetMs) throw new QuotaStop('시간 예산 초과');
      if (consecutive429 >= maxConsecutive429) throw new QuotaStop('429 연속 발생, 오늘은 중단');

      // 스로틀: 직전 호출과의 간격을 보장한다.
      if (lastCallAt !== undefined) {
        const wait = lastCallAt + minIntervalMs - now();
        if (wait > 0) await sleep(wait);
      }
      if (now() - startedAt > timeBudgetMs) throw new QuotaStop('시간 예산 초과');
      lastCallAt = now();

      const generationConfig: Record<string, unknown> = { temperature: opts.temperature ?? 0.2 };
      if (opts.json) generationConfig.responseMimeType = 'application/json';

      const res = await doFetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 키는 URL 쿼리가 아니라 헤더로 보낸다. 로그에 URL이 남아도 키가 새지 않는다.
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig,
        }),
      });

      if (res.ok) {
        consecutive429 = 0;
        const json = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        return json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
      }

      const bodyText = await res.text();
      if (res.status === 429) {
        consecutive429++;
        const hinted = parseRetryMs(res.headers, bodyText);
        const backoff = Math.min(60_000, 2 ** attempt * 2_000); // 2s, 4s, 8s ...
        await sleep(Math.max(hinted ?? 0, backoff));
        continue;
      }
      if (res.status >= 500) {
        await sleep(Math.min(60_000, 2 ** attempt * 2_000));
        continue;
      }
      // 400/403/404 등은 재시도해도 소용없다. 본문에 키가 섞이지 않도록 가리고 길이를 자른다.
      throw new Error(`Gemini ${res.status}: ${safe(bodyText)}`);
    }
    throw new Error('재시도 횟수 초과');
  }

  return { generate, model };
}
