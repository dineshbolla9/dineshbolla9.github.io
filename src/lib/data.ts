// Single source of truth for the portfolio. Every figure below comes from the
// project READMEs, reports or CI in github.com/dineshbolla9, or from the CV.

export const GH = "dineshbolla9";
export const SITE = "https://dineshbolla9.github.io";
export const LINKEDIN = "https://www.linkedin.com/in/bolla-dinesh-kumar-801982225/";
export const EMAIL = "dineshbolla9@gmail.com";

export const profile = {
  name: "Dinesh Kumar Bolla",
  role: "MSc Data Science student · Data & ML engineering",
  status: "Open to a 12-month placement from June 2027 · UK",
  positioning:
    "I build data products end to end: validated ingestion, tested pipelines, machine-learning models that know when to ask a person, and the APIs and web apps around them.",
  about: [
    "I'm studying for an MSc in Data Science at the University of Surrey. Before that I spent ten months as a Business Analyst at ServiceNow, running user acceptance testing on platform releases and owning the KPI reports senior leadership read every week.",
    "That job taught me where data products go wrong: numbers that don't reconcile, checks that say \"37 rows failed\" without saying which, and models nobody can question. My three products each take on one of those problems, with tests that prove the answer and documentation that says what doesn't work yet.",
  ],
};

export type Cat = "ai" | "ml" | "data" | "backend" | "frontend" | "devops" | "db" | "security";
export const categories: { id: Cat; label: string; hue: string }[] = [
  { id: "ai", label: "Artificial Intelligence", hue: "var(--c-violet)" },
  { id: "ml", label: "Machine Learning", hue: "var(--c-violet2)" },
  { id: "data", label: "Data Engineering", hue: "var(--c-blue)" },
  { id: "backend", label: "Backend Engineering", hue: "var(--c-cyan)" },
  { id: "frontend", label: "Frontend Engineering", hue: "var(--c-sky)" },
  { id: "devops", label: "Cloud & DevOps", hue: "var(--c-teal)" },
  { id: "db", label: "Databases", hue: "var(--c-blue2)" },
  { id: "security", label: "Security & Testing", hue: "var(--c-amber)" },
];

export type ProductId = "itsi" | "dq" | "tc";
export type Tech = { id: string; name: string; cat: Cat; used: ProductId[]; note: string };

export const tech: Tech[] = [
  { id: "minilm", name: "Sentence-Transformers (MiniLM)", cat: "ai", used: ["tc"], note: "Embeddings and a 6-epoch fine-tune of all-MiniLM-L6-v2, compared against classic models." },
  { id: "torch", name: "PyTorch / Transformers", cat: "ai", used: ["tc"], note: "Used to fine-tune MiniLM on Apple Silicon (MPS)." },
  { id: "nlp", name: "NLP (TF-IDF)", cat: "ai", used: ["tc"], note: "Word and character TF-IDF features; the selected queue and priority models." },
  { id: "hitl", name: "Human-in-the-loop review", cat: "ai", used: ["tc"], note: "Confidence thresholds chosen on validation data decide what a person must review." },
  { id: "sklearn", name: "scikit-learn", cat: "ml", used: ["tc"], note: "Logistic regression, linear SVM and Complement NB, tuned with grid search." },
  { id: "mlflow", name: "MLflow", cat: "ml", used: ["tc"], note: "Local experiment tracking for every training run." },
  { id: "eval", name: "Model evaluation & calibration", cat: "ml", used: ["tc"], note: "Macro F1, per-class reports, confusion matrices, expected calibration error, coverage vs accuracy." },
  { id: "leak", name: "Leakage-safe splitting", cat: "ml", used: ["tc"], note: "Near-duplicates (TF-IDF cosine ≥ 0.6) grouped and kept on one side of a stratified group split." },
  { id: "python", name: "Python", cat: "data", used: ["itsi", "dq", "tc"], note: "Primary language of all three products." },
  { id: "pandas", name: "pandas", cat: "data", used: ["itsi", "dq", "tc"], note: "Transformations, reference KPI implementation and the validation engine." },
  { id: "dbt", name: "dbt", cat: "data", used: ["itsi"], note: "Staging → intermediate → marts, incremental models, 29 data tests." },
  { id: "pandera", name: "Pandera", cat: "data", used: ["itsi", "dq"], note: "Declarative data contracts with lazy, per-row failure reporting." },
  { id: "polars", name: "Polars", cat: "data", used: ["dq"], note: "Optional faster CSV reader, benchmarked up to 1M rows." },
  { id: "parquet", name: "Parquet / PyArrow", cat: "data", used: ["itsi", "dq", "tc"], note: "Columnar inputs and exports, including the Power BI feed." },
  { id: "fastapi", name: "FastAPI", cat: "backend", used: ["itsi", "dq", "tc"], note: "REST APIs for validation uploads, predictions and the multi-tenant services." },
  { id: "pydantic", name: "Pydantic", cat: "backend", used: ["dq", "tc"], note: "Typed rule models that reject typos in YAML at load time." },
  { id: "sqlalchemy", name: "SQLAlchemy + Alembic", cat: "backend", used: ["itsi", "tc"], note: "Async data access and migrations for the web services." },
  { id: "nextjs", name: "Next.js", cat: "frontend", used: ["itsi", "dq", "tc"], note: "Web front ends of the multi-tenant services (in development)." },
  { id: "react", name: "React + TypeScript", cat: "frontend", used: ["itsi", "tc"], note: "Typed UI components for the web services." },
  { id: "streamlit", name: "Streamlit", cat: "frontend", used: ["itsi", "dq", "tc"], note: "Dashboards and review UIs, tested with Streamlit AppTest." },
  { id: "plotly", name: "Plotly", cat: "frontend", used: ["itsi", "dq", "tc"], note: "Interactive charts in every Streamlit app." },
  { id: "docker", name: "Docker & Compose", cat: "devops", used: ["itsi", "dq", "tc"], note: "Every product runs with one docker compose command." },
  { id: "gha", name: "GitHub Actions CI", cat: "devops", used: ["itsi", "dq", "tc"], note: "Lint, tests, security audits and builds on every push." },
  { id: "caddy", name: "Caddy (HTTPS deploy kit)", cat: "devops", used: ["itsi", "tc"], note: "Production compose files and HTTPS config written; not deployed publicly yet." },
  { id: "duckdb", name: "DuckDB", cat: "db", used: ["itsi"], note: "Embedded columnar warehouse for the incident star schema." },
  { id: "postgres", name: "PostgreSQL", cat: "db", used: ["itsi", "dq", "tc"], note: "Multi-tenant storage for the web services; CI tests run against it." },
  { id: "sqlite", name: "SQLite", cat: "db", used: ["dq"], note: "Run history and per-rule trends for regression checks." },
  { id: "sql", name: "SQL", cat: "db", used: ["itsi", "dq"], note: "dbt models, window functions and reconciliation tests." },
  { id: "pytest", name: "pytest", cat: "security", used: ["itsi", "dq", "tc"], note: "36 + 86 + 60 tests on the main branches of the three products, plus 28 shared-package tests in each web product." },
  { id: "playwright", name: "Playwright", cat: "security", used: ["dq", "tc"], note: "Browser end-to-end tests against the whole product in Docker." },
  { id: "audit", name: "pip-audit / npm audit", cat: "security", used: ["itsi", "dq", "tc"], note: "Dependency vulnerability checks in CI." },
  { id: "auth", name: "Auth, roles, API keys, audit log", cat: "security", used: ["itsi", "tc"], note: "Accounts, roles, hashed API keys and audit logs in both web services; Argon2 passwords, CSRF protection and rate limits documented for Ticket Triage." },
];

export type Filter = "AI" | "Machine Learning" | "Data Engineering" | "Full-Stack" | "Cloud Engineering" | "Analytics" | "Automation";
export const filters: Filter[] = ["AI", "Machine Learning", "Data Engineering", "Full-Stack", "Cloud Engineering", "Analytics", "Automation"];

export type Shot = { src: string; cap: string };
export type Product = {
  id: ProductId;
  repo: string;
  name: string;
  short: string;
  tagline: string;
  readiness: string;
  accent: string;
  tags: Filter[];
  problem: string;
  purpose: string;
  capabilities: string[];
  advanced: string[];
  stack: string[];
  metrics: { v: string; l: string }[];
  tests: string;
  limits: string[];
  shots: Shot[];
  docs: { label: string; href: string }[];
  run: string;
  /** Quick start, verbatim from the repository README. */
  install: string;
  /** Engineering decisions, each documented in the repository. */
  decisions: { d: string; why: string }[];
  /** pytest tests on the default branch (collected by pytest, or counted from the source for ITSI). */
  testsMain: number;
  /** Which live demo on /demos/ exercises this project's logic. */
  demo: { anchor: string; label: string; what: string };
  dataNote: string;
};

const gh = (repo: string, path = "", branch = "main") =>
  `https://github.com/${GH}/${repo}${path ? `/blob/${branch}/${path}` : ""}`;

export const products: Product[] = [
  {
    id: "itsi",
    repo: "it-service-intelligence-platform",
    name: "IT Service Intelligence",
    short: "ITSI",
    tagline: "Incident analytics a service-desk manager can trust.",
    readiness: "Pipeline & dashboard: complete · Web product (Verenta Incident Insight): development stage, runs locally, not publicly hosted",
    accent: "var(--c-blue)",
    tags: ["Data Engineering", "Analytics", "Full-Stack", "Automation"],
    problem:
      "A ServiceNow audit log has one row per update, so the same incident appears many times. Naive counting double-counts incidents and gets durations wrong, and SLA reports end up arguing with each other.",
    purpose:
      "Turns the raw event log into reconciled KPIs (volume, SLA, resolution time, backlog, reassignment) and explains what they mean, with recommendations written from the computed results.",
    capabilities: [
      "Incremental ingestion of CSV, Parquet and JSON/JSONL with SHA-256 file fingerprints, so re-runs skip files already loaded",
      "Pandera source contract: invalid rows go to a quarantine table, never silently dropped",
      "DuckDB warehouse with a dbt star schema: staging, incident lifecycle, fact table and KPI marts",
      "Streamlit dashboard: SLA, resolution, backlog, priority/category and team views",
      "Power BI assets: Parquet feed plus DAX and M scripts (written, not executed on macOS)",
    ],
    advanced: [
      "Incremental equivalence: loading monthly batches gives a fact table identical to one full load, asserted by a test",
      "Every KPI reconciled against an independent pandas implementation",
      "Lineage columns on every raw row: source file, hash, row number, run id",
      "Verenta Incident Insight web product (commercial branch): sign-up with e-mail verification, organisations and roles, API keys, audit log, uploads with column mapping and a DuckDB warehouse per workspace",
      "Production setup rehearsed locally: HTTPS through Caddy, secure cookies, scripted backup and a tested restore",
    ],
    stack: ["Python", "DuckDB", "dbt", "Pandera", "SQL", "Streamlit", "Plotly", "FastAPI", "Next.js", "PostgreSQL", "Docker"],
    metrics: [
      { v: "24,918", l: "incidents from 141,712 real events" },
      { v: "78.4% → 45.6%", l: "SLA met: routed right first time vs reassigned" },
      { v: "63.4%", l: "overall SLA compliance" },
      { v: "36 + 29", l: "pytest tests + dbt data tests on main" },
    ],
    tests: "pytest: 36 on main, 69 on the web-product branch (PostgreSQL in CI) · 28 shared-package tests · dbt build: PASS=37 WARN=0 ERROR=0 (8 models + 29 tests)",
    limits: [
      "98% of incidents were opened March–May 2016; trends outside that window are not representative",
      "Recommendations are associations, not causal claims",
      "Power BI scripts were written but not run (Power BI Desktop doesn't run on macOS)",
    ],
    shots: [
      { src: "ii-web-overview", cap: "Web product: KPIs and filters" },
      { src: "ii-web-charts", cap: "Web product: backlog, resolution, teams" },
      { src: "ii-web-quarantine", cap: "Web product: quarantined rows" },
      { src: "itsi-overview", cap: "Executive overview" },
      { src: "itsi-sla", cap: "SLA performance" },
      { src: "itsi-resolution", cap: "Resolution times" },
      { src: "itsi-backlog", cap: "Backlog ageing" },
      { src: "itsi-teams", cap: "Team performance" },
      { src: "itsi-pipeline", cap: "Pipeline & data quality" },
    ],
    docs: [
      { label: "Architecture", href: gh("it-service-intelligence-platform", "docs/architecture.md") },
      { label: "KPI definitions", href: gh("it-service-intelligence-platform", "docs/kpi_definitions.md") },
      { label: "Data dictionary", href: gh("it-service-intelligence-platform", "docs/data_dictionary.md") },
      { label: "Web service status", href: gh("it-service-intelligence-platform", "docs/saas/SERVICE.md", "commercial") },
      { label: "Deployment guide", href: gh("it-service-intelligence-platform", "docs/saas/DEPLOY.md", "commercial") },
    ],
    run: "make all   # or: docker compose up --build",
    install: `git clone https://github.com/dineshbolla9/it-service-intelligence-platform.git
cd it-service-intelligence-platform
make setup            # creates .venv, installs requirements-dev.txt and the package
source .venv/bin/activate
itsi run              # download (checksum-verified) → ingest → dbt build → export → insights
streamlit run dashboard/app.py

# or, with Docker
docker compose up --build`,
    decisions: [
      { d: "DuckDB + dbt instead of a server database", why: "An embedded columnar warehouse needs no infrastructure, and dbt gives tested, documented SQL models with incremental builds." },
      { d: "Quarantine invalid rows, never drop them", why: "Rows that fail the Pandera contract go to raw.quarantine_events with the reason, so data loss is visible and auditable." },
      { d: "A second, independent KPI implementation", why: "Every headline KPI is recomputed in pandas from the raw CSV and must match the dbt marts; two implementations agreeing is the evidence the SQL is right." },
      { d: "File fingerprints for idempotent loads", why: "SHA-256 of each file is logged, so re-running ingestion skips what is already loaded, and a test asserts monthly batches give the same fact table as one full load." },
      { d: "Report associations, not causes", why: "Recommendations state that reassigned incidents may also be harder ones, rather than claiming reassignment causes SLA breaches." },
    ],
    testsMain: 36,
    demo: { anchor: "incident-analytics", label: "Incident analytics dashboard", what: "Recomputes the KPIs in your browser from 2,269 real events of 423 incidents, with filters." },
    dataNote: "Public UCI dataset #498 (anonymised ServiceNow log), CC BY 4.0",
  },
  {
    id: "dq",
    repo: "automated-data-quality-platform",
    name: "Automated Data Quality",
    short: "DQ",
    tagline: "Every failed check traced to the exact source row.",
    readiness: "Engine & CLI: complete · Web product (Verenta Data Quality): development stage, runs locally, not publicly hosted",
    accent: "var(--c-teal)",
    tags: ["Data Engineering", "Automation", "Analytics", "Full-Stack"],
    problem:
      "Data checks are usually one-off scripts that report \"37 rows failed\" without saying which rows, why, or what to do, and nothing records whether quality is getting better or worse.",
    purpose:
      "Profiles a dataset, validates it against a YAML ruleset, scores it, and writes an Excel exception report a business user can work through row by row, while keeping a history that catches regressions.",
    capabilities: [
      "Profiling: inferred types, nulls, distinct values, patterns, IQR outliers, candidate keys and a draft ruleset",
      "Validation: schema, types, formats (email, UK postcode, phone, URL, UUID), ranges, composite keys, cross-column rules, referential integrity",
      "Severity-weighted score per quality dimension, clean-row rate and a PASS/FAIL gate",
      "12-sheet Excel report plus exceptions.csv and summary.json",
      "CLI, FastAPI upload endpoints and a Streamlit interface",
      "Verenta Data Quality web product (Next.js + FastAPI + PostgreSQL): organisations and roles, versioned rulesets, background checks, run history, downloadable reports and an audit log",
    ],
    advanced: [
      "Ground-truth testing: 18 injected defect types detected with 100% precision and recall",
      "Run fingerprints (SHA-256 of data and ruleset) stored in a SQLite history with a regression check",
      "Safe fixes only, written to a separate cleaned copy with a change log and re-validated",
      "Exit code 2 on a failed quality gate, so it can block a CI pipeline",
      "Spreadsheet formula injection blocked: dataset text is written to Excel as text",
    ],
    stack: ["Python", "pandas", "Pandera", "Pydantic", "Polars", "YAML", "FastAPI", "Streamlit", "Next.js", "PostgreSQL", "SQLite", "Playwright", "Docker"],
    metrics: [
      { v: "218", l: "issues traced to source rows (customers demo)" },
      { v: "100%", l: "precision and recall on 18 injected defect types" },
      { v: "3.0 s", l: "to validate 1,000,000 rows" },
      { v: "86 + 28", l: "pytest tests (incl. 2 browser tests) + shared-package tests on main" },
    ],
    tests: "pytest: 86 tests (incl. PostgreSQL API tests and 2 Playwright browser tests) · 28 shared-package tests · CI: lint, tests, migrations, dependency audits, Docker builds",
    limits: [
      "Whole file held in memory: ~2.5 GB peak at 1M rows; larger files need chunked validation",
      "No statistical drift detection beyond rule pass rates",
      "The single-user API has no authentication; accounts and roles exist only in the web product",
      "Not publicly hosted, no billing and no independent security audit",
    ],
    shots: [
      { src: "dq-web", cap: "Web app: a check" },
      { src: "dq-web-issues", cap: "Web app: issues by row" },
      { src: "dq-summary", cap: "Quality summary" },
      { src: "dq-issues", cap: "Issues traced to rows" },
      { src: "dq-rules", cap: "Rule results" },
      { src: "dq-profile", cap: "Data profile" },
      { src: "dq-fixes", cap: "Before & after safe fixes" },
      { src: "dq-history", cap: "Quality history" },
      { src: "dq-api", cap: "REST API docs" },
    ],
    docs: [
      { label: "Architecture", href: gh("automated-data-quality-platform", "docs/architecture.md") },
      { label: "Rules reference", href: gh("automated-data-quality-platform", "docs/rules_reference.md") },
      { label: "Performance", href: gh("automated-data-quality-platform", "docs/performance.md") },
    ],
    run: "dqp demo && dqp validate ...   # or: docker compose up",
    install: `git clone https://github.com/dineshbolla9/automated-data-quality-platform.git
cd automated-data-quality-platform
make setup            # creates .venv and installs the package with dev tools
make demo             # generates synthetic data and validates it as a batch

# individual commands
dqp profile data/demo/customers.csv --suggest drafts/customers.yaml
dqp validate data/demo/customers.csv --ruleset rulesets/customers.yaml --clean
make api              # http://localhost:8000/docs
make ui               # http://localhost:8501`,
    decisions: [
      { d: "Read every column as text first", why: "Type problems become reportable issues with a row reference instead of a crash or a silent coercion." },
      { d: "Rules in YAML, validated by strict Pydantic models", why: "extra=forbid means a typo such as 'requred' fails at load time instead of silently switching a check off." },
      { d: "A critical-rule gate as well as a score", why: "A weighted score can stay near 100 while a critical rule fails; the gate fails the dataset anyway, and the clean-row rate is reported beside it." },
      { d: "Safe fixes only, to a separate copy", why: "Only meaning-preserving fixes are applied, to a cleaned copy with a change log, which is then re-validated. The original is never modified." },
      { d: "Ground-truth evaluation", why: "Defects are injected into known rows and precision and recall are measured against them: 18 defect types, 100% on both." },
    ],
    testsMain: 86,
    demo: { anchor: "data-quality", label: "Data-quality validation playground", what: "A TypeScript port of the engine validates CSV you paste or pick, against rules you can edit." },
    dataNote: "Synthetic demo data with known defects; also run on the real UCI incident log",
  },
  {
    id: "tc",
    repo: "ai-powered-ticket-classification",
    name: "AI Ticket Classification",
    short: "TC",
    tagline: "Suggests a queue and priority, and knows when to ask a person.",
    readiness: "ML pipeline: research prototype · Web product (Verenta Ticket Triage): development stage, runs locally, not publicly hosted",
    accent: "var(--c-violet)",
    tags: ["AI", "Machine Learning", "Full-Stack", "Automation", "Cloud Engineering"],
    problem:
      "Support tickets are routed by hand and often to the wrong team, and in the incident data, every extra reassignment goes with a lower SLA rate. Fully automatic routing is risky when a model is unsure.",
    purpose:
      "Suggests a queue (10 classes) and priority (3 classes) from the subject and body, with a confidence score and a human-review decision for every prediction.",
    capabilities: [
      "Text cleaning and leakage-safe train/validation/test splitting",
      "Six candidate models compared against a keyword-rules baseline, selected on validation only",
      "Confidence thresholds chosen on validation to hit a target accuracy for auto-suggestions",
      "FastAPI prediction service, CLI and a Streamlit review UI",
      "Experiments tracked in MLflow",
    ],
    advanced: [
      "A fine-tuned MiniLM transformer was tested and did not beat TF-IDF here, so the simpler model was kept",
      "Calibration measured (expected calibration error) and reported next to accuracy",
      "Verenta Ticket Triage web product (Next.js + FastAPI + PostgreSQL): each organisation uploads its own history, trains and evaluates a model, and an admin activates it; review decisions become training data",
      "Every suggestion shows the words behind it and why it needs review; nothing is sent to the requester automatically",
      "CI runs the full pipeline, migrations, audits, Docker builds and Playwright browser tests",
    ],
    stack: ["Python", "scikit-learn", "Sentence-Transformers", "PyTorch", "MLflow", "FastAPI", "Next.js", "PostgreSQL", "Playwright", "Docker"],
    metrics: [
      { v: "0.425", l: "queue macro F1 vs 0.163 for keyword rules" },
      { v: "0.94", l: "queue confidence threshold for auto-suggest" },
      { v: "0.2 ms", l: "per prediction (p50)" },
      { v: "60 + 28", l: "pytest tests (incl. 2 browser tests) + shared-package tests on main" },
    ],
    tests: "pytest: 60 tests (incl. PostgreSQL and 2 Playwright browser tests) · 28 shared-package tests · browser tests pass in CI against the Docker stack",
    limits: [
      "Trained on synthetic, non-commercially licensed tickets (CC BY-NC 4.0); real-world accuracy is unknown",
      "Far from reliable enough to route tickets automatically: every priority prediction goes to review",
      "English only; labels are noisy, priority especially",
    ],
    shots: [
      { src: "tt-web-review", cap: "Web product: suggestion with evidence and review" },
      { src: "tt-web-evaluation", cap: "Web product: model evaluation vs baseline" },
      { src: "tt-web-mapping", cap: "Web product: upload and column mapping" },
      { src: "tt-web-insights", cap: "Web product: review insights" },
      { src: "tc-classify", cap: "Classify a ticket" },
      { src: "tc-evaluation", cap: "Model evaluation" },
      { src: "tc-coverage", cap: "Coverage vs accuracy" },
      { src: "tc-confusion", cap: "Queue confusion matrix" },
    ],
    docs: [
      { label: "Data & licences", href: gh("ai-powered-ticket-classification", "docs/data.md") },
      { label: "Web product status", href: gh("ai-powered-ticket-classification", "docs/saas/SERVICE.md") },
      { label: "Security notes", href: gh("ai-powered-ticket-classification", "docs/saas/SECURITY.md") },
      { label: "Deployment guide", href: gh("ai-powered-ticket-classification", "docs/saas/DEPLOY.md") },
    ],
    run: "make train && make app   # or: docker compose up --build",
    install: `python3.13 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt -e .
ticketclf download          # fetches the dataset and checks its SHA-256
ticketclf prepare
ticketclf train --no-transformer
ticketclf predict "VPN keeps disconnecting after the latest update"
uvicorn ticketclf.api:app --port 8001        # API, docs at /docs
streamlit run app/streamlit_app.py           # review UI

# Docker
docker compose up --build`,
    decisions: [
      { d: "Kept TF-IDF over a fine-tuned transformer", why: "The fine-tuned MiniLM scored 0.321 queue macro F1 against 0.425 for TF-IDF + logistic regression on the same test split, and is far slower, so the simpler model was selected." },
      { d: "Model and threshold chosen on validation only", why: "The test split is used once, for reporting, so the reported scores are not tuned to it." },
      { d: "Leakage-safe split", why: "Near-duplicate tickets (TF-IDF cosine ≥ 0.6) are grouped and kept on one side of the split, so a ticket and its paraphrase never inflate the score." },
      { d: "Human review by default", why: "Only queue suggestions above a 0.94 confidence threshold skip review; no priority threshold met its target, so every priority goes to a person." },
      { d: "Scrub personal data before the model", why: "E-mails, phone, card and IBAN numbers are replaced with typed tokens at training and prediction time, so the model and logs never see them." },
    ],
    testsMain: 60,
    demo: { anchor: "ticket-classifier", label: "Ticket classifier", what: "Trains a Naive Bayes model in your browser on the repository's 920 MIT-licensed synthetic tickets, evaluates it and classifies your text." },
    dataNote: "Synthetic tickets by Tobi Bueck (Hugging Face), CC BY-NC 4.0",
  },
];

// Real result data used by the interactive demos.
export const slaByReassign = [
  { k: "0", v: 78.4 }, { k: "1", v: 57.1 }, { k: "2", v: 39.9 }, { k: "3", v: 32.9 }, { k: "4", v: 25.2 }, { k: "5+", v: 14.3 },
];

// reports/coverage_queue.csv (test split)
export const coverageQueue: { t: number; cov: number; acc: number }[] = [
  [0.2, 0.9991, 0.4361], [0.25, 0.9893, 0.437], [0.3, 0.9584, 0.447], [0.35, 0.8985, 0.4645], [0.4, 0.8235, 0.4823],
  [0.45, 0.7382, 0.4991], [0.5, 0.6487, 0.5198], [0.55, 0.5566, 0.5473], [0.6, 0.4794, 0.5675], [0.65, 0.4199, 0.5847],
  [0.7, 0.353, 0.6189], [0.75, 0.2892, 0.6489], [0.8, 0.2301, 0.6797], [0.85, 0.1782, 0.7139], [0.9, 0.1367, 0.7712],
  [0.94, 0.1003, 0.8376], [0.95, 0.0917, 0.8598],
].map(([t, cov, acc]) => ({ t, cov, acc }));

// README + reports/model_comparison.csv + finetune_results.json (test macro F1)
export const modelF1 = [
  { m: "Keyword rules (baseline)", q: 0.163, p: 0.365 },
  { m: "TF-IDF + logistic regression", q: 0.425, p: 0.469, sel: true },
  { m: "TF-IDF + linear SVM", q: 0.396, p: 0.46 },
  { m: "TF-IDF + Complement NB", q: 0.338, p: 0.454 },
  { m: "MiniLM embeddings + LR", q: 0.32, p: 0.398 },
  { m: "MiniLM fine-tuned (6 epochs)", q: 0.321, p: 0.457 },
];

export const dqDatasets = [
  { name: "customers", rows: 5008, score: 99.8, clean: 95.8, issues: 218, status: "FAIL", why: "duplicate customer ids (critical rule)" },
  { name: "products", rows: 120, score: 100, clean: 100, issues: 0, status: "PASS", why: "no issues" },
  { name: "orders", rows: 20000, score: 99.94, clean: 99.2, issues: 158, status: "FAIL", why: "orders referencing customers that don't exist (critical rule)" },
];

export type ArchNode = { id: string; label: string; layer: string; desc: string; tech: string[] };
export type Arch = { product: ProductId; layers: string[]; nodes: ArchNode[]; edges: [string, string][] };

export const architectures: Arch[] = [
  {
    product: "itsi",
    layers: ["Sources", "Ingestion", "Warehouse", "Transform", "Serving"],
    nodes: [
      { id: "src", layer: "Sources", label: "Event log & batches", desc: "UCI #498 CSV (141,712 events) and batch files in CSV, Parquet or JSONL.", tech: ["CSV", "Parquet", "JSONL"] },
      { id: "fp", layer: "Ingestion", label: "Fingerprint", desc: "Each file is SHA-256 hashed and logged in meta.load_log, so a re-run skips files already loaded.", tech: ["Python", "SHA-256"] },
      { id: "contract", layer: "Ingestion", label: "Data contract", desc: "Type coercion plus a Pandera contract. Valid rows continue; invalid rows go to a quarantine table with the reason.", tech: ["Pandera"] },
      { id: "dedup", layer: "Ingestion", label: "De-duplicate", desc: "Event-level de-duplication on (number, sys_mod_count, sys_updated_at) handles overlapping extracts. One transaction per file.", tech: ["DuckDB"] },
      { id: "raw", layer: "Warehouse", label: "Raw + quarantine", desc: "raw.incident_events with lineage columns (_source_file, _source_sha256, _source_row, _run_id); raw.quarantine_events for rejects.", tech: ["DuckDB"] },
      { id: "stg", layer: "Transform", label: "dbt staging", desc: "Incremental on _loaded_at and unique on event_id, so only new events are processed.", tech: ["dbt", "SQL"] },
      { id: "life", layer: "Transform", label: "Incident lifecycle", desc: "One row per incident: final attributes and lifecycle timestamps built with window functions over the event log.", tech: ["dbt", "SQL"] },
      { id: "marts", layer: "Transform", label: "Star schema & KPI marts", desc: "fct_incidents, dim_date and pre-aggregated marts. 29 dbt tests check totals reconcile and nothing resolves before it opens.", tech: ["dbt"] },
      { id: "dash", layer: "Serving", label: "Streamlit dashboard", desc: "Read-only DuckDB connection, parameterised queries (injection-tested), every tab checked with AppTest.", tech: ["Streamlit", "Plotly"] },
      { id: "pbi", layer: "Serving", label: "Power BI feed", desc: "Parquet/CSV exports with DAX and M scripts using the same KPI definitions (scripts not executed on macOS).", tech: ["Parquet", "Power BI"] },
      { id: "insight", layer: "Serving", label: "Insights report", desc: "itsi insights writes recommendations from computed results, reconciled against an independent pandas implementation.", tech: ["Python"] },
    ],
    edges: [["src", "fp"], ["fp", "contract"], ["contract", "dedup"], ["dedup", "raw"], ["raw", "stg"], ["stg", "life"], ["life", "marts"], ["marts", "dash"], ["marts", "pbi"], ["marts", "insight"]],
  },
  {
    product: "dq",
    layers: ["Inputs", "Core engine", "Observability", "Interfaces & outputs", "Web product"],
    nodes: [
      { id: "files", layer: "Inputs", label: "Datasets", desc: "CSV, TSV, XLSX, Parquet, JSON or JSONL. Every column is read as text first, so type problems become reportable issues with a row reference.", tech: ["pandas", "Polars"] },
      { id: "rules", layer: "Inputs", label: "YAML ruleset", desc: "Rules live in YAML, validated by Pydantic models with extra=forbid, so typos fail loudly at load time.", tech: ["YAML", "Pydantic"] },
      { id: "profile", layer: "Core engine", label: "Profiler", desc: "Types, nulls, distributions, IQR outliers, candidate keys, and a draft ruleset (dqp profile --suggest).", tech: ["pandas"] },
      { id: "engine", layer: "Core engine", label: "Validation engine", desc: "Pandera type checks plus vectorised rules: formats, ranges, composite keys, cross-column and cross-dataset rules.", tech: ["Pandera", "pandas"] },
      { id: "score", layer: "Core engine", label: "Scoring", desc: "Severity-weighted average of rule pass rates (critical 4, high 3, medium 2, low 1), per dimension, with a critical-rule gate.", tech: ["Python"] },
      { id: "fix", layer: "Core engine", label: "Safe remediation", desc: "Only meaning-preserving fixes, written to a cleaned copy with a change log, then re-validated. The original is never modified.", tech: ["pandas"] },
      { id: "hist", layer: "Observability", label: "Run history", desc: "SHA-256 fingerprints of data and ruleset, per-rule results over time in SQLite.", tech: ["SQLite"] },
      { id: "reg", layer: "Observability", label: "Regression check", desc: "Flags a score drop, newly failing rules or more failures than the last run.", tech: ["Python"] },
      { id: "cli", layer: "Interfaces & outputs", label: "CLI · API · UI", desc: "dqp CLI (exit code 2 on a failed gate), FastAPI upload endpoints and a Streamlit interface share one core.", tech: ["FastAPI", "Streamlit"] },
      { id: "report", layer: "Interfaces & outputs", label: "Reports", desc: "12-sheet Excel report, exceptions.csv and summary.json in a new run folder.", tech: ["XlsxWriter"] },
      { id: "web", layer: "Web product", label: "Multi-tenant app", desc: "Next.js front end and FastAPI back end: organisations upload datasets, version their rules, run background checks and download reports. Runs locally, not deployed.", tech: ["Next.js", "FastAPI"] },
      { id: "pg", layer: "Web product", label: "PostgreSQL + audit", desc: "Accounts, organisations and roles, ruleset versions, run history and an audit log. Uploaded originals are kept read-only.", tech: ["PostgreSQL", "Alembic"] },
    ],
    edges: [["engine", "web"], ["web", "pg"], ["files", "profile"], ["files", "engine"], ["rules", "engine"], ["engine", "score"], ["engine", "fix"], ["fix", "engine"], ["score", "hist"], ["hist", "reg"], ["score", "report"], ["cli", "engine"]],
  },
  {
    product: "tc",
    layers: ["Data", "Training", "Model registry", "Serving", "Web product"],
    nodes: [
      { id: "data", layer: "Data", label: "Ticket dataset", desc: "Synthetic support tickets (CC BY-NC 4.0), English only. Empty texts and exact duplicates dropped, including conflicting-label copies.", tech: ["pandas"] },
      { id: "split", layer: "Data", label: "Leakage-safe split", desc: "11,669 / 2,334 / 2,334 tickets for train / validation / test. Near-duplicates (cosine ≥ 0.6) are grouped so a ticket and its paraphrase never straddle the split.", tech: ["scikit-learn"] },
      { id: "train", layer: "Training", label: "Candidate models", desc: "Keyword rules, TF-IDF + LR / SVM / NB, MiniLM embeddings and a fine-tuned MiniLM, tuned by grid search.", tech: ["scikit-learn", "PyTorch"] },
      { id: "evalx", layer: "Training", label: "Evaluation", desc: "Macro F1, per-class metrics, confusion matrices, calibration (ECE) and coverage vs accuracy, all on the held-out test split.", tech: ["MLflow", "matplotlib"] },
      { id: "thr", layer: "Model registry", label: "Review policy", desc: "Thresholds chosen on validation to reach a target accuracy. Queue: 0.94. Priority: no threshold reached 75%, so all go to review.", tech: ["Python"] },
      { id: "bundle", layer: "Model registry", label: "Versioned bundle", desc: "Models and thresholds per target, saved with version, metrics and dataset metadata, and loaded by the service.", tech: ["joblib", "MLflow"] },
      { id: "api", layer: "Serving", label: "Prediction API", desc: "FastAPI service returns queue, priority, confidence and a review decision. About 0.2 ms per ticket (p50).", tech: ["FastAPI"] },
      { id: "ui", layer: "Serving", label: "Review UI", desc: "Streamlit app to classify tickets and inspect the evaluation.", tech: ["Streamlit"] },
      { id: "web", layer: "Web product", label: "Multi-tenant app", desc: "Next.js front end and FastAPI back end: organisations upload their own history, train, compare and activate models. Development stage, not deployed.", tech: ["Next.js", "FastAPI"] },
      { id: "pg", layer: "Web product", label: "PostgreSQL + security", desc: "Tenant isolation, roles, hashed API keys, CSRF protection, rate limits and an append-only audit log.", tech: ["PostgreSQL", "Alembic"] },
    ],
    edges: [["data", "split"], ["split", "train"], ["train", "evalx"], ["evalx", "thr"], ["thr", "bundle"], ["bundle", "api"], ["api", "ui"], ["bundle", "web"], ["web", "pg"]],
  },
];

export const practices = [
  { t: "Data contracts", d: "Validated at the boundary with Pandera and Pydantic. Bad rows are quarantined with a reason, never silently dropped.", e: "ITSI · DQ" },
  { t: "Reconciliation tests", d: "KPIs computed in dbt are checked against an independent pandas implementation.", e: "ITSI" },
  { t: "Idempotent pipelines", d: "SHA-256 file fingerprints and event keys make re-runs safe; incremental loads equal a full load.", e: "ITSI" },
  { t: "Ground-truth evaluation", d: "Defects injected into known rows, then precision and recall measured against them.", e: "DQ" },
  { t: "Honest model selection", d: "Models chosen on validation only, compared with baselines, and the transformer dropped when TF-IDF won.", e: "TC" },
  { t: "Human-in-the-loop", d: "Confidence thresholds route uncertain predictions to a person instead of guessing.", e: "TC" },
  { t: "CI on every push", d: "Lint (ruff), tests, dependency audits, Docker builds and browser tests in GitHub Actions.", e: "All three" },
  { t: "Documented limits", d: "Every README states what doesn't work yet: data coverage, licences, security gaps.", e: "All three" },
];

export const timeline = [
  { when: "Sep 2026 – Sep 2028", what: "MSc Data Science with Professional Practice", where: "University of Surrey", kind: "edu", detail: "Expected Sep 2028. Seeking a 12-month placement from June 2027." },
  { when: "Dec 2026", what: "Three open-source data products", where: "github.com/dineshbolla9", kind: "proj", detail: "IT Service Intelligence, Automated Data Quality and AI Ticket Classification, each with CI." },
  { when: "Jun 2025 – Mar 2026", what: "Business Analyst", where: "ServiceNow · Hyderabad, India", kind: "work", detail: "Led UAT for 5+ platform releases, all live with zero critical defects. Owned weekly and monthly KPI reporting on SLA compliance, incidents and change volumes. Wrote BRD/FRS documents and mapped 10+ workflows." },
  { when: "2021 – 2025", what: "BTech, Computer Science & Information Technology", where: "KL University, India", kind: "edu", detail: "First Class (CGPA 7.87/10). Modules included data warehousing and mining, big data analytics and advanced databases." },
  { when: "Jul 2024 – Oct 2024", what: "Data Science Intern", where: "NextHub Technologies · Hyderabad", kind: "work", detail: "Cleaned and validated large satellite datasets in Python and Excel. Co-authored 2 published papers on AI for satellite-image analysis." },
  { when: "2024", what: "Two published papers", where: "KL University Academic Review", kind: "pub", detail: "Satellite imagery and deep neural architectures for precision water-body segmentation; AI approaches to environmental monitoring." },
];

export const TESTS_MAIN = { pytest: 36 + 86 + 60, dbt: 29 };

export const sections = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "technology", label: "Technology" },
  { id: "products", label: "Products" },
  { id: "architecture", label: "Architecture" },
  { id: "engineering", label: "Engineering" },
  { id: "experience", label: "Experience" },
  { id: "github", label: "GitHub" },
  { id: "cv", label: "CV" },
  { id: "contact", label: "Contact" },
];
