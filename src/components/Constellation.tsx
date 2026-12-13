"use client";
import { useEffect, useMemo, useState } from "react";
import { categories, tech, products, type Cat, type ProductId } from "@/lib/data";
import { selectProduct } from "@/lib/ui";

const W = 1000, H = 660, CX = 500, CY = 330;
const PPOS: Record<ProductId, { x: number; y: number }> = { itsi: { x: CX - 92, y: CY - 52 }, dq: { x: CX + 92, y: CY - 52 }, tc: { x: CX, y: CY + 78 } };

export default function Constellation() {
  const [sel, setSel] = useState<string | null>("fastapi");
  const [hover, setHover] = useState<string | null>(null);
  const [cat, setCat] = useState<Cat | null>(null);
  const [view, setView] = useState<"graph" | "list">("graph");

  useEffect(() => {
    if (window.innerWidth < 760) setView("list");
    const on = (e: Event) => { setSel((e as CustomEvent).detail); setCat(null); };
    window.addEventListener("select-tech", on);
    return () => window.removeEventListener("select-tech", on);
  }, []);

  const layout = useMemo(() => {
    const pos: Record<string, { x: number; y: number; cx: number; cy: number }> = {};
    const hubs: Record<string, { x: number; y: number; a: number }> = {};
    categories.forEach((c, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / categories.length;
      const hx = CX + Math.cos(a) * 395, hy = CY + Math.sin(a) * 255;
      hubs[c.id] = { x: hx, y: hy, a };
      const items = tech.filter((t) => t.cat === c.id);
      items.forEach((t, j) => {
        const spread = 0.42, off = items.length > 1 ? -spread / 2 + (j * spread) / (items.length - 1) : 0;
        const r = 0.78 + (j % 2) * 0.1;
        pos[t.id] = { x: CX + Math.cos(a + off) * 395 * r, y: CY + Math.sin(a + off) * 255 * r, cx: hx, cy: hy };
      });
    });
    return { pos, hubs };
  }, []);

  const focus = hover ?? sel;
  const ft = tech.find((t) => t.id === focus);
  const selected = tech.find((t) => t.id === sel);
  const visible = (t: { cat: Cat }) => !cat || t.cat === cat;
  const catColor = (c: Cat) => categories.find((x) => x.id === c)!.hue;
  const pname = (id: ProductId) => products.find((p) => p.id === id)!.name;

  const keyAct = (id: string) => (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSel(id); } };

  return (
    <section id="technology" className="section bg-band-violet" aria-labelledby="tech-title">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">02 · Technology</span>
          <h2 id="tech-title" className="t-h2">The technologies behind the work.</h2>
          <p className="t-lead">Every technology here is used in at least one of the three products. Pick one to see where, and why.</p>
        </div>
        <div className="const-bar reveal">
          <div className="const-cats" role="group" aria-label="Filter by category">
            <button className="chip" aria-pressed={cat === null} onClick={() => setCat(null)}>All</button>
            {categories.map((c) => (
              <button key={c.id} className="chip" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}>
                <span style={{ width: 7, height: 7, borderRadius: 9, background: c.hue }} />{c.label}
              </button>
            ))}
          </div>
          <div className="tabs" role="tablist" aria-label="View">
            <button className="tab" role="tab" aria-selected={view === "graph"} onClick={() => setView("graph")}>Graph</button>
            <button className="tab" role="tab" aria-selected={view === "list"} onClick={() => setView("list")}>List</button>
          </div>
        </div>

        <div className="const-grid reveal">
          {view === "graph" ? (
            <div className="card const-svg-wrap">
              <svg viewBox={`-70 0 ${W + 140} ${H}`} className="const-svg" role="group" aria-label="Technology constellation. Use Tab to move between technologies and Enter to select.">
                <defs>
                  <radialGradient id="cg"><stop offset="0" stopColor="var(--c-blue)" stopOpacity=".18" /><stop offset="1" stopColor="var(--c-blue)" stopOpacity="0" /></radialGradient>
                </defs>
                <circle cx={CX} cy={CY} r="190" fill="url(#cg)" />
                <ellipse cx={CX} cy={CY} rx="395" ry="255" fill="none" stroke="var(--line)" strokeDasharray="2 6" />
                {/* tech → hub */}
                {tech.map((t) => { const p = layout.pos[t.id]; return <line key={"h" + t.id} x1={p.x} y1={p.y} x2={p.cx} y2={p.cy} stroke={catColor(t.cat)} strokeOpacity={visible(t) ? 0.25 : 0.05} />; })}
                {/* focused tech → products */}
                {ft && ft.used.map((u) => { const p = layout.pos[ft.id]; return <line key={"u" + u} x1={p.x} y1={p.y} x2={PPOS[u].x} y2={PPOS[u].y} stroke={catColor(ft.cat)} strokeWidth="1.6" strokeOpacity=".85" className="flow" />; })}
                {/* product cores */}
                {products.map((p) => {
                  const on = !!ft?.used.includes(p.id);
                  return (
                    <g key={p.id} transform={`translate(${PPOS[p.id].x} ${PPOS[p.id].y})`} className="pcore" role="button" tabIndex={0} aria-label={`${p.name}: show in products`} onClick={() => { selectProduct(p.id); document.getElementById("products")?.scrollIntoView(); }} onKeyDown={(e) => { if (e.key === "Enter") { selectProduct(p.id); document.getElementById("products")?.scrollIntoView(); } }}>
                      <circle r="44" fill="var(--panel)" stroke={on ? p.accent : "var(--line2)"} strokeWidth={on ? 2 : 1} />
                      <text textAnchor="middle" y="-2" className="pc-a" fill={p.accent}>{p.short}</text>
                      <text textAnchor="middle" y="16" className="pc-b">{p.name.split(" ").slice(-1)[0]}</text>
                    </g>
                  );
                })}
                {/* hubs */}
                {categories.map((c) => { const h = layout.hubs[c.id]; const right = Math.cos(h.a) > 0.2, left = Math.cos(h.a) < -0.2; return (
                  <g key={c.id} opacity={!cat || cat === c.id ? 1 : 0.25}>
                    <circle cx={h.x} cy={h.y} r="6" fill={c.hue} />
                    <text x={h.x + (right ? 12 : left ? -12 : 0)} y={h.y + (right || left ? 4 : h.y < CY ? -14 : 22)} textAnchor={right ? "start" : left ? "end" : "middle"} className="hub-t">{c.label}</text>
                  </g>
                ); })}
                {/* tech nodes */}
                {tech.map((t) => {
                  const p = layout.pos[t.id], on = focus === t.id, dim = !visible(t);
                  return (
                    <g key={t.id} transform={`translate(${p.x} ${p.y})`} role="button" tabIndex={dim ? -1 : 0} aria-pressed={sel === t.id} aria-label={`${t.name}, used in ${t.used.map(pname).join(", ")}`}
                      className="tnode" opacity={dim ? 0.15 : 1}
                      onMouseEnter={() => setHover(t.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(t.id)} onBlur={() => setHover(null)}
                      onClick={() => setSel(t.id)} onKeyDown={keyAct(t.id)}>
                      <circle r={on ? 9 : 5.5} fill={on ? catColor(t.cat) : "var(--panel)"} stroke={catColor(t.cat)} strokeWidth="2" />
                      {(on || sel === t.id) && <text y="-15" textAnchor="middle" className="tn-t">{t.name}</text>}
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : (
            <div className="card card-pad const-list">
              {categories.filter((c) => !cat || c.id === cat).map((c) => (
                <div key={c.id}>
                  <h3 className="t-h4" style={{ margin: "0 0 10px", display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: 9, background: c.hue }} />{c.label}</h3>
                  <ul>{tech.filter((t) => t.cat === c.id).map((t) => (
                    <li key={t.id}><button className="chip" aria-pressed={sel === t.id} onClick={() => setSel(t.id)}>{t.name}</button></li>
                  ))}</ul>
                </div>
              ))}
            </div>
          )}

          <aside className="card card-pad const-detail" aria-live="polite">
            {selected ? (
              <>
                <span className="t-micro mono" style={{ color: catColor(selected.cat) }}>{categories.find((c) => c.id === selected.cat)!.label}</span>
                <h3 className="t-h3" style={{ margin: "8px 0 10px" }}>{selected.name}</h3>
                <p className="t-body" style={{ margin: "0 0 18px" }}>{selected.note}</p>
                <div className="t-micro mono" style={{ marginBottom: 8 }}>USED IN</div>
                <div style={{ display: "grid", gap: 8 }}>
                  {selected.used.map((u) => { const p = products.find((x) => x.id === u)!; return (
                    <a key={u} href="#products" className="used-row" onClick={() => selectProduct(u)}>
                      <span style={{ width: 8, height: 8, borderRadius: 9, background: p.accent }} />{p.name}<span className="t-micro" style={{ marginLeft: "auto" }}>view →</span>
                    </a>
                  ); })}
                </div>
              </>
            ) : <p className="t-body">Select a technology.</p>}
            <p className="t-micro" style={{ marginTop: 20 }}>{tech.length} technologies · {categories.length} groups · all verified against the repositories</p>
          </aside>
        </div>
      </div>
      <style>{`
        .const-bar{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;margin-bottom:18px}
        .const-cats{display:flex;flex-wrap:wrap;gap:8px}
        .const-grid{display:grid;grid-template-columns:1fr 320px;gap:18px}
        .const-svg-wrap{padding:8px;overflow:hidden}
        .const-svg{width:100%;height:auto;display:block}
        .tnode,.pcore{cursor:pointer;outline:none}
        .tnode:focus-visible circle,.pcore:focus-visible circle{stroke:var(--focus);stroke-width:3}
        .tnode circle{transition:r .2s var(--ease)}
        .hub-t{font-size:14px;font-weight:600;fill:var(--text2)}
        .tn-t{font-size:13px;font-weight:600;fill:var(--text);paint-order:stroke;stroke:var(--panel);stroke-width:5px}
        .pc-a{font-family:var(--font-mono);font-size:16px;font-weight:700}
        .pc-b{font-size:11px;fill:var(--muted)}
        .flow{stroke-dasharray:5 5;animation:dash 1.2s linear infinite}
        @keyframes dash{to{stroke-dashoffset:-20}}
        .const-detail{align-self:start;position:sticky;top:84px}
        .used-row{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;text-decoration:none;background:var(--panel2);font-size:14.5px;transition:border-color .2s}
        .used-row:hover{border-color:var(--line2)}
        .const-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:22px}
        .const-list ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
        @media (max-width:980px){.const-grid{grid-template-columns:1fr}.const-detail{position:static}}
      `}</style>
    </section>
  );
}
