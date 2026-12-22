# dineshbolla9.github.io

Portfolio of Dinesh Kumar Bolla: three open-source data products, in-browser demos built on the real project logic, case-study pages, CV and contact. Live at https://dineshbolla9.github.io.

Next.js 16 (static export) · React 19 · TypeScript · hand-written CSS · Three.js (hero, loaded on demand). No cookies, no analytics, no tracking.


## Screenshots

Captured from the live site with `node scripts/screenshots.mjs` (dark theme, reduced motion).

| Home | Live demos |
|---|---|
| ![Home page, desktop](docs/screenshots/home-desktop.png) | ![Demos page, desktop](docs/screenshots/demos-desktop.png) |
| ![Project case study, desktop](docs/screenshots/project-desktop.png) | ![Home page, mobile](docs/screenshots/home-mobile.png) |

## What's here

| Route | Content |
|---|---|
| `/` | Hero (3D, with 2D fallback), about, skills, products, architecture explorer, engineering, experience, live GitHub status, CV, contact |
| `/demos/` | Data-quality playground, ticket classifier, incident analytics dashboard. All run in the browser |
| `/projects/<repo>/` | One case study per repository: problem, architecture, stack, decisions, tests, limitations, install |
| `/og/*.png` | Social previews (1200×630) and a LinkedIn banner (1584×396), rendered at build time |

The demos are TypeScript ports of the Python logic, checked against golden outputs produced by the Python code (`tests/golden/`). Demo data is labelled in `public/data/NOTICE.md`.

## Run it

```bash
npm ci
npm run dev        # http://localhost:3210
```

## Checks

```bash
npm run typecheck      # tsc
npm run lint           # oxlint
npm test               # vitest: engines reconcile with Python goldens, contact validation
npm run build          # static export to out/
npm run check:links    # every internal link and anchor in out/
npm run test:e2e       # Playwright (desktop + mobile), axe a11y, demos, contact, reduced motion
npm run check          # all of the above
```

`npx playwright install chromium` once before the e2e tests. `node scripts/check-links.mjs --external` also requests external links (LinkedIn answers HEAD requests with 405; that is bot protection, not a broken link).

## Environment variables

See `.env.example`. All optional: `GITHUB_TOKEN` (build-time only), `NEXT_PUBLIC_CONTACT_ENDPOINT` (form service URL; without it the form opens the visitor's email app and says so), `PLAYWRIGHT_BASE_URL`.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml` (typecheck, lint, unit tests, build, link check, then GitHub Pages). `ci.yml` runs the full suite including e2e on every branch and PR. A daily cron rebuilds to refresh the GitHub status snapshot.

**Rollback:** re-run the deploy workflow on an earlier green commit (Actions → Deploy site → Run workflow on that ref), or `git revert` the bad commit on `main`.

## Updating content

Text, projects, metrics and timeline live in `src/lib/data.ts`. Replace the CV by overwriting `public/cv.pdf`. Regenerate demo data with `scripts/build-demo-data.mjs`. Regenerate goldens as described in `tests/golden/README.md`.

## Docs

`docs/PROJECT_AUDIT.md`, `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/QUALITY_STANDARDS.md`, `docs/LINKEDIN_LAUNCH.md`, `FINAL_PORTFOLIO_RELEASE_REPORT.md`.
