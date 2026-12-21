import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import Playground from "@/features/dq-playground/Playground";
import Classifier from "@/features/ticket-classifier/Classifier";
import Dashboard from "@/features/incident-dashboard/Dashboard";
import { products, SITE } from "@/lib/data";

const title = "Live demos · data quality, ticket classification, incident analytics";
const description =
  "Three working demonstrations that run in your browser: a port of the data-quality rule engine, a ticket classifier trained live on synthetic tickets, and incident KPIs recomputed from a real ServiceNow event log.";

export const metadata: Metadata = {
  title: `${title} · Dinesh Kumar Bolla`,
  description,
  alternates: { canonical: "/demos/" },
  openGraph: { title, description, url: `${SITE}/demos/`, type: "website", images: [{ url: "/og/home.png", width: 1200, height: 630 }] },
};

const DEMOS = [
  {
    id: "data-quality", product: "dq", Comp: Playground,
    title: "Data-quality validation playground",
    lead: "Paste a CSV or open one from your computer, edit the rules, and see every failing value traced to its row, with a severity-weighted score and a pass/fail gate.",
    how: "A TypeScript port of the rule engine in automated-data-quality-platform. Unit tests require it to reproduce the Python engine's output on the sample exactly: score, gate, every rule result and every issue row.",
    data: "Demonstration data: 13 invented customer records, 10 of them with deliberately injected defects. Your own files never leave your browser.",
  },
  {
    id: "ticket-classifier", product: "tc", Comp: Classifier,
    title: "AI ticket classifier",
    lead: "A model trained in your browser suggests a queue and priority for a support ticket, shows the words behind the suggestion, and sends it to a person when it is not confident enough.",
    how: "Text cleaning and the keyword baseline are ports of the repository's code. The model is a multinomial Naive Bayes over word unigrams and bigrams, trained and evaluated on a seeded, stratified 75/25 split each time the page loads. It is not the repository's selected model (TF-IDF + logistic regression), whose training data cannot be redistributed.",
    data: "Demonstration data: the repository's 920 MIT-licensed synthetic tickets (900 in English are used). Invented text, not real support data.",
  },
  {
    id: "incident-analytics", product: "itsi", Comp: Dashboard,
    title: "Incident analytics dashboard",
    lead: "Real ServiceNow audit-log events are validated, de-duplicated and reduced to one row per incident in your browser, then turned into SLA, resolution and reassignment KPIs you can filter.",
    how: "A port of the repository's independent reference implementation (reference_kpis.py). Unit tests reconcile every KPI with the Python output on the same 2,269 events.",
    data: "Demonstration data: every event of 423 real, anonymised incidents (UCI dataset #498, CC BY 4.0), as committed in the repository.",
  },
] as const;

export default function DemosPage() {
  return (
    <PageShell>
      <section className="section page-head bg-glow-violet-r" aria-labelledby="demos-title">
        <div className="wrap">
          <nav aria-label="Breadcrumb" className="crumbs t-small"><a href="/">Home</a> / <span aria-current="page">Live demos</span></nav>
          <span className="eyebrow">Live demos</span>
          <h1 id="demos-title" className="t-h2" style={{ margin: "14px 0 14px" }}>Working logic, running in your browser.</h1>
          <p className="t-lead" style={{ maxWidth: 780 }}>Nothing here is a recording or a mock API. Each demo runs real code on real or clearly labelled demonstration data, and each says what it is and what it is not. The full Python products run locally or in Docker; none is publicly hosted yet.</p>
          <ul className="demo-toc" aria-label="On this page">
            {DEMOS.map((d) => <li key={d.id}><a href={`#${d.id}`} className="chip">{d.title}</a></li>)}
          </ul>
        </div>
      </section>
      {DEMOS.map(({ id, product, Comp, title: t, lead, how, data }) => {
        const p = products.find((x) => x.id === product)!;
        return (
          <section key={id} id={id} className="section" aria-labelledby={`${id}-title`} style={{ ["--acc" as string]: p.accent }}>
            <div className="wrap">
              <div className="sec-head" style={{ marginBottom: 24 }}>
                <span className="eyebrow">{p.name}</span>
                <h2 id={`${id}-title`} className="t-h3" style={{ margin: "12px 0 10px" }}>{t}</h2>
                <p className="t-body" style={{ margin: 0 }}>{lead}</p>
              </div>
              <div className="card card-pad demo-card"><Comp /></div>
              <div className="demo-notes">
                <p className="t-small"><b>How it works.</b> {how}</p>
                <p className="t-small"><b>Data.</b> {data}</p>
                <p className="t-small"><a href={`/projects/${p.repo}/`}>Read the {p.name} case study →</a> · <a href={`https://github.com/dineshbolla9/${p.repo}`} target="_blank" rel="noopener noreferrer">Repository</a></p>
              </div>
            </div>
          </section>
        );
      })}
    </PageShell>
  );
}
