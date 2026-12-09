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

`npm run lint` runs `scripts/check-typography.mjs`, which fails if any file gains
a raw `font-size` / `fontSize`. Older files are listed in
`scripts/typography-baseline.json` with the count they had; that count can only
go down.

## Tokens

All sizes are in rem (16px base), so text grows with the reader's browser setting.

### Headings (bold)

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

### Metric (bold), for numbers

`--font-metric-large` 28/32, `--font-metric-medium` 24/28, `--font-metric-small` 16/20.
For stats, totals and scores. Not for chart labels or legends (use body small).

### Code

`--font-code` 14/24 for code blocks. Inline code uses
`font-size: var(--font-code-inline-size)` (0.875em of the text around it).

### Marketing only (our addition)

`--font-display-large` (40→56) and `--font-display-medium` (32→44) for hero and
section titles on landing pages. Atlassian has no display sizes. Never use them in
docs or product UI.

### Size-only companions

`--font-size-heading-xxlarge … --font-size-heading-medium`,
`--font-size-body-large`, `--font-size-body-medium`, `--font-size-body-small`:
the same sizes without weight or line height, for when weight is set separately.

### Legacy (don't use in new code)

`--text-xs … --text-4xl`, `--font-size-body`, `--font-size-heading` and
`--font-size-subheading` are older fluid sizes (for example 16–18px for body).
They are not on the scale and the lint treats them as raw sizes.

## Rules (from Atlassian)

1. **One `h1` per page**, then `h2`, `h3` in order. Don't skip levels (no `h1` → `h3`).
2. **Levels must look different**: two to four steps apart (title 32, section 24,
   sub-section 20). A lower level is never the same size as, or bigger than, a higher one.
3. **Headings are never smaller than the body text** next to them, and at most
   twice its size (marketing display sizes excepted).
4. **Headings are bold** (`700`). Use body text with weight 600 for emphasis inside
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
