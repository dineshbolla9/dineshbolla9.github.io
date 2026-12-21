import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageShell from "@/components/PageShell";
import ArchitectureExplorer from "@/components/ArchitectureExplorer";
import FlowDiagram from "@/components/FlowDiagram";
import Gallery from "@/components/Gallery";
import CopyCode from "@/components/CopyCode";
import Playground from "@/features/dq-playground/Playground";
import Classifier from "@/features/ticket-classifier/Classifier";
import Dashboard from "@/features/incident-dashboard/Dashboard";
import { architectures, products, GH, SITE, type ProductId } from "@/lib/data";
import { IGithub, IDoc, IExternal, ICheck } from "@/components/Icons";

export const dynamicParams = false;
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.repo }));
}

const find = (slug: string) => products.find((p) => p.repo === slug);

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = find(slug);
  if (!p) return {};
  const title = `${p.name}: ${p.tagline}`;
  return {
    title: `${title} · Dinesh Kumar Bolla`,
    description: `${p.purpose} Case study, architecture, test results, limitations and a live demo.`,
    alternates: { canonical: `/projects/${p.repo}/` },
    openGraph: { title, description: p.purpose, url: `${SITE}/projects/${p.repo}/`, type: "article", images: [{ url: `/og/${p.repo}.png`, width: 1200, height: 630, alt: `${p.name} case study` }] },
    twitter: { card: "summary_large_image", title, description: p.purpose, images: [`/og/${p.repo}.png`] },
  };
}

const DEMO: Record<ProductId, React.ComponentType> = { itsi: Dashboard, dq: Playground, tc: Classifier };
const DIVERT: Record<ProductId, { at: number; label: string }> = {
  itsi: { at: 1, label: "invalid rows → quarantine, with the reason" },
  dq: { at: 1, label: "failing rows → exception report" },
  tc: { at: 2, label: "low confidence → human review" },
};
const CI_STEPS: Record<ProductId, string[]> = {
  itsi: ["ruff lint and format check", "pytest: ingestion, dbt models and SQL tests, reconciliation, dashboard", "dbt build on the committed sample", "pip-audit dependency audit", "Docker image build"],
  dq: ["ruff lint and format check", "pytest: unit, integration, API, UI and a 200k-row performance test", "Shared accounts and permissions package tests", "Database migrations round trip", "End-to-end batch run on synthetic data", "Quality-gate example (exit code 2 expected)", "pip-audit and npm audit", "Playwright browser tests against the Docker stack"],
  tc: ["ruff lint and format check", "pytest, with API tests on PostgreSQL and the shared package tests", "Database migrations round trip", "Full pipeline reproduced on the real dataset (classic models)", "pip-audit and npm audit", "Docker image builds", "Playwright browser tests against the Docker stack"],
};

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = find(slug);
  if (!p) notFound();
  const arch = architectures.find((a) => a.product === p.id)!;
  const Demo = DEMO[p.id];
  const i = products.indexOf(p);
  const prev = products[(i + products.length - 1) % products.length], next = products[(i + 1) % products.length];
  const repoUrl = `https://github.com/${GH}/${p.repo}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: p.name,
    description: p.purpose,
    codeRepository: repoUrl,
    programmingLanguage: "Python",
    license: "https://opensource.org/licenses/MIT",
    author: { "@type": "Person", name: "Dinesh Kumar Bolla", url: SITE },
    url: `${SITE}/projects/${p.repo}/`,
  };

  return (
    <PageShell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article style={{ ["--acc" as string]: p.accent }}>
        <header className="section page-head bg-grid-soft">
          <div className="wrap">
            <nav aria-label="Breadcrumb" className="crumbs t-small"><a href="/">Home</a> / <a href="/#products">Projects</a> / <span aria-current="page">{p.name}</span></nav>
            <span className="eyebrow" style={{ color: p.accent }}>Case study · {p.tags.slice(0, 3).join(" · ")}</span>
            <h1 className="t-display" style={{ margin: "16px 0 14px", fontSize: "clamp(34px,4.6vw,56px)" }}>{p.name}</h1>
            <p className="t-lead" style={{ maxWidth: 760, margin: 0 }}>{p.tagline} {p.purpose}</p>
            <div className="pp-meta" style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "20px 0" }}>
              <span className="badge"><span className={`dot ${/development|prototype/.test(p.readiness) ? "amber" : ""}`} />{p.readiness}</span>
              <span className="badge"><span className="dot grey" />Live app: not publicly hosted</span>
              <span className="badge"><span className="dot" />MIT licence · CI passing on main</span>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <a className="btn btn-primary" href={repoUrl} target="_blank" rel="noopener noreferrer"><IGithub size={16} /> View the repository</a>
              <a className="btn" href={`/demos/#${p.demo.anchor}`}>Open the live demo</a>
              <a className="btn btn-ghost" href="#install">Run it locally</a>
            </div>
            <div className="metrics proj-metrics">{p.metrics.map((m) => <div key={m.l}><b>{m.v}</b><span>{m.l}</span></div>)}</div>
          </div>
        </header>

        <section className="section" aria-labelledby="ov-title">
          <div className="wrap">
            <h2 id="ov-title" className="sr">Overview</h2>
            <div className="two">
              <div><h3 className="lbl">The business problem</h3><p className="t-lead" style={{ marginTop: 0 }}>{p.problem}</p></div>
              <div><h3 className="lbl">The technical solution</h3><p className="t-lead" style={{ marginTop: 0 }}>{p.purpose}</p></div>
            </div>
            <div className="card card-pad" style={{ marginTop: 28 }}>
              <FlowDiagram arch={arch} divert={DIVERT[p.id]} />
            </div>
            <div className="stack" style={{ marginTop: 18 }}>{p.stack.map((s) => <span key={s} className="tag">{s}</span>)}</div>
          </div>
        </section>

        <ArchitectureExplorer fixed={p.id} />

        <section className="section" aria-labelledby="feat-title">
          <div className="wrap">
            <span className="eyebrow">Features</span>
            <h2 id="feat-title" className="t-h2" style={{ margin: "14px 0 28px" }}>What it does.</h2>
            <div className="two">
              <div><h3 className="lbl">Core capabilities</h3><ul className="ticks">{p.capabilities.map((c) => <li key={c}><ICheck size={16} />{c}</li>)}</ul></div>
              <div><h3 className="lbl">Advanced engineering</h3><ul className="ticks">{p.advanced.map((c) => <li key={c}><ICheck size={16} />{c}</li>)}</ul></div>
            </div>
          </div>
        </section>

        <section className="section bg-band-violet" aria-labelledby="dec-title">
          <div className="wrap">
            <span className="eyebrow">Engineering decisions</span>
            <h2 id="dec-title" className="t-h2" style={{ margin: "14px 0 28px" }}>Choices, and why.</h2>
            <ol className="decisions">
              {p.decisions.map((d, k) => (
                <li key={d.d} className="card card-pad"><span className="mono t-micro" style={{ color: p.accent }}>{String(k + 1).padStart(2, "0")}</span><h3 className="t-h4" style={{ margin: "8px 0 6px" }}>{d.d}</h3><p className="t-small" style={{ margin: 0, color: "var(--text2)" }}>{d.why}</p></li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section" aria-labelledby="test-title">
          <div className="wrap two">
            <div>
              <span className="eyebrow">Testing</span>
              <h2 id="test-title" className="t-h2" style={{ margin: "14px 0 16px" }}>{p.testsMain} tests on main.</h2>
              <p className="t-body">{p.tests}</p>
              <p className="t-small">Counted from the repository at the commit shown in the GitHub section of the home page. Tests that need PostgreSQL, a browser stack or the full dataset are skipped locally without those services and run in CI.</p>
              <a className="btn btn-sm" href={`${repoUrl}/actions`} target="_blank" rel="noopener noreferrer">See CI runs <IExternal size={13} /></a>
            </div>
            <div>
              <h3 className="lbl">What CI runs on every push</h3>
              <ol className="ci-list">{CI_STEPS[p.id].map((s) => <li key={s}>{s}</li>)}</ol>
            </div>
          </div>
        </section>

        <section className="section bg-grid-soft" aria-labelledby="shots-title">
          <div className="wrap">
            <span className="eyebrow">Screenshots</span>
            <h2 id="shots-title" className="t-h2" style={{ margin: "14px 0 10px" }}>From the running application.</h2>
            <p className="t-small" style={{ marginBottom: 22 }}>{p.dataNote}</p>
            <Gallery shots={p.shots} title={p.name} />
          </div>
        </section>

        <section className="section" aria-labelledby="demo-title">
          <div className="wrap">
            <span className="eyebrow">Live demo</span>
            <h2 id="demo-title" className="t-h2" style={{ margin: "14px 0 10px" }}>{p.demo.label}</h2>
            <p className="t-body" style={{ marginBottom: 22 }}>{p.demo.what} <a href={`/demos/#${p.demo.anchor}`}>How this demo works →</a></p>
            <div className="card card-pad demo-card"><Demo /></div>
          </div>
        </section>

        <section className="section bg-band-teal" aria-labelledby="lim-title">
          <div className="wrap two">
            <div>
              <span className="eyebrow">Known limitations</span>
              <h2 id="lim-title" className="t-h2" style={{ margin: "14px 0 20px" }}>What it doesn&apos;t do yet.</h2>
              <ul className="ticks warn">{p.limits.map((l) => <li key={l}><span aria-hidden>!</span>{l}</li>)}</ul>
            </div>
            <div id="install">
              <span className="eyebrow">Installation</span>
              <h2 className="t-h2" style={{ margin: "14px 0 20px" }}>Run it yourself.</h2>
              <CopyCode code={p.install} label={`Install and run ${p.name}`} />
              <h3 className="lbl" style={{ marginTop: 22 }}>Documentation</h3>
              <div className="doclinks">
                <a href={`${repoUrl}#readme`} target="_blank" rel="noopener noreferrer"><IDoc size={16} />README<IExternal size={14} /></a>
                {p.docs.map((d) => <a key={d.href} href={d.href} target="_blank" rel="noopener noreferrer"><IDoc size={16} />{d.label}<IExternal size={14} /></a>)}
              </div>
            </div>
          </div>
        </section>

        <nav className="wrap proj-pn" aria-label="More projects">
          <a href={`/projects/${prev.repo}/`} className="card card-pad"><span className="t-micro">← Previous</span><b>{prev.name}</b></a>
          <a href={`/projects/${next.repo}/`} className="card card-pad" style={{ textAlign: "right" }}><span className="t-micro">Next →</span><b>{next.name}</b></a>
        </nav>
      </article>
    </PageShell>
  );
}
