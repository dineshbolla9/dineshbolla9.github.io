"use client";
import { useCallback, useEffect, useState } from "react";
import { products, filters, type Filter, type ProductId } from "@/lib/data";
import { ItsiDemo, DqDemo, TcDemo, demoStyles } from "./Demos";
import Lightbox from "./Lightbox";
import { IGithub, IDoc, ITerminal, IExternal, ICheck } from "./Icons";
import { selectArch } from "@/lib/ui";

const TABS = ["Overview", "Capabilities", "Results", "Screenshots", "Run & docs", "Limitations"] as const;
type Tab = (typeof TABS)[number];

export default function Products() {
  const [f, setF] = useState<Filter | null>(null);
  const [sel, setSel] = useState<ProductId>("itsi");
  const [tab, setTab] = useState<Tab>("Overview");
  const [lb, setLb] = useState<number | null>(null);

  useEffect(() => {
    const on = (e: Event) => { setSel((e as CustomEvent).detail); setF(null); };
    window.addEventListener("select-product", on);
    return () => window.removeEventListener("select-product", on);
  }, []);

  const list = products.filter((p) => !f || p.tags.includes(f));
  useEffect(() => { if (list.length && !list.find((p) => p.id === sel)) setSel(list[0].id); }, [f]); // eslint-disable-line
  const p = products.find((x) => x.id === sel)!;
  const closeLb = useCallback(() => setLb(null), []);

  return (
    <section id="products" className="section" aria-labelledby="prod-title">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">03 · Products</span>
          <h2 id="prod-title" className="t-h2">Three products. Real code, real data, real tests.</h2>
          <p className="t-lead">Each one is a working system with CI on GitHub. Screenshots are from the running apps; every number comes from the repository.</p>
        </div>

        <div className="pfilters reveal" role="group" aria-label="Filter products">
          <button className="chip" aria-pressed={f === null} onClick={() => setF(null)}>All <span className="t-micro">{products.length}</span></button>
          {filters.map((x) => { const n = products.filter((p) => p.tags.includes(x)).length; return (
            <button key={x} className="chip" aria-pressed={f === x} onClick={() => setF(f === x ? null : x)} disabled={!n}>{x} <span className="t-micro">{n}</span></button>
          ); })}
        </div>

        <div className="pcards reveal" role="tablist" aria-label="Products">
          {list.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === sel} aria-controls="product-panel" className="pcard card" style={{ ["--acc" as string]: x.accent }} onClick={() => { setSel(x.id); setTab("Overview"); }}>
              <img src={`/img/p/${x.shots[0].src}-sm.webp`} alt="" loading="lazy" />
              <span className="pcard-body">
                <span className="t-micro mono" style={{ color: x.accent }}>{x.short} · {x.tags.slice(0, 2).join(" · ")}</span>
                <span className="t-h4">{x.name}</span>
                <span className="t-small">{x.tagline}</span>
              </span>
            </button>
          ))}
        </div>

        <article id="product-panel" role="tabpanel" aria-label={p.name} className="card ppanel" style={{ ["--acc" as string]: p.accent }}>
          <header className="pp-head">
            <div>
              <h3 className="t-h3" style={{ margin: 0 }}>{p.name}</h3>
              <p className="t-body" style={{ margin: "6px 0 0" }}>{p.tagline}</p>
            </div>
            <div className="pp-links">
              <a className="btn btn-sm" href={`https://github.com/dineshbolla9/${p.repo}`} target="_blank" rel="noopener noreferrer"><IGithub size={15} /> Repository</a>
              <a className="btn btn-sm btn-ghost" href="#architecture" onClick={() => selectArch(p.id)}>Architecture →</a>
            </div>
          </header>
          <div className="pp-meta">
            <span className="badge"><span className={`dot ${p.readiness.includes("development") || p.readiness.includes("prototype") ? "amber" : ""}`} />{p.readiness}</span>
            <span className="badge"><span className="dot grey" />Live app: not hosted yet</span>
          </div>
          <div className="tabs pp-tabs" role="tablist" aria-label={`${p.name} details`}>
            {TABS.map((t) => <button key={t} role="tab" className="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}
          </div>

          <div className="pp-body">
            {tab === "Overview" && (
              <div className="pp-ov">
                <div>
                  <h4 className="lbl">The business problem</h4><p className="t-body">{p.problem}</p>
                  <h4 className="lbl">What it does</h4><p className="t-body">{p.purpose}</p>
                  <div className="stack">{p.stack.map((s) => <span key={s} className="tag">{s}</span>)}</div>
                </div>
                <div className="metrics">{p.metrics.map((m) => <div key={m.l}><b>{m.v}</b><span>{m.l}</span></div>)}</div>
              </div>
            )}
            {tab === "Capabilities" && (
              <div className="two">
                <div><h4 className="lbl">Core capabilities</h4><ul className="ticks">{p.capabilities.map((c) => <li key={c}><ICheck size={16} />{c}</li>)}</ul></div>
                <div><h4 className="lbl">Advanced engineering</h4><ul className="ticks">{p.advanced.map((c) => <li key={c}><ICheck size={16} />{c}</li>)}</ul></div>
              </div>
            )}
            {tab === "Results" && (
              <div>
                {p.id === "itsi" && <ItsiDemo />}
                {p.id === "dq" && <DqDemo />}
                {p.id === "tc" && <TcDemo />}
                <p className="t-small verified"><ICheck size={15} /> Verified test results: {p.tests}</p>
              </div>
            )}
            {tab === "Screenshots" && (
              <div className="shots">
                {p.shots.map((s, i) => (
                  <button key={s.src} className="shot" onClick={() => setLb(i)} aria-label={`Open screenshot: ${s.cap}`}>
                    <img src={`/img/p/${s.src}-sm.webp`} alt={`${p.name}: ${s.cap}`} loading="lazy" />
                    <span>{s.cap}</span>
                  </button>
                ))}
                <p className="t-micro" style={{ gridColumn: "1/-1", margin: 0 }}>Captured from the running application · {p.dataNote}</p>
              </div>
            )}
            {tab === "Run & docs" && (
              <div className="two">
                <div>
                  <h4 className="lbl">Live application</h4>
                  <p className="t-body">Not hosted publicly yet. The web products have a production setup (HTTPS, backups) that has been rehearsed locally; going live needs a server and a domain. Until then it runs locally in a few commands:</p>
                  <pre className="code"><ITerminal size={15} /> <code>git clone https://github.com/dineshbolla9/{p.repo}{"\n"}cd {p.repo} && {p.run}</code></pre>
                </div>
                <div>
                  <h4 className="lbl">Technical documentation</h4>
                  <div className="doclinks">
                    <a href={`https://github.com/dineshbolla9/${p.repo}#readme`} target="_blank" rel="noopener noreferrer"><IDoc size={16} />README<IExternal size={14} /></a>
                    {p.docs.map((d) => <a key={d.href} href={d.href} target="_blank" rel="noopener noreferrer"><IDoc size={16} />{d.label}<IExternal size={14} /></a>)}
                  </div>
                </div>
              </div>
            )}
            {tab === "Limitations" && (
              <div>
                <p className="t-body" style={{ marginTop: 0 }}>Stated in the repository, because knowing what a system can&apos;t do is part of engineering it.</p>
                <ul className="ticks warn">{p.limits.map((l) => <li key={l}><span aria-hidden>!</span>{l}</li>)}</ul>
              </div>
            )}
          </div>
        </article>
      </div>
      {lb !== null && <Lightbox shots={p.shots} index={lb} onIndex={setLb} onClose={closeLb} title={p.name} />}
      <style>{demoStyles + `
        .pfilters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
        .pfilters .chip[disabled]{opacity:.4;cursor:not-allowed}
        .pcards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:18px}
        .pcard{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;overflow:hidden;background:var(--panel);border:1px solid var(--line);border-radius:var(--r-lg);transition:border-color .2s,transform .2s var(--ease)}
        .pcard:hover{transform:translateY(-2px);border-color:var(--line2)}
        .pcard:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
        .pcard[aria-selected="true"]{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc),var(--shadow)}
        .pcard img{aspect-ratio:16/8;object-fit:cover;object-position:top;border-bottom:1px solid var(--line)}
        .pcard-body{display:grid;gap:4px;padding:14px 16px 16px}
        .ppanel{padding:28px;position:relative;overflow:hidden}
        .ppanel::before{content:"";position:absolute;inset:0 0 auto;height:2px;background:linear-gradient(90deg,var(--acc),transparent)}
        .pp-head{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
        .pp-links{display:flex;gap:8px;flex-wrap:wrap}
        .pp-meta{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 18px}
        .pp-tabs{margin-bottom:24px}
        .lbl{font-family:var(--font-mono);font-size:11.5px;letter-spacing:.12em;text-transform:uppercase;color:var(--acc);margin:0 0 6px;font-weight:500}
        .pp-ov{display:grid;grid-template-columns:1.3fr 1fr;gap:32px}
        .pp-ov .t-body{margin:0 0 18px}
        .stack{display:flex;flex-wrap:wrap;gap:6px}
        .metrics{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start}
        .metrics div{padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel2)}
        .metrics b{display:block;font-size:24px;letter-spacing:-.02em;font-weight:640;color:var(--text)}
        .metrics span{font-size:13px;color:var(--muted)}
        .two{display:grid;grid-template-columns:1fr 1fr;gap:32px}
        .ticks{list-style:none;padding:0;margin:0;display:grid;gap:10px}
        .ticks li{display:grid;grid-template-columns:20px 1fr;gap:8px;color:var(--text2);font-size:15px}
        .ticks li svg{color:var(--acc);margin-top:4px}
        .ticks.warn li span{width:18px;height:18px;border-radius:6px;display:grid;place-items:center;font-size:12px;font-weight:700;color:var(--c-amber);border:1px solid color-mix(in srgb,var(--c-amber) 40%,transparent);margin-top:3px}
        .verified{display:flex;gap:8px;align-items:center;margin:18px 0 0;padding-top:14px;border-top:1px solid var(--line)}
        .verified svg{color:var(--c-green);flex:none}
        .shots{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
        .shot{all:unset;box-sizing:border-box;cursor:zoom-in;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--panel2);transition:border-color .2s,transform .2s}
        .shot:hover{border-color:var(--acc);transform:translateY(-2px)}
        .shot:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
        .shot img{aspect-ratio:16/10;object-fit:cover;object-position:top}
        .shot span{display:block;padding:9px 12px;font-size:13.5px;color:var(--text2)}
        .code{margin:12px 0 0;padding:14px 16px;border-radius:12px;background:var(--bg2);border:1px solid var(--line);font-family:var(--font-mono);font-size:13px;color:var(--text2);overflow-x:auto;white-space:pre;display:flex;gap:10px}
        .doclinks{display:grid;gap:8px}
        .doclinks a{display:flex;align-items:center;gap:10px;padding:11px 14px;border:1px solid var(--line);border-radius:12px;text-decoration:none;background:var(--panel2);transition:border-color .2s}
        .doclinks a:hover{border-color:var(--acc)}
        .doclinks a svg:last-child{margin-left:auto;color:var(--muted)}
        @media (max-width:900px){.pcards{grid-template-columns:1fr}.pcard{flex-direction:row}.pcard img{width:38%;aspect-ratio:auto;border-bottom:0;border-right:1px solid var(--line)}.pp-ov,.two{grid-template-columns:1fr}.shots{grid-template-columns:1fr 1fr}.ppanel{padding:20px}}
        @media (max-width:520px){.pcard img{display:none}.shots{grid-template-columns:1fr}.metrics b{font-size:20px}}
      `}</style>
    </section>
  );
}
