"use client";
import { useCallback, useEffect, useState } from "react";
import { fetchStatus, type Snapshot } from "@/lib/github";
import { products } from "@/lib/data";
import { IRefresh, IGithub, IExternal } from "./Icons";

const agoRaw = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now"; if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`; return `${Math.round(s / 86400)} d ago`;
};
const fmtRaw = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" });

function ciBadge(ci: Snapshot["repos"][number]["ci"]) {
  if (!ci) return <span className="badge"><span className="dot grey" />No runs</span>;
  if (ci.status !== "completed") return <span className="badge"><span className="dot amber" style={{ animation: "pulse 1.4s infinite" }} />Running</span>;
  if (ci.conclusion === "success") return <span className="badge"><span className="dot" />Passing</span>;
  return <span className="badge"><span className="dot red" />{ci.conclusion ?? "Failed"}</span>;
}

export default function GitHubLive({ snapshot }: { snapshot: Snapshot | null }) {
  const [data, setData] = useState<Snapshot | null>(snapshot);
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const [err, setErr] = useState("");
  const [, tick] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const ago = (iso: string) => (mounted ? agoRaw(iso) : "");
  const fmt = (iso: string) => (mounted ? fmtRaw(iso) : iso.slice(0, 16).replace("T", " ") + " UTC");
  // The live fetch costs ~20 GitHub API calls per visitor and anonymous calls are
  // limited per IP, so a fresh result is reused for 15 minutes within the session.
  const refresh = useCallback(async (force = false) => {
    const KEY = "gh-live-v1", TTL = 15 * 60 * 1000;
    if (!force) {
      try {
        const c = JSON.parse(sessionStorage.getItem(KEY) || "null") as { at: number; data: Snapshot } | null;
        if (c && Date.now() - c.at < TTL) { setData(c.data); return; }
      } catch { /* ignore unavailable storage */ }
    }
    setState("loading");
    try {
      const s = await fetchStatus("live", { cache: "no-store" });
      setData(s); setState("idle");
      try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: s })); } catch { /* ignore */ }
    }
    catch (e) { setErr((e as Error).message); setState("error"); }
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { refresh(); io.disconnect(); } }, { rootMargin: "200px" });
    const el = document.getElementById("github"); if (el) io.observe(el);
    const t = setInterval(() => tick((n) => n + 1), 30000);
    return () => { io.disconnect(); clearInterval(t); };
  }, [refresh]);

  return (
    <section id="github" className="section" aria-labelledby="gh-title">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">07 · GitHub</span>
          <h2 id="gh-title" className="t-h2">Live engineering status.</h2>
          <p className="t-lead">Read directly from the public GitHub API when you open this section. Nothing here is typed in by hand.</p>
        </div>

        <div className="gh-bar reveal">
          <div className="t-small" aria-live="polite">
            {data ? <>Last checked <b style={{ color: "var(--text)" }}>{fmt(data.checkedAt)}</b> {mounted && `(${ago(data.checkedAt)})`} · source: {data.source === "live" ? "GitHub API, live" : "build-time snapshot"}</> : "No data yet."}
            {state === "error" && <span className="err"> · Live refresh failed ({err}). {data ? "Showing the last snapshot." : ""}</span>}
          </div>
          <button className="btn btn-sm" onClick={() => refresh(true)} disabled={state === "loading"}><IRefresh size={15} className={state === "loading" ? "spin" : ""} />{state === "loading" ? "Checking…" : "Check now"}</button>
        </div>

        <div className="gh-grid">
          {products.map((p) => {
            const r = data?.repos.find((x) => x.repo === p.repo);
            return (
              <article key={p.id} className="card gh-card reveal" style={{ ["--acc" as string]: p.accent }}>
                <header><IGithub size={16} /><a href={`https://github.com/dineshbolla9/${p.repo}`} target="_blank" rel="noopener noreferrer" className="mono gh-name">{p.repo}</a></header>
                <dl>
                  <div><dt>Tests (CI)</dt><dd>{r ? <a href={r.ci?.url} target="_blank" rel="noopener noreferrer" className="nolink">{ciBadge(r.ci)}</a> : "–"}{r?.ci && <small>{ago(r.ci.at)}</small>}</dd></div>
                  <div><dt>Latest commit</dt><dd className="gh-commit">{r?.lastCommit ? <><span className="mono">{r.lastCommit.sha}</span> {r.lastCommit.message}<small>{ago(r.lastCommit.date)}</small></> : "–"}</dd></div>
                  <div><dt>Releases</dt><dd>{r ? (r.releases ? `${r.releases} tagged` : "No tagged releases yet") : "–"}</dd></div>
                  <div><dt>Deployment</dt><dd><span className="badge"><span className="dot grey" />Not deployed · runs locally / Docker</span></dd></div>
                  <div><dt>Repository activity</dt><dd>{r?.pushedAt ? `Last push ${ago(r.pushedAt)}` : "–"}</dd></div>
                </dl>
              </article>
            );
          })}
        </div>
        <p className="t-micro reveal" style={{ marginTop: 14 }}>
          Unauthenticated GitHub API, limited to 60 requests an hour per visitor. Deployment status is stated, not monitored, because no product is hosted yet. <a href="https://github.com/dineshbolla9?tab=repositories" target="_blank" rel="noopener noreferrer">All repositories <IExternal size={12} /></a>
        </p>
      </div>
      <style>{`
        .gh-bar{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:16px;padding:12px 16px;border:1px solid var(--line);border-radius:14px;background:var(--panel)}
        .spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
        .gh-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
        .gh-card{padding:20px;border-top:2px solid var(--acc)}
        .gh-card header{display:flex;align-items:center;gap:9px;margin-bottom:12px}
        .gh-name{font-size:13.5px;text-decoration:none;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .gh-name:hover{text-decoration:underline}
        .gh-card dl{margin:0;display:grid}
        .gh-card dl div{padding:10px 0;border-top:1px solid var(--line)}
        .gh-card dt{font-size:11.5px;font-family:var(--font-mono);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:5px}
        .gh-card dd{margin:0;font-size:14px;color:var(--text2);display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}
        .gh-card small{color:var(--muted);font-size:12.5px}
        .gh-commit{display:block!important;line-height:1.45}
        .gh-commit small{display:block;margin-top:3px}
        .nolink{text-decoration:none}
        @media (max-width:980px){.gh-grid{grid-template-columns:1fr}}
      `}</style>
    </section>
  );
}
