import { sections, products, EMAIL, LINKEDIN } from "@/lib/data";
export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div>
          <div style={{ fontWeight: 620 }}>Dinesh Kumar Bolla</div>
          <p className="t-small" style={{ margin: "6px 0 0", maxWidth: 360 }}>Data &amp; ML engineering · MSc Data Science student, University of Surrey · UK</p>
        </div>
        <nav aria-label="Footer" className="foot-nav">{sections.slice(1).map((s) => <a key={s.id} href={`/#${s.id}`}>{s.label}</a>)}<a href="/demos/">Live demos</a>{products.map((p) => <a key={p.id} href={`/projects/${p.repo}/`}>{p.name}</a>)}</nav>
        <div className="foot-nav">
          <a href="https://github.com/dineshbolla9" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={`mailto:${EMAIL}`}>Email</a>
          <a href="https://github.com/dineshbolla9/dineshbolla9.github.io" target="_blank" rel="noopener noreferrer">Site source</a>
        </div>
      </div>
      <div className="wrap foot-base t-micro">© 2026 Dinesh Kumar Bolla · Built with Next.js, TypeScript and Tailwind CSS · Static site on GitHub Pages · No cookies, no analytics, no tracking. The contact form sends nothing unless you choose to.</div>
      <style>{`
        .foot{border-top:1px solid var(--line);padding:48px 0 28px;background:var(--bg2)}
        .foot-in{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:32px}
        .foot-nav{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;align-content:start}
        .foot-nav a{font-size:14px;color:var(--muted);text-decoration:none}
        .foot-nav a:hover{color:var(--text)}
        .foot-base{margin-top:36px;padding-top:20px;border-top:1px solid var(--line)}
        @media (max-width:800px){.foot-in{grid-template-columns:1fr}}
      `}</style>
    </footer>
  );
}
