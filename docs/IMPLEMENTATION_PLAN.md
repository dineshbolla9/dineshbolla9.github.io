# Implementation plan (v4)

Work happens on branch `feat/portfolio-v4`; `main` stays deployable throughout.

| Phase | Scope | Done when |
| --- | --- | --- |
| 1. Audit & planning | Audit repositories, CV and live site; write these documents | `PROJECT_AUDIT.md`, `ARCHITECTURE.md`, this plan, `QUALITY_STANDARDS.md` exist |
| 2. Design system & architecture | Keep tokens and themes; self-host fonts; add `features/` layer, CSV parser, shared demo styles | Build passes offline |
| 3. Core interface | Verified figures in hero/products; remove the empty Videos section from the page and nav; add "Demos" and per-project links | Navigation tests pass |
| 4. Graphics & motion | Keep the lazy 3D hero; add animated pipeline/ML-workflow diagram on project pages (SVG + CSS, reduced-motion aware) | No layout shift, reduced motion respected |
| 5. Projects & demos | `/projects/[slug]/` for all three; DQ playground, ticket classifier, incident dashboard running real logic | Unit tests for every engine; e2e tests exercise every demo |
| 6. GitHub & contact | Add public repository list and language mix to the GitHub section; keep honest contact behaviour; extract validation for testing | Fallbacks shown on API failure |
| 7. SEO, a11y, performance | Per-page metadata, canonical URLs, 1200×630 OG images, project JSON-LD, full sitemap; axe checks | axe: no serious/critical violations |
| 8. Testing | oxlint, tsc, Vitest, Playwright (desktop + mobile), link checker; wire into CI | All green locally and in CI |
| 9. Delivery | README, docs, push branch, open PR; deploy only after the owner approves merging to `main` | Deployed site opened and checked |
| 10. Launch | LinkedIn post and banner, all links verified | `docs/LINKEDIN_LAUNCH.md` |

## Out of scope / blocked

* Hosting the Python web products (needs a server, domain and budget).
* Sending contact messages server-side (needs a form-service account; see `.env.example`).
* Recording product videos (needs the owner's screen recordings).
* Publishing on LinkedIn (needs the owner's explicit approval and account).
