# Project audit

Audit of `dineshbolla9/dineshbolla9.github.io` and the three project repositories, carried out on
2026-12-20 before the v4 work began. Every finding below was checked against the code, the
repositories or the live site; nothing is inferred.

## 1. What exists

| Item | Finding |
| --- | --- |
| Local folder | `~/Downloads/portfoilio` was empty apart from `.claude/`. All work starts from a fresh clone of the GitHub repository. |
| Repository | `main` at `5185861` ("Add section backgrounds and tighten copy"), 12 commits. Branches `feat/portfolio-v3`, `profile-refresh`, `itsi-count`, `chore/ci-hardening`, `content/dq-web-product` are already merged or superseded; three open Dependabot branches bump `deploy-pages`, `setup-node` and `upload-pages-artifact`. |
| Stack | Next.js 16 (App Router, `output: "export"`), React 19, TypeScript 7, Tailwind CSS 4 (only the import; styling is hand-written CSS with design tokens), Three.js 0.187 loaded on demand. 4 runtime dependencies. |
| Deployment | GitHub Actions workflow `deploy.yml`: `npm ci → tsc → next build → upload-pages-artifact → deploy-pages` on push to `main`, plus a daily rebuild that refreshes the build-time GitHub snapshot. Actions are pinned to commit SHAs. No Netlify configuration exists, so GitHub Pages is the only deployment and there is no risk of a duplicate one. |
| Live site | `https://dineshbolla9.github.io/` returns 200 over HTTPS, `cv.pdf` 200 (94 KB, 1 page), `robots.txt` 200, `og.jpg` 200. `sitemap.xml` returned a transient 503 from the Pages CDN once during the audit. `/projects/` returns 404 (no project pages). |
| Sections | Hero (Three.js scene with a 2D canvas fallback), About, Technology constellation, Products (tabbed), Videos, Architecture explorer, Engineering practices, Experience timeline, GitHub live status, CV, Contact, Footer, ⌘K command palette, dark and light themes. |
| CV | `public/cv.pdf` exists and is linked correctly (download and open-in-browser). Content read and used as the source of truth for experience and education. |

## 2. Strengths worth keeping

* Every figure on the site is traced to a README, report or the CV, and `src/lib/data.ts` is a single
  source of truth. Limitations and "not deployed" states are stated plainly.
* The Three.js hero is lazy-loaded, skipped on narrow screens, with reduced motion and without
  WebGL, and pauses off-screen.
* The contact form never claims delivery it cannot confirm, has a honeypot and a minimum fill time,
  and falls back to a clearly labelled `mailto:` hand-off.
* The GitHub integration uses a build-time snapshot plus an on-demand, session-cached live refresh,
  and keeps the token server-side (build only).
* Semantic landmarks, a skip link, `aria-*` on interactive widgets, and a working light theme.

## 3. Defects and gaps

| # | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| A1 | High | **No automated tests at all.** `npm run lint` is only `tsc --noEmit`; there is no oxlint, no unit, component, end-to-end, accessibility or link test. | `package.json` |
| A2 | High | **Test counts disagree across sources.** ITSI: site says 36 on `main`, README says 34, CV says 34. DQ: site says 86, README says 72 + 28 shared + 2 browser, CV says 61. TC: site says 60 + 28, README says 55 + 27. The hero's "272 automated tests" sums branch-only and double-counted shared tests. | READMEs, CV, `data.ts` |
| A3 | High | **The "demos" replay recorded results; none runs real logic** on data the visitor can change (apart from the DQ score formula sliders). The brief asks for a working validation playground, classifier and incident dashboard. | `Demos.tsx` |
| A4 | High | **No individual project pages.** Everything lives in one tab panel, so a project cannot be linked to, indexed or shared. | Route list from `next build` |
| A5 | Medium | **Social preview image is 1200 × 300.** LinkedIn and X expect about 1.91 : 1 (1200 × 627/630); a 4 : 1 image is cropped or shown as a small thumbnail. | `file public/img/og.jpg` |
| A6 | Medium | **Build depends on Google Fonts at build time** (`next/font/google`). Builds fail offline or behind a proxy, which is what happened in this audit. | Build log |
| A7 | Medium | **Videos section shows three "Recording pending" boxes.** Honest, but it puts three empty states in front of recruiters and takes a nav slot. | `Videos.tsx` |
| A8 | Medium | Sitemap lists only `/`. No per-project metadata or structured data. | `sitemap.ts` |
| A9 | Low | `@types/node` 26 and TypeScript 7 in `devDependencies`, Node 22 in CI: works, but CI and local versions are not pinned together. | `package.json`, `deploy.yml` |
| A10 | Low | No `.env.example`; `GITHUB_TOKEN` and `NEXT_PUBLIC_CONTACT_ENDPOINT` are documented only in code comments. README is four lines. | Repository |
| A11 | Low | The CV PDF's test counts (34 pytest / 61 tests) are older than the repositories. The PDF is the owner's document and is **not** edited here; see the release report. | `cv.pdf` |

## 4. Project repositories

| Repository | Licence | Default branch | Notes |
| --- | --- | --- | --- |
| `it-service-intelligence-platform` | MIT code, CC BY 4.0 data sample | `main` (+ `commercial` web-product branch) | 7 dashboard screenshots, dbt project, pytest suite, `tests/fixtures/sample_incident_events.csv` = all 2,269 events of 423 real incidents (UCI #498, CC BY 4.0). |
| `automated-data-quality-platform` | MIT | `main` | Engine in `src/dqp/engine.py` (700 lines), rulesets in YAML, FastAPI + Next.js web product, Playwright tests. |
| `ai-powered-ticket-classification` | MIT code; training data CC BY-NC 4.0 (not redistributed) | `main` | `tests/fixtures/synthetic_tickets.csv` = 920 invented tickets, MIT, generated by `synthetic.py`. Metrics in `reports/*.csv/json`. |

Test suites were installed and run locally to settle A2; the verified counts are recorded in
`FINAL_PORTFOLIO_RELEASE_REPORT.md` and used on the site.

## 5. Performance and accessibility baseline

* Static export: 4.5 MB total `out/`, most of it the 58 WebP screenshots, which are lazy-loaded.
* Three.js is a separate chunk fetched only on capable devices after first paint.
* Reveal animations are CSS-only and disabled with `prefers-reduced-motion`.
* No automated accessibility check existed (A1). Manual review found landmark structure and
  labelling in good shape; automated axe checks are added in v4.

## 6. Decision

The existing architecture is sound and is kept. v4 adds what is missing (tests, project pages,
real demos, social image, documentation) and fixes A2, A5, A6 and A8, without replacing working
components.
