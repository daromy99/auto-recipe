// Worker 런타임 타입 최소 정의. @cloudflare/workers-types 를 추가하지 않고 쓰는 부분만 적는다.

export interface KVLike {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  list(options?: { prefix?: string; cursor?: string; limit?: number }): Promise<{
    keys: { name: string }[];
    list_complete: boolean;
    cursor?: string;
  }>;
}

export interface RateLimiterLike {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface AssetsLike {
  fetch(input: Request | string | URL): Promise<Response>;
}

export interface Env {
  ASSETS: AssetsLike;
  FEEDBACK_KV: KVLike;
  FEEDBACK_LIMITER?: RateLimiterLike;
  /** "소유자/저장소". 플레이스홀더 OWNER/REPO 이면 미설정으로 본다. */
  GITHUB_REPO?: string;
  /** fine-grained PAT (Issues: Read and write, 저장소 한 곳). Secret. */
  GITHUB_TOKEN?: string;
  /** IP 해시에 섞는 선택 값. Secret. */
  FEEDBACK_SALT?: string;
}
