"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { architectures, products, type ProductId } from "@/lib/data";

type Status = "yes" | "dev" | "no";
const concerns: Record<ProductId, { k: string; v: string; s: Status }[]> = {
  itsi: [
    { k: "Frontend", v: "Streamlit dashboard · Next.js web app (commercial branch)", s: "yes" },
    { k: "API layer", v: "FastAPI service for the multi-tenant version", s: "dev" },
    { k: "Database", v: "DuckDB warehouse · PostgreSQL for the web service", s: "yes" },
    { k: "Data pipeline", v: "Python ingestion + dbt staging → marts, incremental", s: "yes" },
    { k: "AI / ML", v: "Not used: KPIs and rule-based recommendations", s: "no" },
    { k: "Infrastructure", v: "Docker Compose · Caddy HTTPS deploy kit (not deployed)", s: "dev" },
    { k: "Monitoring", v: "meta.load_log: rows read, loaded, quarantined, duplicate per run", s: "yes" },
    { k: "Security", v: "Parameterised, injection-tested queries · accounts, roles, API keys, audit log (in development)", s: "dev" },
  ],
  dq: [
    { k: "Frontend", v: "Streamlit interface · Next.js web app (runs locally)", s: "yes" },
    { k: "API layer", v: "FastAPI upload endpoints · web product API with accounts and roles", s: "yes" },
    { k: "Database", v: "SQLite run history · PostgreSQL in the web product", s: "yes" },
    { k: "Data pipeline", v: "CLI and batch manifests; exit code 2 fails a CI pipeline", s: "yes" },
    { k: "AI / ML", v: "Not used: statistical profiling (IQR outliers), not ML", s: "no" },
    { k: "Infrastructure", v: "Docker image and Compose", s: "yes" },
    { k: "Monitoring", v: "Structured JSON logs · score history · regression check", s: "yes" },
    { k: "Security", v: "Read-only originals · tenant isolation and audit log in the web product · no independent audit", s: "dev" },
  ],
  tc: [
    { k: "Frontend", v: "Streamlit review UI · Next.js multi-tenant app", s: "yes" },
    { k: "API layer", v: "FastAPI prediction and product APIs, plus a CLI", s: "yes" },
    { k: "Database", v: "PostgreSQL with Alembic migrations · MLflow tracking store", s: "yes" },
    { k: "Data pipeline", v: "prepare → train → evaluate CLI, reproduced in CI", s: "yes" },
    { k: "AI / ML", v: "TF-IDF + logistic regression (selected) · MiniLM embeddings and fine-tune", s: "yes" },
    { k: "Infrastructure", v: "Docker Compose · Caddy HTTPS deploy kit (not deployed)", s: "dev" },
    { k: "Monitoring", v: "MLflow experiments · append-only audit log", s: "yes" },
    { k: "Security", v: "Argon2, revocable sessions, CSRF, tenant isolation, hashed API keys, rate limits", s: "dev" },
  ],
};
const sLabel: Record<Status, string> = { yes: "Implemented", dev: "In development / partial", no: "Not used" };

export default function ArchitectureExplorer({ fixed }: { fixed?: ProductId } = {}) {
  const [pid, setPid] = useState<ProductId>(fixed ?? "itsi");
  const arch = architectures.find((a) => a.product === pid)!;
  const [sel, setSel] = useState(arch.nodes[0].id);
  const boxRef = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<{ d: string; a: string; b: string }[]>([]);
  const [wide, setWide] = useState(true);

  useEffect(() => {
    if (fixed) return;
    const on = (e: Event) => { const id = (e as CustomEvent).detail as ProductId; setPid(id); };
    window.addEventListener("select-arch", on);
    return () => window.removeEventListener("select-arch", on);
  }, [fixed]);
  useEffect(() => { setSel(arch.nodes[0].id); }, [pid]); // eslint-disable-line

  useLayoutEffect(() => {
    const box = boxRef.current; if (!box) return;
    const calc = () => {
      const isWide = window.innerWidth > 900; setWide(isWide);
      if (!isWide) { setPaths([]); return; }
      const br = box.getBoundingClientRect();
      const r = (id: string) => box.querySelector<HTMLElement>(`[data-node="${id}"]`)?.getBoundingClientRect();
      setPaths(arch.edges.flatMap(([a, b]) => {
        const ra = r(a), rb = r(b); if (!ra || !rb) return [];
        const back = rb.left < ra.left + 5;
        if (back) { // loop back (re-validation)
          const x1 = ra.left + ra.width / 2 - br.left, y1 = ra.bottom - br.top, x2 = rb.left + rb.width / 2 - br.left, y2 = rb.bottom - br.top;
          return [{ a, b, d: `M${x1},${y1} C${x1},${y1 + 40} ${x2},${y2 + 40} ${x2},${y2}` }];
        }
        const sameCol = Math.abs(rb.left - ra.left) < 5;
        if (sameCol) { const x = ra.left + ra.width / 2 - br.left; return [{ a, b, d: `M${x},${ra.bottom - br.top} L${x},${rb.top - br.top}` }]; }
        const x1 = ra.right - br.left, y1 = ra.top + ra.height / 2 - br.top, x2 = rb.left - br.left, y2 = rb.top + rb.height / 2 - br.top, mx = (x1 + x2) / 2;
        return [{ a, b, d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}` }];
      }));
    };
    calc();
    const ro = new ResizeObserver(calc); ro.observe(box);
    return () => ro.disconnect();
  }, [arch]);

  const node = arch.nodes.find((n) => n.id === sel) ?? arch.nodes[0];
  const ups = arch.edges.filter(([, b]) => b === node.id).map(([a]) => arch.nodes.find((n) => n.id === a)!);
  const downs = arch.edges.filter(([a]) => a === node.id).map(([, b]) => arch.nodes.find((n) => n.id === b)!);
  const linked = new Set([node.id, ...ups.map((n) => n.id), ...downs.map((n) => n.id)]);
  const prod = products.find((p) => p.id === pid)!;

  return (
    <section id="architecture" className="section bg-band-blue" aria-labelledby="arch-title">
      <div className="wrap" style={{ ["--acc" as string]: prod.accent }}>
        <div className="sec-head reveal">
          <span className="eyebrow">{fixed ? "Architecture" : "04 · Architecture"}</span>
          <h2 id="arch-title" className="t-h2">{fixed ? "How the system is built." : "Explore how each system is built."}</h2>
          <p className="t-lead">Drawn from {fixed ? "the" : "each"} repository&apos;s architecture document. Select a component to see what it does, what feeds it and what it feeds.</p>
        </div>
        {!fixed && (
          <div className="tabs reveal" role="tablist" aria-label="Product architecture" style={{ marginBottom: 18 }}>
            {products.map((p) => <button key={p.id} role="tab" className="tab" aria-selected={pid === p.id} onClick={() => setPid(p.id)}>{p.name}</button>)}
          </div>
        )}

        <div className="arch-grid reveal">
          <div className="card arch-canvas" ref={boxRef}>
            <svg className="arch-svg" aria-hidden>
              {paths.map((p) => { const on = linked.has(p.a) && linked.has(p.b) && (p.a === node.id || p.b === node.id); return (
                <path key={p.a + p.b} d={p.d} fill="none" stroke={on ? "var(--acc)" : "var(--line2)"} strokeWidth={on ? 2 : 1.2} className={on ? "flow" : ""} />
              ); })}
            </svg>
            <div className="arch-cols" style={{ gridTemplateColumns: wide ? `repeat(${arch.layers.length}, 1fr)` : "1fr" }}>
              {arch.layers.map((layer) => (
                <div key={layer} className="arch-col">
                  <div className="arch-layer mono">{layer}</div>
                  <div className="arch-nodes">
                  {arch.nodes.filter((n) => n.layer === layer).map((n) => (
                    <button key={n.id} data-node={n.id} className="arch-node" aria-pressed={sel === n.id} data-linked={linked.has(n.id) && sel !== n.id ? "" : undefined} onClick={() => setSel(n.id)}>
                      <span>{n.label}</span>
                      <small>{n.tech.slice(0, 2).join(" · ")}</small>
                    </button>
                  ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <aside className="card card-pad arch-detail" aria-live="polite">
            <span className="t-micro mono" style={{ color: "var(--acc)" }}>{node.layer.toUpperCase()}</span>
            <h3 className="t-h3" style={{ margin: "6px 0 10px" }}>{node.label}</h3>
            <p className="t-body" style={{ margin: "0 0 16px" }}>{node.desc}</p>
            <div className="stack" style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>{node.tech.map((t) => <span key={t} className="tag">{t}</span>)}</div>
            {ups.length > 0 && <div className="io"><span className="t-micro mono">RECEIVES FROM</span>{ups.map((u) => <button key={u.id} className="chip" onClick={() => setSel(u.id)}>← {u.label}</button>)}</div>}
            {downs.length > 0 && <div className="io"><span className="t-micro mono">SENDS TO</span>{downs.map((u) => <button key={u.id} className="chip" onClick={() => setSel(u.id)}>{u.label} →</button>)}</div>}
          </aside>
        </div>

        <div className="card concerns reveal">
          <div className="concerns-head"><h3 className="t-h4" style={{ margin: 0 }}>{prod.name}: system concerns</h3>
            <span className="legend">{(["yes", "dev", "no"] as Status[]).map((s) => <span key={s}><span className={`dot ${s === "dev" ? "amber" : s === "no" ? "grey" : ""}`} />{sLabel[s]}</span>)}</span></div>
          <dl>{concerns[pid].map((c) => (
            <div key={c.k}><dt><span className={`dot ${c.s === "dev" ? "amber" : c.s === "no" ? "grey" : ""}`} title={sLabel[c.s]} />{c.k}</dt><dd>{c.v}</dd></div>
          ))}</dl>
        </div>
      </div>
      <style>{`
        .arch-grid{display:grid;grid-template-columns:1fr 330px;gap:18px}
        .arch-canvas{position:relative;padding:22px;overflow:hidden;background-image:radial-gradient(var(--line) 1px,transparent 1px);background-size:22px 22px}
        .arch-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
        .arch-cols{position:relative;display:grid;gap:28px}
        .arch-col{display:flex;flex-direction:column;gap:12px}.arch-nodes{flex:1;display:flex;flex-direction:column;gap:14px;justify-content:center}
        .arch-layer{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);text-align:center;margin-bottom:2px}
        .arch-node{font:inherit;text-align:left;cursor:pointer;padding:12px 13px;border-radius:12px;border:1px solid var(--line2);background:var(--panel);color:var(--text);display:grid;gap:3px;transition:border-color .2s,box-shadow .2s,transform .2s var(--ease)}
        .arch-node span{font-size:14px;font-weight:580;line-height:1.3}
        .arch-node small{font-size:11.5px;color:var(--muted);font-family:var(--font-mono)}
        .arch-node:hover{transform:translateY(-1px);border-color:var(--acc)}
        .arch-node[aria-pressed="true"]{border-color:var(--acc);box-shadow:0 0 0 3px color-mix(in srgb,var(--acc) 22%,transparent);background:color-mix(in srgb,var(--acc) 9%,var(--panel))}
        .arch-node[data-linked]{border-color:color-mix(in srgb,var(--acc) 55%,var(--line2))}
        .arch-detail{align-self:start;position:sticky;top:84px}
        .io{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px}
        .io .t-micro{width:100%}
        .flow{stroke-dasharray:5 5;animation:dash 1.2s linear infinite}
        @keyframes dash{to{stroke-dashoffset:-20}}
        .concerns{margin-top:18px;padding:22px}
        .concerns-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:12px}
        .legend{display:flex;flex-wrap:wrap;gap:14px;font-size:12.5px;color:var(--muted)}
        .legend span{display:inline-flex;align-items:center;gap:7px}
        .concerns dl{margin:0;display:grid;grid-template-columns:repeat(2,1fr);gap:0 28px}
        .concerns dl div{display:grid;grid-template-columns:150px 1fr;gap:12px;padding:11px 0;border-top:1px solid var(--line)}
        .concerns dt{display:flex;align-items:center;gap:9px;font-weight:560;font-size:14.5px}
        .concerns dd{margin:0;color:var(--text2);font-size:14.5px}
        @media (max-width:900px){.arch-grid{grid-template-columns:1fr}.arch-detail{position:static}.concerns dl{grid-template-columns:1fr}.arch-nodes{flex-direction:row;flex-wrap:wrap;justify-content:flex-start}.arch-layer{width:100%;text-align:left}.arch-node{flex:1 1 180px}}
        @media (max-width:520px){.concerns dl div{grid-template-columns:1fr;gap:4px}}
      `}</style>
    </section>
  );
}
