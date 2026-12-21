# LinkedIn launch (draft, not posted)

Nothing here has been published. Post it yourself, or tell me to prepare changes, after the site is live.

Assets (served by the site after deploy): preview image `https://dineshbolla9.github.io/og/home.png` (1200×630), profile banner `https://dineshbolla9.github.io/og/linkedin-banner.png` (1584×396; left side is clear for your profile photo). Download the banner from the live URL or from `out/og/linkedin-banner.png` after `npm run build`.

## Post

I've rebuilt my portfolio around evidence rather than adjectives.

Three open-source data products, each with CI, tests and a case-study page that includes the limitations:

• IT Service Intelligence Platform: reconciles a public ServiceNow incident event log (141,712 events) into 24,918 incidents, with SLA and MTTR KPIs and dbt data tests.
• Automated Data Quality Platform: declarative rules, severity-weighted scoring and a pass/fail gate; 100% precision and recall on its 18 injected defect types.
• AI-Powered Ticket Classification: macro F1 0.425 against a 0.163 keyword baseline on 16,337 tickets, with low-confidence tickets routed to a person.

The part I'm happiest with: the demos page. The data-quality engine, a Naive Bayes ticket classifier and the incident KPIs run in your browser, ported from the Python and checked against the Python outputs in tests. Nothing is a recording or a mock API, and the sample data is labelled.

Built with Next.js, TypeScript, Three.js and Playwright. No cookies or tracking.

I'm studying MSc Data Science at the University of Surrey and looking for a 12-month data, ML or data-engineering placement in the UK from June 2027.

https://dineshbolla9.github.io

#DataEngineering #MachineLearning #DataScience #OpenSource

## Link check (2026-12-21)

GitHub repos and LinkedIn profile resolve (LinkedIn returns 405 to automated HEAD requests). The `/demos/` and `/projects/*` URLs return 404 on the live site until this branch is deployed: verify them after merging.
