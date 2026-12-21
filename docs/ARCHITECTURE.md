# Architecture

## Overview

A statically exported Next.js site. Every page is pre-rendered at build time and served by
GitHub Pages over HTTPS; there is no server at runtime. Anything that looks dynamic runs in the
visitor's browser on data shipped with the site, or calls the public GitHub API directly.

```
            build time (GitHub Actions)                         run time (browser)
 ┌───────────────────────────────────────────┐        ┌──────────────────────────────────┐
 │ src/lib/data.ts  ─┐                        │        │ static HTML + CSS (no JS needed  │
 │ GitHub REST API ──┼─► next build ─► out/ ──┼──────► │ to read any content)             │
 │ public/data/*.json┘   (static export)      │ Pages  │ hydrated islands:                │
 └───────────────────────────────────────────┘        │  • 3D hero (three, lazy)          │
                                                       │  • demos: DQ engine, classifier,  │
                                                       │    incident KPIs (pure TS)        │
                                                       │  • GitHub live refresh (cached)   │
                                                       │  • contact form (mailto/endpoint) │
                                                       └──────────────────────────────────┘
```

## Directory layout

```
src/
  app/                 routes: / , /projects/[slug]/ , /demos/ , sitemap, robots, OG images
  components/          page sections and shared UI (Nav, Hero, Products, …)
  features/
    dq-playground/     engine.ts (port of dqp engine subset) + Playground.tsx
    ticket-classifier/ nb.ts (tokeniser, Naive Bayes, evaluation), rules.ts (repo baseline) + UI
    incident-dashboard/kpis.ts (port of itsi reference KPIs) + Dashboard.tsx
  lib/                 data.ts (single source of truth), github.ts, ui.ts, csv.ts, contact.ts
public/
  data/                demo datasets (licensed, attributed, lazy-fetched)
  img/                 screenshots (WebP), social images
  cv.pdf               the CV
tests/
  unit/                Vitest: engines, data integrity, contact validation
  e2e/                 Playwright: navigation, pages, demos, a11y (axe), responsive, links
scripts/               check-links.mjs (internal link checker over out/)
docs/                  audit, architecture, plan, standards, release report, launch kit
```

## Key decisions

| Decision | Reason |
| --- | --- |
| Keep static export on GitHub Pages | Already deployed and working, free, HTTPS by default, no server to secure. Nothing on the site needs server-side code. |
| Demos run in the browser in TypeScript | GitHub Pages cannot host the Python services. Rather than fake an API, the logic that matters (validation rules and scoring, keyword baseline, a trainable text classifier, KPI reconciliation) is re-implemented in TypeScript and unit-tested. Each demo states what it is and is not. |
| Ticket demo trains its own model live | The repository's production model is trained on CC BY-NC data that cannot be redistributed. The demo instead trains a multinomial Naive Bayes model in the browser on the repository's 920 MIT-licensed synthetic tickets, evaluates it on a held-out split, and compares it with the repository's own keyword rules. Its scores say nothing about real tickets, and the page says so. |
| Self-hosted Geist fonts (`geist` package) | Removes the build-time dependency on Google Fonts, which broke builds offline and behind proxies, and avoids a third-party request. |
| No Framer Motion or React Three Fiber | Reveals are CSS transitions driven by one IntersectionObserver; the hero uses plain Three.js loaded on demand. Adding a motion library would cost bundle size for effects the site already has. |
| Data fetched lazily | Demo datasets (`public/data/*.json`) are fetched only when a demo opens, so they never block first paint. |
| GitHub API: build snapshot + live refresh | The page renders with data captured at build time (authenticated with the workflow's token, never shipped to the browser) and refreshes from the public API on demand, cached for 15 minutes per session to stay inside the 60 requests/hour anonymous limit. |
| Contact: configurable endpoint, honest fallback | Static hosting cannot send email. If `NEXT_PUBLIC_CONTACT_ENDPOINT` (e.g. a Formspree form) is set, the form posts there and reports success only on a 2xx response; otherwise it opens the visitor's mail app and says nothing has been sent yet. |

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `GITHUB_TOKEN` | Build only (Actions provides it) | Raises the GitHub API rate limit for the build-time snapshot. Never exposed to the browser. Optional locally. |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | Build | Optional form-service URL. Public by design (it is a form endpoint, not a secret). |
| `PLAYWRIGHT_BASE_URL` | Tests | Optional; defaults to the local static server started by the test runner. |
