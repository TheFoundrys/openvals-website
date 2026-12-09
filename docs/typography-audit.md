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

## Plan for the rest of the site

1. **Accessibility bugs first.** Raise all text below 12px to 12px. Fix the 10 `h1`s on blog posts, the skipped heading levels, and the missing `h1`s.
2. **Shared pieces.** Move the header, footer and `ui.module.css` onto the tokens, so every page benefits at once.
3. **One page title style.** Use `--font-display-large` for marketing heroes and `--font-heading-xxlarge` for app, docs and blog titles.
4. **Page by page.** Run the migration script on each file, check the page, fix heading levels and weights by hand, and lower the baseline. Work from the worst file down.
5. **Hold the line.** Run the typography check in CI on every pull request, so a raw size can't merge.
