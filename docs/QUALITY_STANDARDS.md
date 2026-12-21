# Quality standards

## Content integrity

1. Every number on the site traces to a repository file, CI run, the CV, or a computation the
   visitor can run on the page. `src/lib/data.ts` notes the source of each figure.
2. Nothing is presented as live, hosted, sent or deployed unless it is.
3. Demonstration data is labelled as such, with its licence and origin.
4. No invented experience, metrics, publications, testimonials or proficiency percentages.

## Engineering

* TypeScript strict mode; no `any` in new code; oxlint (Next.js core-web-vitals rules) clean.
* Logic that produces a number shown to visitors lives in a pure module with unit tests.
* No new dependency without a stated reason in `ARCHITECTURE.md`.
* No secrets in the repository or the client bundle; `.env*` files are git-ignored apart from `.env.example`.

## Accessibility (WCAG 2.2 AA target)

* Semantic landmarks, one `h1` per page, ordered headings.
* Every control reachable and operable by keyboard, with a visible focus ring.
* Text contrast ≥ 4.5 : 1 in both themes; status never conveyed by colour alone.
* Animations respect `prefers-reduced-motion`; nothing flashes.
* Automated: axe-core finds no serious or critical violations on any page.

## Performance budgets

| Metric | Budget |
| --- | --- |
| Largest Contentful Paint (lab, desktop) | < 2.5 s |
| Cumulative Layout Shift | < 0.05 |
| First-load JS for `/` (gzip) | < 200 KB, excluding the lazily loaded Three.js chunk |
| Images | WebP, explicit dimensions, lazy below the fold |

## Definition of done

`npm run check` passes: oxlint, `tsc --noEmit`, Vitest, production build, internal link check,
and Playwright (desktop and mobile projects). A change is not reported as done unless these ran
and passed; failures are reported with their output.
