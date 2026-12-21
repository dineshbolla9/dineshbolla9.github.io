# Demo data

- `incident-events.json`: 2,269 event rows sampled from the UCI "Incident management process enriched event log" (dataset #498), CC BY 4.0. Amaral, Fantinato & Peres (2018). Reduced to 14 columns. https://archive.ics.uci.edu/dataset/498
- `tickets.json`: 920 synthetic support tickets generated from phrase templates by the ai-powered-ticket-classification repository (MIT). No real customer text.
- The data-quality sample is 13 invented customer rows embedded in `src/features/dq-playground/samples.ts`.

Regenerate with `node scripts/build-demo-data.mjs <itsi-repo> <ticket-repo>`.
