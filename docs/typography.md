# Typography: the one type scale for openvalidations.com

This is the source of truth for text sizes on the website. It follows the
[Atlassian Design System typography foundations](https://atlassian.design/foundations/typography).
The tokens live in `src/app/globals.css`. The gap report that led to this is in
[typography-audit.md](typography-audit.md).

## The rule

**Never write a raw font size.** Use a token.

```css
/* CSS */
.title { font: var(--font-heading-large); }
.note  { font: var(--font-body); }
```

```tsx
// Inline styles
<h2 style={{ font: "var(--font-heading-large)" }}>…</h2>
// When the weight must differ, use the size-only token
<div style={{ fontSize: "var(--font-size-body-medium)", fontWeight: 600 }}>…</div>
```

`npm run lint` runs `scripts/check-typography.mjs`, which fails if any file has
a raw `font-size` / `fontSize`, or a `font:` shorthand that is not a `--font-*`
token (`font: 600 13px/1.2 Inter` counts as raw). A choice between two tokens is
fine: `fontSize: compact ? "var(--font-size-body-medium)" : "var(--font-size-body-large)"`.
The whole site is migrated, so `scripts/typography-baseline.json` is empty and
any raw size fails the check.

## Tokens

All sizes are in rem (16px base), so text grows with the reader's browser setting.

### Headings (semibold, 600)

| Token | Size / line height | Use for |
|---|---|---|
| `--font-heading-xxlarge` | 32 / 36 | Docs and app page titles (one per page, the `h1`) |
| `--font-heading-xlarge` | 28 / 32 | Page titles on phones; large section titles |
| `--font-heading-large` | 24 / 28 | Section headings (`h2`) |
| `--font-heading-medium` | 20 / 24 | Sub-sections (`h3`), card titles in content |
| `--font-heading-small` | 16 / 20 | Small headings (`h4`), card titles in dense UI |
| `--font-heading-xsmall` | 14 / 20 | Table headers, sidebar group titles, callout titles |
| `--font-heading-xxsmall` | 12 / 16 | Rarely; with body small only |

### Body (regular)

| Token | Size / line height | Use for |
|---|---|---|
| `--font-body-large` | 16 / 24 | Long-form reading: docs, blog posts, page copy |
| `--font-body` | 14 / 20 | Components: tables, navigation, buttons, cards, forms |
| `--font-body-small` | 12 / 16 | Fine print, captions, badges. Nothing smaller exists |

### Metric (semibold, 600), for numbers

`--font-metric-large` 28/32, `--font-metric-medium` 24/28, `--font-metric-small` 16/20.
For stats, totals and scores. Not for chart labels or legends (use body small).

### Code

`--font-code` 14/24 for code blocks. Inline code uses
`font-size: var(--font-code-inline-size)` (0.875em of the text around it).

### Marketing only (our addition)

`--font-display-large` (40→56) and `--font-display-medium` (32→44) for hero and
section titles on landing pages. Atlassian has no display sizes. Never use them in
docs or product UI.

- `--font-display-large` is for the page's `h1` only (plus a decorative number,
  like the 404). A section `h2` uses `--font-display-medium`, so it is always a
  step below the hero.
- The display tokens are already fluid. Don't add media queries that shrink a
  display title on phones: that is how section titles ended up bigger than the
  page title.

### Size-only companions

`--font-size-heading-xxlarge … --font-size-heading-medium`,
`--font-size-body-large`, `--font-size-body-medium`, `--font-size-body-small`:
the same sizes without weight or line height, for when weight is set separately.

### Legacy (don't use in new code)

`--text-xs … --text-4xl`, `--font-size-body`, `--font-size-heading` and
`--font-size-subheading` are older fluid sizes (for example 16–18px for body).
They are not on the scale and the lint treats them as raw sizes.

## How many sizes a page uses

Pick from these sets, not the whole scale. A size that does the same job as one
already on the page is dropped.

- **Landing pages:** 56 title (`--font-display-large`) / 44 sections (`--font-display-medium`) /
  20 cards and sub-sections (`--font-heading-medium`) / 16 or 14 text / 12 meta.
- **App, docs and blog:** 32 title (`--font-heading-xxlarge`) / 20 or 24 sections /
  16 sub-sections and card titles / 16 or 14 text / 12 meta.
- Stat numbers, pull quotes and card titles use the sub-section size (20 on landing
  pages). Use weight or the accent colour for emphasis, not another size.
- A lead paragraph is never bigger than the section headings on its page. Labels
  (dates, tags, counts, badges) are 12px and muted, smaller than what they label.

## Rules (from Atlassian)

1. **One `h1` per page**, then `h2`, `h3` in order. Don't skip levels (no `h1` → `h3`).
   A grid of cards right under the `h1` gets a section `h2`; if it has no visible
   title, use `<h2 className="sr-only">…</h2>` (defined in `globals.css`).
   Shared sections that can be a page's top block take a prop for their level
   (see `FAQSection`'s `asPageTitle`). Blog posts renumber CMS headings from `h2`.
2. **Levels must look different**: two to four steps apart (title 32, section 24,
   sub-section 20). A lower level is never the same size as, or bigger than, a higher one.
3. **Headings are never smaller than the body text** next to them, and at most
   twice its size (marketing display sizes excepted).
4. **Headings are semibold** (`600`; Atlassian uses 700, we chose a lighter weight). Use body text with weight 500 for emphasis inside
   components, not a heading token.
5. **16px for long-form reading** (Body L); 14px inside components (Body M);
   12px only for fine print. **Nothing below 12px.**
6. **Only the steps above**: no half pixels (13.5, 14.5 …), no in-between sizes.
7. **Line length** about 60–80 characters for reading text (`max-width: var(--measure)`).
8. **All caps** only for acronyms, not whole words or labels.
9. Use **rem** (the tokens already do), not px, so text scales with the browser.

## Moving an old file onto the scale

```bash
node scripts/migrate-font-sizes.mjs src/app/pricing/pricing.module.css          # preview
node scripts/migrate-font-sizes.mjs --write src/app/pricing/pricing.module.css  # apply
node scripts/check-typography.mjs --update                                      # lower the baseline
```

The migration rounds each px value to the nearest step (anything under 12 becomes
12). Look at the page afterwards, then fix the heading levels and weights by hand
using the rules above.
