# Typography audit: gaps against the Atlassian type scale

Measured on 2026-12-09 on the Dev-testing branch: the source code under `src/`,
plus 20 pages rendered at 1440px wide in the browser. Reference:
[atlassian.design/foundations/typography](https://atlassian.design/foundations/typography).
The scale we now follow is in [typography.md](typography.md).

## Summary

| | Atlassian | Website before | Docs now |
|---|---|---|---|
| Font sizes in the system | 14 (7 heading, 3 body, 3 metric, code) | **159 different values** (114 in CSS, 45 inline) | 6: 12, 14, 16, 20, 24, 32 |
| Raw sizes written in code | 0 (tokens only) | **1,441** (772 in CSS, 669 inline) | 0 |
| Smallest text | 12px, fine print only | **6px** (/papers); 9–11.5px in about 200 places | 12px |
| Page title (`h1`) | one size per context | **30px to 84px**, weights 400, 500 and 700 | 32px bold (28px on phones) |
| Heading weight | bold | mostly 500 (669 of 870 weight declarations) | 700 |
| Units | rem | almost all px | rem |
| Letter-spacing values | a few, from the font | **43 different values** | 1 (title) |
| Existing type variables used | n/a | about 60 uses, vs 1,441 raw sizes | all |

## Gaps, most important first

### 1. No single scale (every page)
Atlassian has one scale (multiples of 4 on a 16px base). The site has 159 values,
including half pixels: 9.5, 10.5, 11.5, 12.5, 13.5, 14.5, 15.5, 16.5 (about 190
uses). Pages use 3 to 18 different sizes each; the home page uses 18.

### 2. Text below 12px (accessibility)
Atlassian's smallest size is 12px, and only for fine print; reading text should be
16px. The site uses 9–11.5px in about 200 places (badges, labels, table cells,
card metadata) and renders 6px text on /papers.

### 3. Page titles differ from page to page
| Page | `h1` size / weight |
|---|---|
| /about | 84 / 700 |
| /contact | 80 / 700 |
| /products/optgpt | 75 / 700 |
| /services/ai-assurance | 72 / **400** |
| /blog, /research, /assessment | 64 / 700 |
| /aixlence, /openvals, /redshield, /faqs | 48 / 500 |
| / (home) | 36 / 500 |
| /papers | 30 / 700 |
| /models, /datasets, /pricing | no visible `h1` |

### 4. Heading levels that look the same, or upside down
Atlassian: levels must be 2–4 steps apart, and never smaller than the level above.
- /redshield: `h2` 50px is **bigger** than `h1` 48px.
- /aixlence: `h2` 48px = `h1` 48px.
- /about: `h3` 48px = `h2` 48px. /contact: `h3` 48px = `h2` 48px.
- / (home): `h2` uses three sizes (28, 30, 36) and `h3` four (18, 23, 28…).
- /openvals: `h2` 38 and 46 on the same page.

### 5. Headings smaller than body text
- /models and /datasets: `h3` card titles are 13px, below the 14px body text beside them.

### 6. Skipped heading levels (screen readers)
- `h1` → `h3`: /blog, /papers, /products/optgpt, /assessment
- `h1` → `h4`: /faqs
- `h2` → `h4`: /services/ai-assurance

### 7. More than one `h1`
- Blog posts render **10 `h1`s** (for example /blog/what-does-it-mean-to-evaluate-an-ai-model).

### 8. Body text size varies
Paragraphs range from 11.5px to 24px. Lead paragraphs are 18, 19, 20, 23 or 24px
depending on the page. Blog posts use 18px. Atlassian: 16px for long-form reading,
14px in components.

### 9. Weights
Headings are mostly medium (500); Atlassian headings are bold. Body copy uses 400
and 500 for the same role on different pages.

### 10. Tokens existed but weren't used, and clashed
`globals.css` already had `--text-xs … --text-4xl` and `--font-size-body`, but
they are fluid (body 16–18px), not a fixed scale, and had about 60 uses against
1,441 raw sizes. `--font-size-body` also clashed with a new token during this work.
Those variables are now marked legacy.

### 11. Header and footer
Header: nav links 13.5px, badge 11px, logo 24px. Footer: links 15px, titles 20px.
None are on the scale; they should be 14px (Body M) for nav and footer links and
12px for the badge.

### 12. Hard-coded font stacks
The monospace stack is written out by hand in 4 places instead of `var(--font-mono)`.

## Worst files (raw font sizes left)

Run `npm run lint:type -- --report` for the full, current list.

| Raw sizes | File |
|---|---|
| 111 | src/components/ui.module.css (header, shared UI) |
| 61 | src/components/LatestReports.module.css |
| 60 | src/app/models/models.module.css |
| 50 | src/app/aixlence/aixlence.module.css |
| 50 | src/app/assessment/page.tsx |
| 47 | src/app/papers/papers.module.css |
| 42 | src/app/datasets/datasets.module.css |
| 34 | src/components/MethodologyView.module.css |

## What was fixed in this change

- **Tokens:** the Atlassian scale added to `src/app/globals.css`: heading, body, metric and code tokens, a marketing-only display size, and size-only companions.
- **Docs:** both docs sets (OpenVals and AIxLence) moved fully onto the tokens. They have no raw sizes left and use 6 sizes in total.
- **Guard:** `npm run lint` now runs `scripts/check-typography.mjs`, which fails when any file gains a raw font size. The baseline only goes down.
- **Migration tool:** `scripts/migrate-font-sizes.mjs` moves a file's raw px sizes to the nearest step on the scale.

## Rest of the site (follow-up)

The plan below has been carried out on the whole Next.js app in `src/`:

- **No text under 12px.** Every size below 12px became Body S. SVG chart labels
  (`fontSize="10"`/`"11px"`) became 12, and `sub`/`sup` no longer shrink below 12px.
- **One `h1` per page, no skipped levels.** Blog posts (10 `h1`s) now renumber the
  article's headings from `h2`; /blog, /papers, products, solutions, /services,
  /assessment (each quiz step has its own `h1`), /faqs, /services/*, /compass
  (had no `h1`), /services/ai-compass (had two), /vishwanathakuthota and the
  Blindwink certificate page are in order.
- **No inverted levels.** /redshield, /aixlence, /about, /contact, /vals-index,
  /pricing and the home page: each heading level is now smaller than the one above,
  at 1440px and 375px. /models and /datasets filter titles went from 13px to 14px.
  (Their `h1` was already visible on this branch.)
- **Shared pieces.** Header and footer links are Body M (14), badges Body S (12).
  `ui.module.css` and the global defaults in `globals.css` (`body`, `h1`–`h6`,
  `p`, `small`, form controls, `code`) are on the tokens; the default `h1`/`h2` used
  to be the same size.
- **Titles.** Landing-page heroes use `--font-display-large`, landing section titles
  `--font-display-medium`; app, docs and blog titles `--font-heading-xxlarge`.
- **Guard.** The baseline is empty: 0 raw sizes in `src/`. The check now also
  counts sizes written in the `font:` shorthand.

Left as is, on purpose:

- The legacy variables (`--text-*`, `--font-size-body`, `--font-size-heading`,
  `--font-size-subheading`) are still defined in `globals.css` but nothing in
  `src/` sets a font size with them any more. They can be deleted once no
  outside code depends on them.
- Uppercase labels (rule 8) and letter-spacing were not changed; that is a
  separate pass.
- Some marketing body copy that was 18px is now 16px (Body L), and 15px buttons
  and links are 14px (Body M).

## Fewer sizes, clear hierarchy (per page)

After the move onto tokens, each page was cut down to a few steps of the scale, so
every level does one job:

| Page type | Title (`h1`) | Section (`h2`) | Sub-section / card (`h3`) | Text | Meta |
|---|---|---|---|---|---|
| Landing / marketing | 56 (display L) | 44 (display M) | 20 | 16 reading, 14 in components; hero lead may be 20 regular | 12 |
| App, docs, blog | 32 | 20 or 24 | 16 | 16 reading, 14 in components | 12 |

Measured in the browser at 1440px, inside `<main>`: distinct font sizes of visible
text, the heading sizes, and the most-used size for paragraph and table text. "Before" is the
site before this work (commit `5d4e03a`); "after" is this branch. At 375px every
page has 3 to 6 sizes and no heading level is as big as the one above it.

| Page | Sizes | h1 | h2 | h3 | Body |
|---|---|---|---|---|---|
| / | 18 → **6** | 36 → 56 | 36/28/30 → 44 | 28/23/18 → 20/16 | 12 → 12 |
| /about | 9 → **5** | 84 → 56 | 48/54 → 44 | 48 → 20 | 18 → 16 |
| /aixlence | 15 → **6** | 48 → 56 | 48 → 44 | 24/18/20 → 20 | 14 → 14 |
| /apply | 4 → **3** | 56 → 56 | – → – | – → – | 18 → 16 |
| /assessment | 6 → **4** | 64 → 32 | – → 20 | 22 → – | 18 → 16 |
| /auth/login | 6 → **4** | 48 → 32 | – → – | – → – | 18 → 16 |
| /blog | 5 → **5** | 64 → 32 | – → 24 | 24 → – | 14 → 14 |
| /blog/[post] | 6 → **4** | 64/48 → 32 | – → 24 | – → – | 18 → 16 |
| /book-a-demo | 13 → **6** | 54 → 56 | 24/38 → 44/20 | 17 → 16 | 14.5 → 14 |
| /buckets | 8 → **5** | 36 → 32 | 16 → 20 | 13/15 → 16/14 | 15 → 14 |
| /compass | 6 → **5** | – → 56 | 56 → 44 | 18/32/24 → 20/16 | 14 → 14 |
| /contact | 7 → **6** | 80 → 56 | 48 → 44 | 48 → 20 | 18 → 16 |
| /datasets | 8 → **5** | 36 → 32 | 16 → 20 | 13/15 → 16/14 | 15 → 14 |
| /docs | 5 → **4** | 34.5 → 32 | 15.5 → 16 | – → – | 13.5 → 14 |
| /enterprise | 12 → **6** | 56 → 56 | 22/20/34 → 44 | 15 → 20 | 13.5 → 14 |
| /faqs | 3 → **3** | 48 → 56 | – → 20 | – → – | 18 → 16 |
| /healthcare | 15 → **6** | 76 → 56 | 28/48/42/46 → 44 | 24/20/22 → 20 | 15 → 16 |
| /ai-security | 15 → **6** | 76 → 56 | 28/48/42/46 → 44 | 24/20/22 → 20 | 15 → 16 |
| /methodology | 14 → **6** | 48 → 32 | 30 → 24 | 15/17/16 → 16 | 18 → 14 |
| /models | 10 → **5** | 36 → 32 | 16 → 20 | 13/15 → 16/14 | 14 → 14 |
| /openlxm | 9 → **6** | 48 → 56 | 50 → 44 | 19 → 20 | 14 → 14 |
| /openvals | 13 → **6** | 48 → 56 | 46/38 → 44 | 21 → 20 | 14.5 → 14 |
| /openvals-index | 11 → **5** | 36 → 32 | 32 → 24 | 16 → 16 | 13 → 14 |
| /papers | 5 → **5** | 30 → 32 | – → 20 | 18 → – | 14 → 14 |
| /papers/[id] | 4 → **5** | 36 → 32 | 15 → 20 | – → – | 15 → 16 |
| /pricing | 10 → **6** | 48 → 56 | 48 → 44 | 21 → 20 | 13.5 → 14 |
| /privacy | 5 → **4** | 52 → 32 | 20 → 20 | – → – | 15 → 16 |
| /products/onecrm | 10 → **5** | 75 → 56 | 38/36 → 44 | 24 → 20 | 16 → 16 |
| /products/optgpt | 8 → **5** | 75 → 56 | 40/42 → 44 | 24 → 20 | 16 → 16 |
| /products/radius | 11 → **5** | 75 → 56 | 42/40 → 44 | 24/22/36 → 20 | 18 → 16 |
| /redshield | 9 → **6** | 48 → 56 | 50 → 44 | 19 → 20 | 14 → 14 |
| /research | 6 → **5** | 64 → 56 | 22 → 20 | 17 → 16 | 20 → 16 |
| /services | 9 → **6** | 84 → 56 | 48 → 44 | 28 → 20 | 16 → 16 |
| /services/ai-assurance | 8 → **5** | 72 → 56 | 32/36 → 44 | 24 → 20 | 18 → 16 |
| /services/ai-assurance-data | 7 → **5** | 72 → 56 | 36/48 → 44 | – → 20 | 18 → 14 |
| /services/ai-compass | 12 → **6** | 72/48 → 56 | 48/40/42 → 44 | 22 → 20 | 15 → 16 |
| /services/aixlence | 15 → **6** | 48 → 56 | 48 → 44 | 24/18/20 → 20 | 14 → 14 |
| /solutions/ai-red-teaming | 15 → **6** | 76 → 56 | 28/48/42/46 → 44 | 24/20/22 → 20 | 15 → 16 |
| /solutions/ai-security | 9 → **6** | 75 → 56 | 36/42 → 44 | 24 → 20 | 16 → 16 |
| /spaces | 12 → **5** | 26 → 32 | 17/18 → 20 | 16.5 → 16 | 12.5 → 12 |
| /team | 8 → **5** | 72 → 56 | 36/32 → 44 | – → – | 17 → 16 |
| /vals-index | 11 → **5** | 36 → 32 | 32 → 24 | 16 → 16 | 13 → 14 |
| /vishwanathakuthota | 10 → **7** | 48 → 56 | – → 44 | 30/36 → 20 | 15 → 16 |
| /who-we-serve | 9 → **6** | 68 → 56 | 24/44 → 44 | 18 → 20 | 13 → 14 |
| 404 page | 8 → **6** | 64 → 56 | 24 → 24 | – → – | 18 → 16 |
| **Average** | 9.3 → **5.3** | | | | |

Information-hierarchy fixes made along the way:

- Card titles, pull quotes and stat numbers that were 24 to 32px next to 20px
  sub-headings are now 20. Stats keep their emphasis through weight and accent colour,
  and their labels stay 12px muted (home, /openvals, products, conversion pages).
- /research: the lead paragraph (20) was as big as the section headings (20); it is now 16.
- /enterprise: section titles were 20 and 34 on the same page; all are now 44.
  The deployment cards are 20, under them.
- /who-we-serve and the founder profile: section titles were 24 and 28, smaller
  than or equal to other content; they are now 44.
- /contact and every `.section` card: a global `.section h3` rule made card titles 28;
  they are now 20.
- Conversion pages: the "Trust Score Preview" panel title was an `h2` at 28 inside the hero.
  It is now a plain bold label, because it labels a mock-up and is not a section.
- FAQ questions (16, the same as the answers) and paper sections ("Abstract", 16)
  are now 20, so they stand above the text they introduce.

Left on purpose: the founder profile's press "logos" are text wordmarks at 32, and
the 404 page's site logo is 24. Both are brand marks, not text levels.

## Plan for the rest of the site

1. **Accessibility bugs first.** Raise all text below 12px to 12px. Fix the 10 `h1`s on blog posts, the skipped heading levels, and the missing `h1`s.
2. **Shared pieces.** Move the header, footer and `ui.module.css` onto the tokens, so every page benefits at once.
3. **One page title style.** Use `--font-display-large` for marketing heroes and `--font-heading-xxlarge` for app, docs and blog titles.
4. **Page by page.** Run the migration script on each file, check the page, fix heading levels and weights by hand, and lower the baseline. Work from the worst file down.
5. **Hold the line.** Run the typography check in CI on every pull request, so a raw size can't merge.

## Homepage: one token per role

Measured on `/` at 1440px and 375px, header and footer excluded.

| Role | Before (size/weight) | Token after |
|---|---|---|
| Hero title (`h1`) | 56/700 | `--font-display-large` |
| Section titles (`h2`) | 44/700 | `--font-display-medium` |
| Section kicker | 16/400, 16/500 | Body L, 500 |
| Hero lead, section intros | 16/400 | Body L, 400 |
| Card titles (`h3`) | 20/700 and 16/700 (packages) | `--font-heading-medium` |
| Card text | 14/400 | Body (14), 400 |
| Card meta (package duration) | 14/500 | Body S, 400, muted |
| Stat numbers (hero, founder) | 16/400–500, 20/500 | `--font-metric-small` |
| Stat labels | 12/400–500 | Body S, 400, muted |
| Table and chart cells | 12/500 | Body (14), 400; model name and score 500 |
| Table and chart headers | 12/500, 12/600 | `--font-heading-xxsmall` (12/700) |
| Table meta (date, pagination, CI) | 12/400–600 | Body S, 400 |
| Buttons, tabs, filters, dropdown | 12/500–600 | Body (14), 500 |
| Badges, rank chips | 12/500–700 | Body S, 500 |
| Chart axis ticks | 12/500 | Body S, 400 |
| Terminal snippet | 16/500 | `--font-code` |
| Logo-strip label | 14/500 | Body S, 400, muted |
| Press wordmarks | 20/500 | Heading M size, 500 |

Result: 6 sizes and 3 weights (400, 500, 700) at both widths, down from 4 weights and 15 size/weight pairs; 12 pairs now.

Table headers use heading xxsmall rather than xsmall: at 14/700, "Hallucination" was cut off below 1440px.

Three selectors were removed from the global Body L override in `globals.css` (`metricPrefix`, `legendItem`, `stdDev`), because it forced the chart labels to 16px.
