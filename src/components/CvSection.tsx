import { IDownload, IExternal } from "./Icons";

const highlights = [
  "Business Analyst, ServiceNow: UAT for 5+ releases, zero critical defects",
  "Owned weekly and monthly KPI reporting for senior leadership",
  "Three open-source data products, each with CI and automated tests",
  "MSc Data Science, University of Surrey · BTech CS & IT, First Class",
  "Co-author of two published AI papers (2024)",
];

export default function CvSection() {
  return (
    <section id="cv" className="section bg-glow-violet-l" aria-labelledby="cv-title">
      <div className="wrap cv-grid">
        <div className="reveal">
          <span className="eyebrow">08 · CV</span>
          <h2 id="cv-title" className="t-h2" style={{ margin: "14px 0 16px" }}>A one-page CV you can check against the code.</h2>
          <p className="t-lead">The same facts as this site, as a PDF. Every project line links back to code you can run.</p>
          <ul className="cv-hl">{highlights.map((h) => <li key={h}>{h}</li>)}</ul>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a className="btn btn-primary" href="/cv.pdf" download="Dinesh-Kumar-Bolla-CV.pdf"><IDownload size={16} /> Download PDF</a>
            <a className="btn" href="/cv.pdf" target="_blank" rel="noopener noreferrer">Open in browser <IExternal size={14} /></a>
          </div>
          <p className="t-micro" style={{ marginTop: 12 }}>PDF · 1 page · A4. Phone number available on request.</p>
        </div>
        <a className="cv-prev reveal" href="/cv.pdf" target="_blank" rel="noopener noreferrer" aria-label="Open the CV PDF">
          <img src="/img/p/cv-preview.webp" alt="Preview of the first page of Dinesh Kumar Bolla's CV" loading="lazy" width={989} height={1399} />
        </a>
      </div>
      <style>{`
        .cv-grid{display:grid;grid-template-columns:1fr 440px;gap:56px;align-items:center}
        .cv-hl{list-style:none;padding:0;margin:22px 0 26px;display:grid;gap:10px}
        .cv-hl li{padding-left:22px;position:relative;color:var(--text2)}
        .cv-hl li::before{content:"";position:absolute;left:2px;top:9px;width:8px;height:8px;border-radius:2px;background:var(--c-blue);transform:rotate(45deg)}
        .cv-prev{display:block;border-radius:14px;overflow:hidden;border:1px solid var(--line2);box-shadow:var(--shadow),0 40px 80px -40px rgba(40,80,200,.45);transform:rotate(1.2deg);transition:transform .3s var(--ease)}
        .cv-prev:hover{transform:rotate(0) translateY(-4px)}
        .cv-prev img{width:100%;height:auto;background:#fff}
        @media (max-width:900px){.cv-grid{grid-template-columns:1fr}.cv-prev{max-width:420px;transform:none}}
      `}</style>
    </section>
  );
}
