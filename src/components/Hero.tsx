import HeroCanvas from "./HeroCanvas";
import Scene3D from "./Scene3D";
import { profile, LINKEDIN, TESTS_MAIN } from "@/lib/data";
import { IArrow, IDownload, IGithub, ILinkedin, IMail } from "./Icons";

export default function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero-bg grid-bg" aria-hidden />
      <div className="hero-glow" aria-hidden />
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <span className="badge"><span className="dot" />{profile.status}</span>
          <p className="eyebrow hero-identity">Data Science | Artificial Intelligence | Software Engineering</p>
          <h1 id="hero-title" className="t-display">
            Data &amp; AI systems<br />
            <span className="grad-text">people can trust.</span>
          </h1>
          <p className="t-lead hero-lead">
            I&apos;m <strong style={{ color: "var(--text)", fontWeight: 600 }}>{profile.name}</strong>, an MSc Data Science student at the University of Surrey. {profile.positioning}
          </p>
          <div className="hero-cta">
            <a className="btn btn-primary" href="#products">Explore my work <IArrow size={16} /></a>
            <a className="btn" href="/demos/">Try the live demos</a>
            <a className="btn" href="/cv.pdf" download="Dinesh-Kumar-Bolla-CV.pdf"><IDownload size={16} /> Download my CV</a>
            <a className="btn" href="#contact"><IMail size={16} /> Contact me</a>
            <a className="btn btn-ghost" href="https://github.com/dineshbolla9" target="_blank" rel="noopener noreferrer"><IGithub size={16} /> View GitHub</a>
            <a className="btn btn-ghost" href={LINKEDIN} target="_blank" rel="noopener noreferrer"><ILinkedin size={16} /> Connect on LinkedIn</a>
          </div>
          <dl className="hero-stats">
            <div><dt>Products</dt><dd className="hs-val">3</dd><dd className="hs-note">open source, end to end</dd></div>
            <div><dt>Real incidents</dt><dd className="hs-val">24,918</dd><dd className="hs-note">reconciled into KPIs</dd></div>
            <div><dt>Automated tests</dt><dd className="hs-val">{TESTS_MAIN.pytest + TESTS_MAIN.dbt}</dd><dd className="hs-note">pytest + dbt on main, CI passing</dd></div>
          </dl>
        </div>
        <figure className="hero-visual card glass" aria-label="Illustration: records flow from ingestion to serving; bad records are quarantined and uncertain predictions go to human review">
          <div className="hv-bar"><i /><i /><i /><span className="mono">pipeline · illustrative</span></div>
          <Scene3D fallback={<HeroCanvas />} />
          <figcaption className="hv-legend">
            <span><b style={{ background: "var(--c-cyan)" }} />valid record</span>
            <span><b style={{ background: "var(--c-amber)" }} />quarantined</span>
            <span><b style={{ background: "var(--c-violet)" }} />sent to a person</span>
          </figcaption>
        </figure>
      </div>
      <style>{`
        .hero{position:relative;padding:88px 0 96px;overflow:hidden}
        .hero-bg{position:absolute;inset:0;pointer-events:none}
        .hero-glow{position:absolute;inset:-20% -10% auto 40%;height:720px;background:radial-gradient(closest-side,color-mix(in srgb,var(--c-blue) 22%,transparent),transparent);filter:blur(10px);pointer-events:none}
        .hero-grid{position:relative;display:grid;grid-template-columns:1.05fr 1fr;gap:56px;align-items:center}
        .hero-copy h1{margin:22px 0 22px}
        .hero-lead{max-width:600px}
        .hero-cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:30px}
        .hero-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:44px 0 0;border-top:1px solid var(--line)}
        .hero-stats div{padding:18px 16px 0 0}
        .hero-stats div+div{padding-left:18px;border-left:1px solid var(--line)}
        .hero-stats dt{font-size:12px;color:var(--muted);font-family:var(--font-mono);text-transform:uppercase;letter-spacing:.08em}
        .hero-stats .hs-val{margin:4px 0 2px;font-size:30px;font-weight:620;letter-spacing:-.02em}
        .hero-stats .hs-note{margin:0;font-size:13px;color:var(--muted)}
        .hero-visual{margin:0;padding:0;overflow:hidden;border-radius:var(--r-xl)}
        .hv-bar{display:flex;align-items:center;gap:6px;padding:11px 14px;border-bottom:1px solid var(--line);font-size:12px;color:var(--muted)}
        .hv-bar i{width:9px;height:9px;border-radius:50%;background:var(--line2)}
        .hv-bar span{margin-left:auto}
        .hero-canvas{display:block;width:100%;height:400px;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--c-blue) 5%,transparent))}
        .hv-legend{display:flex;flex-wrap:wrap;gap:16px;padding:12px 16px;border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)}
        .hv-legend b{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:7px}
        @media (max-width:980px){.hero-grid{grid-template-columns:1fr;gap:40px}.hero{padding-top:56px}.hero-canvas{height:300px}}
        @media (max-width:520px){.hero-stats .hs-val{font-size:22px}.hero-stats div+div{padding-left:10px}.hero-stats .hs-note{display:none}}
      `}</style>
    </section>
  );
}
