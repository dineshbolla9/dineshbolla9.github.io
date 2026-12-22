# Final release report

Branch `feat/portfolio-v4` (from `main@5185861`). Date of last verification: 2026-12-21. Status of each item uses: **VERIFIED** (executed, evidence below), **NOT VERIFIED**, **BLOCKED** (external access), **NEEDS YOU**.

## 1. Features

| Feature | Status | Evidence |
|---|---|---|
| Home page, nav, theme toggle (dark/light, persisted) | VERIFIED | e2e: load, overflow, axe in both themes, toggle persists |
| 3 case-study pages `/projects/<repo>/` with install, architecture, decisions, tests, limitations | VERIFIED | e2e project-page test; build emits 3 static pages |
| `/demos/` data-quality playground | VERIFIED | Unit: engine output equals Python golden (score 95.929, 11 issues). e2e: renders, reacts to edits, rejects invalid rules |
| Ticket classifier (Naive Bayes trained in-browser on synthetic data) | VERIFIED | Unit tests; e2e trains and classifies. It scores 1.000 queue F1 because the data is templated; the page says so and cites the real 0.425 vs 0.163 result |
| Incident dashboard | VERIFIED | Unit: KPIs equal the Python golden (423 incidents, SLA 65.96%). e2e: pipeline counts shown |
| Social previews 1200×630 ×4 + LinkedIn banner | VERIFIED locally | Real `.png` files in `out/og/`; viewed. Scraper rendering on LinkedIn NOT VERIFIED until deployed |
| Contact form: validation, honeypot, timing check, honest fallback | VERIFIED | Unit + e2e. Delivery itself: **BLOCKED** (no form-service account); form opens the email app and says it isn't sent until the user sends |
| GitHub status section, CV section | PRE-EXISTING; `/cv.pdf` is a real 1-page PDF (e2e checks `%PDF`) | |
| Videos section | REMOVED: it showed three "Recording pending" boxes | |
| 404 page | VERIFIED | link checker |
| Sitemap (home, demos, 3 projects), robots | VERIFIED | e2e |

## 2. Tests executed (all run on this machine, 2026-12-21)

- `tsc --noEmit`: clean. `oxlint`: 0 warnings, 0 errors.
- `vitest`: 35 / 35 passed (4 files).
- `next build`: success, static export.
- `check:links`: 8 pages, 431 internal references, no broken links. External: 34 unique; all resolved except LinkedIn (405 to HEAD, bot protection) and the 4 new site URLs (404 until deployed).
- Playwright: 54 / 54 passed (desktop Chrome + Pixel 7): console errors, h1, canonical/og tags, horizontal overflow, axe WCAG 2.2 AA (serious/critical = 0) on every route, light and dark themes, demos, contact, CV/OG/sitemap files, reduced motion.
- Defects found and fixed by these tests: hydration mismatch from a timing value in SSR, mobile overflow in demo and project grids, light-theme contrast, a mislabelled search button, missing 404 `#main`.
- Not run: Firefox/Safari (only Chromium installed); Lighthouse/Core Web Vitals; `npm audit`; the ITSI Python suite locally (certificate failure installing dbt; its CI is green on main).

## 3. Performance, accessibility, security

- Performance: NOT MEASURED with Lighthouse. Known: JS chunks 1.5 MB total on disk; Three.js loads only on desktop-width, non-reduced-motion hero; demo data (28 KB gzipped each) is fetched only when a demo scrolls into view; fonts self-hosted.
- Accessibility: axe passes as above. Manual screen-reader testing NOT DONE.
- Security: no secrets in repo (`.env*` ignored, `.env.example` only); `GITHUB_TOKEN` is build-time only; no cookies/analytics. Dependency audit NOT RUN. Demo data is public or synthetic.

## 4. Claim verification (against the documents you supplied)

- Verified: ServiceNow Software Development India Pvt Ltd, Business Analyst, 12 Jun 2025 – 31 Mar 2026 (experience letter). University of Surrey MSc, 21 Sep 2026 – 21 Sep 2028 (offer statement). BTech CS&IT (Data Science & Big Data Analytics), KL University, First Class (provisional certificate).
- **Discrepancy for you to decide:** the University's official course title is "Data Science with Professional Postgraduate Year MSc". The site and your brief say "with Professional Practice". I did not change it.
- Not verifiable from any supplied document: "UAT on 5+ releases, zero critical defects", CGPA 7.87, and the two 2024 papers. They were already on the site; supply evidence or confirm.
- Privacy: I read the CAS statement and the letter only to check facts. Nothing from them (passport, CAS, student number, fees, DOB) is in the repo or site. I did not use the passport photo.
- The CV PDF still shows older test counts than the site (site: 211 on main). Edit the CV and replace `public/cv.pdf`.

## 5. Blockers and decisions for you

1. ~~Merge and deploy~~ **Done (approved).** `main` fast-forwarded to a5fad04; the Deploy workflow published it. Verified on the live site: `/`, `/demos/`, the three `/projects/*/` pages, `/cv.pdf` (application/pdf), `/og/home.png`, `/og/linkedin-banner.png`, `/robots.txt`, `/sitemap.xml` all return 200; a missing path returns 404; canonical and og:image point at https://dineshbolla9.github.io; no horizontal overflow on `/demos/`. CI on the branch (run #1) was green. Not re-run against the live site: the Playwright suite and external social-card scrapers (LinkedIn Post Inspector).
2. Contact delivery needs a form-service endpoint (free tiers exist); set `NEXT_PUBLIC_CONTACT_ENDPOINT`.
3. Custom domain / professional email: not purchased (cost). GitHub Pages is free and sufficient.
4. LinkedIn: draft in `docs/LINKEDIN_LAUNCH.md`; not posted.
5. Python apps are not hosted (cost/infrastructure); demos are browser ports instead.

## 6. Maintenance

See README: checks, rollback (re-run deploy on an earlier commit or `git revert`), content updates in `src/lib/data.ts`, dependency updates via Dependabot PRs gated by CI.


## Addendum: post-deploy audits (2026-12-22)

- `npm audit`: 0 vulnerabilities.
- Lighthouse (live site, headless Chrome, simulated throttling): accessibility 100 on `/` and a project page, 99 on `/demos/` (heading-order; fixed afterwards, to be re-checked on the live site once deployed); best practices 100 and SEO 100 on all three pages tested. Performance 100 on `/demos/` and the project page. The home page scored 76 on the first run (TBT 1,110 ms mobile) but three immediate re-runs on the live site, after the final deploy, scored 100 (TBT 0-10 ms, LCP about 1.1 s, CLS 0); the first result was a noisy cold run, and a local build also scored 100. No performance fix was needed. Lab numbers, not field data; not re-run on `/demos/` after the heading fix.
- Cross-browser e2e (Playwright): Chromium desktop, Pixel 7, WebKit desktop and iPhone 14 profiles all pass the full suite. **Firefox not verified**: the Playwright Firefox build would not launch on this machine ("Could not find profile folder"); it is not in the config.
- Still not done: manual screen-reader testing. README screenshots added (`docs/screenshots/`).
