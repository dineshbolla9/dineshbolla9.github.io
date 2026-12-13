"use client";
import { useState } from "react";
import { timeline } from "@/lib/data";

const kinds = [
  { k: "all", l: "Everything" }, { k: "work", l: "Work" }, { k: "edu", l: "Education" }, { k: "proj", l: "Projects" }, { k: "pub", l: "Research" },
] as const;
const kc: Record<string, string> = { work: "var(--c-blue)", edu: "var(--c-teal)", proj: "var(--c-violet)", pub: "var(--c-amber)" };
const kl: Record<string, string> = { work: "Work", edu: "Education", proj: "Projects", pub: "Research" };

export default function Timeline() {
  const [k, setK] = useState<string>("all");
  const [open, setOpen] = useState<number | null>(2);
  const items = timeline.map((t, i) => ({ ...t, i })).filter((t) => k === "all" || t.kind === k);
  return (
    <section id="experience" className="section bg-grid-soft" aria-labelledby="exp-title">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">06 · Experience</span>
          <h2 id="exp-title" className="t-h2">Career and education, verified.</h2>
          <p className="t-lead">Everything here matches my CV. Select an entry for detail.</p>
        </div>
        <div className="pfilters reveal" role="group" aria-label="Filter timeline" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>
          {kinds.map((x) => <button key={x.k} className="chip" aria-pressed={k === x.k} onClick={() => setK(x.k)}>{x.l}</button>)}
        </div>
        <ol className="tl">
          {items.map((t) => (
            <li key={t.i} className="tl-item reveal" style={{ ["--kc" as string]: kc[t.kind] }}>
              <span className="tl-dot" aria-hidden />
              <button className="tl-btn card" aria-expanded={open === t.i} onClick={() => setOpen(open === t.i ? null : t.i)}>
                <span className="tl-when mono">{t.when}</span>
                <span className="tl-main"><span className="t-h4">{t.what}</span><span className="t-small">{t.where}</span></span>
                <span className="tag" style={{ color: "var(--kc)" }}>{kl[t.kind]}</span>
              </button>
              {open === t.i && <p className="tl-detail t-body">{t.detail}</p>}
            </li>
          ))}
        </ol>
      </div>
      <style>{`
        .tl{list-style:none;margin:0;padding:0 0 0 26px;position:relative;display:grid;gap:12px}
        .tl::before{content:"";position:absolute;left:6px;top:6px;bottom:6px;width:2px;background:linear-gradient(var(--c-blue),var(--c-violet),transparent)}
        .tl-item{position:relative}
        .tl-dot{position:absolute;left:-26px;top:22px;width:14px;height:14px;border-radius:50%;background:var(--bg);border:3px solid var(--kc)}
        .tl-btn{all:unset;box-sizing:border-box;width:100%;cursor:pointer;display:grid;grid-template-columns:170px 1fr auto;gap:18px;align-items:center;padding:16px 20px;background:var(--panel);border:1px solid var(--line);border-radius:var(--r-lg);transition:border-color .2s}
        .tl-btn:hover,.tl-btn[aria-expanded="true"]{border-color:var(--kc)}
        .tl-btn:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
        .tl-when{font-size:13px;color:var(--muted)}
        .tl-main{display:grid;gap:2px}
        .tl-detail{margin:10px 0 6px 20px;max-width:760px;animation:fade .2s}
        @media (max-width:640px){.tl-btn{grid-template-columns:1fr;gap:6px}.tl-btn .tag{justify-self:start}}
      `}</style>
    </section>
  );
}
