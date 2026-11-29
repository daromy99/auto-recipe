// 최소 GitHub REST 클라이언트. fetch 를 주입할 수 있어 테스트에서 네트워크를 쓰지 않는다.

export interface GhIssue {
  number: number;
  title: string;
  body: string | null;
  labels: string[];
  createdAt?: string;
}

export interface GitHubOptions {
  repo: string; // "소유자/저장소"
  token: string;
  fetch?: typeof fetch;
  maxPages?: number;
}

/** 이슈 본문 안의 `<!-- recipe:slug -->` 마커에서 slug 를 뽑는다. */
export function parseRecipeMarker(body: string | null | undefined): string | null {
  const m = /<!--\s*recipe:([a-z0-9-]{1,80})\s*-->/.exec(body ?? '');
  return m ? m[1] : null;
}

export function createGitHub(opts: GitHubOptions) {
  const doFetch = opts.fetch ?? fetch;
  const base = `https://api.github.com/repos/${opts.repo}`;
  const headers = {
    authorization: `Bearer ${opts.token}`,
    accept: 'application/vnd.github+json',
    'user-agent': 'auto-recipe-self-heal',
    'x-github-api-version': '2022-11-28',
  };

  /** 열린 이슈 중 라벨이 붙은 것(PR 제외)을 페이지를 넘기며 모두 가져온다. */
  async function listOpenIssues(label: string): Promise<GhIssue[]> {
    const out: GhIssue[] = [];
    for (let page = 1; page <= (opts.maxPages ?? 10); page++) {
      const url = `${base}/issues?state=open&labels=${encodeURIComponent(label)}&per_page=100&page=${page}`;
      const res = await doFetch(url, { headers });
      if (!res.ok) throw new Error(`GitHub 이슈 목록 조회 실패: HTTP ${res.status}`);
      const items = (await res.json()) as {
        number: number;
        title: string;
        body: string | null;
        created_at?: string;
        labels?: ({ name?: string } | string)[];
        pull_request?: unknown;
      }[];
      for (const it of items) {
        if (it.pull_request) continue;
        out.push({
          number: it.number,
          title: it.title,
          body: it.body,
          createdAt: it.created_at,
          labels: (it.labels ?? []).map((l) => (typeof l === 'string' ? l : (l.name ?? ''))),
        });
      }
      if (items.length < 100) break;
    }
    return out;
  }

  async function comment(issueNumber: number, body: string): Promise<void> {
    const res = await doFetch(`${base}/issues/${issueNumber}/comments`, {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ body }),
    });
    if (!res.ok) throw new Error(`GitHub 댓글 등록 실패: HTTP ${res.status}`);
  }

  return { listOpenIssues, comment };
}
