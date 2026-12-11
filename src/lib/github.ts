import { GH, products } from "./data";

export type RepoStatus = {
  repo: string;
  pushedAt: string | null;
  lastCommit: { sha: string; message: string; date: string } | null;
  ci: { conclusion: string | null; status: string; at: string; url: string } | null;
  releases: number | null;
  stars: number | null;
  url: string;
};
export type Snapshot = { checkedAt: string; repos: RepoStatus[]; source: "build" | "live"; error?: string };

const API = "https://api.github.com";

async function j(url: string, init?: RequestInit) {
  const r = await fetch(url, { ...init, headers: { Accept: "application/vnd.github+json", ...(init?.headers || {}) } });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText} for ${url.replace(API, "")}`);
  return r.json();
}

export async function fetchStatus(source: "build" | "live", init?: RequestInit): Promise<Snapshot> {
  const repos = await Promise.all(
    products.map(async (p) => {
      const base = `${API}/repos/${GH}/${p.repo}`;
      const [info, commits, runs, rel] = await Promise.all([
        j(base, init),
        j(`${base}/commits?per_page=1`, init),
        j(`${base}/actions/runs?per_page=1`, init),
        j(`${base}/releases?per_page=5`, init),
      ]);
      const c = commits?.[0];
      const run = runs?.workflow_runs?.[0];
      return {
        repo: p.repo,
        pushedAt: info.pushed_at ?? null,
        stars: info.stargazers_count ?? null,
        url: info.html_url,
        lastCommit: c ? { sha: c.sha.slice(0, 7), message: String(c.commit.message).split("\n")[0], date: c.commit.committer.date } : null,
        ci: run ? { conclusion: run.conclusion, status: run.status, at: run.updated_at, url: run.html_url } : null,
        releases: Array.isArray(rel) ? rel.length : null,
      } satisfies RepoStatus;
    }),
  );
  return { checkedAt: new Date().toISOString(), repos, source };
}

export async function buildSnapshot(): Promise<Snapshot | null> {
  try {
    const token = process.env.GITHUB_TOKEN;
    return await fetchStatus("build", { cache: "force-cache", headers: token ? { Authorization: `Bearer ${token}` } : {} });
  } catch (e) {
    console.warn("GitHub snapshot failed:", (e as Error).message);
    return null;
  }
}
