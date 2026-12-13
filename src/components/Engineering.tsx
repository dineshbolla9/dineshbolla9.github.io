import { practices } from "@/lib/data";

const pipeline = [
  { k: "ruff", d: "lint + format check" },
  { k: "pytest", d: "unit, integration, interface" },
  { k: "dbt build", d: "models + data tests" },
  { k: "pip-audit", d: "dependency CVEs" },
  { k: "docker build", d: "images build cleanly" },
  { k: "playwright", d: "browser end-to-end" },
];

export default function Engineering() {
  return (
    <section id="engineering" className="section bg-glow-teal-l" aria-labelledby="eng-title">
      <div className="wrap">
        <div className="sec-head reveal">
          <span className="eyebrow">05 · Engineering</span>
          <h2 id="eng-title" className="t-h2">How these systems are built and tested.</h2>
          <p className="t-lead">The practices that make these systems trustworthy, each with the product where you can see it in the code.</p>
        </div>
        <div className="eng-grid">
          {practices.map((p, i) => (
            <article key={p.t} className="card card-pad eng-card reveal" style={{ transitionDelay: `${(i % 4) * 60}ms` }}>
              <span className="mono t-micro eng-n">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="t-h4" style={{ margin: "10px 0 8px" }}>{p.t}</h3>
              <p className="t-small" style={{ margin: "0 0 14px", color: "var(--text2)" }}>{p.d}</p>
              <span className="tag">{p.e}</span>
            </article>
          ))}
        </div>
        <div className="card ci reveal">
          <div>
            <h3 className="t-h4" style={{ margin: 0 }}>Continuous integration</h3>
            <p className="t-small" style={{ margin: "4px 0 0" }}>What runs on every push in GitHub Actions. Steps vary by repository; dbt for ITSI, Playwright for Ticket Classification.</p>
          </div>
          <ol className="ci-steps">
            {pipeline.map((s) => <li key={s.k}><span className="mono">{s.k}</span><small>{s.d}</small></li>)}
          </ol>
        </div>
      </div>
      <style>{`
        .eng-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
        .eng-card{transition:border-color .2s,transform .2s var(--ease)}
        .eng-card:hover{border-color:var(--line2);transform:translateY(-2px)}
        .eng-n{color:var(--c-blue)}
        .ci{margin-top:18px;padding:22px;display:grid;gap:18px}
        .ci-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,1fr);gap:0;counter-reset:s}
        .ci-steps li{position:relative;padding:14px 12px 0 0;border-top:2px solid var(--c-blue);display:grid;gap:2px}
        .ci-steps li::before{content:"";position:absolute;top:-6px;left:0;width:10px;height:10px;border-radius:50%;background:var(--panel);border:2px solid var(--c-blue)}
        .ci-steps span{font-size:14px;font-weight:600}
        .ci-steps small{font-size:12.5px;color:var(--muted)}
        @media (max-width:1000px){.eng-grid{grid-template-columns:repeat(2,1fr)}.ci-steps{grid-template-columns:repeat(3,1fr);row-gap:18px}}
        @media (max-width:560px){.eng-grid{grid-template-columns:1fr}.ci-steps{grid-template-columns:1fr 1fr}}
      `}</style>
    </section>
  );
}
