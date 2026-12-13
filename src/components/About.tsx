import { profile, LINKEDIN } from "@/lib/data";
import { ILinkedin } from "./Icons";

const facts = [
  { k: "Studying", v: "MSc Data Science with Professional Practice, University of Surrey (2026–2028)" },
  { k: "Previously", v: "Business Analyst, ServiceNow: UAT on 5+ releases, zero critical defects; leadership KPI reporting" },
  { k: "Research", v: "Co-author of 2 published papers on AI for satellite-image analysis (2024)" },
  { k: "Looking for", v: "A 12-month data placement in the UK from June 2027" },
];

export default function About() {
  return (
    <section id="about" className="section bg-glow-blue-l" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <div className="reveal">
          <span className="eyebrow">01 · About</span>
          <h2 id="about-title" className="t-h2" style={{ margin: "14px 0 20px" }}>From writing the reports to building the systems behind them.</h2>
          {profile.about.map((p) => <p key={p.slice(0, 20)} className="t-lead" style={{ marginTop: 0 }}>{p}</p>)}
          <a className="btn btn-sm" href={LINKEDIN} target="_blank" rel="noopener noreferrer" style={{ marginTop: 8 }}><ILinkedin size={15} /> LinkedIn profile</a>
        </div>
        <dl className="card card-pad about-facts reveal">
          {facts.map((f) => (<div key={f.k}><dt>{f.k}</dt><dd>{f.v}</dd></div>))}
        </dl>
      </div>
      <style>{`
        .about-grid{display:grid;grid-template-columns:1.3fr 1fr;gap:56px;align-items:start}
        .about-facts{margin:0;display:grid;gap:0}
        .about-facts div{padding:16px 0;border-bottom:1px solid var(--line)}
        .about-facts div:last-child{border-bottom:0}
        .about-facts dt{font-family:var(--font-mono);font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--c-blue)}
        .about-facts dd{margin:6px 0 0;color:var(--text2)}
        @media (max-width:900px){.about-grid{grid-template-columns:1fr;gap:32px}}
      `}</style>
    </section>
  );
}
