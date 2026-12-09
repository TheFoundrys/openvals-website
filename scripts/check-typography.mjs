#!/usr/bin/env node
/**
 * Typography guard: keeps raw font sizes from creeping back in.
 *
 * The site has one type scale: the --font-* tokens in src/app/globals.css
 * (rules in docs/typography.md). New code must use them, e.g.
 *   CSS:  font: var(--font-body-large);
 *   TSX:  style={{ font: "var(--font-heading-large)" }}
 *
 * This script counts raw font sizes in every file under src/: a `font-size:` /
 * `fontSize:` whose value is not a size token (or a ternary between tokens,
 * inherit, 1em), and a `font:` shorthand that is not a --font-* token. It
 * compares each file with scripts/typography-baseline.json, the count that was
 * there when the tokens were introduced.
 *
 *   node scripts/check-typography.mjs           fail if any file has more raw sizes than its baseline
 *   node scripts/check-typography.mjs --update  lower the baseline after you migrate a file to tokens
 *                                               (it never raises a count or adds a file)
 *   node scripts/check-typography.mjs --report  list files by raw sizes left
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, extname } from "node:path";

const ROOT = process.cwd();
const SRC = join(ROOT, "src");
const BASELINE = join(ROOT, "scripts", "typography-baseline.json");
const EXTENSIONS = new Set([".css", ".tsx", ".ts", ".jsx", ".js"]);

// A value is allowed when it is a scale token or does not set a new size.
// The older fluid variables (--text-*, --font-size-body, --font-size-heading,
// --font-size-subheading) count as raw: they are not on the scale.
const ALLOWED_VALUE =
  /^\s*["'`]?\s*(var\(--font-size-(heading-(xxlarge|xlarge|large|medium|small|xsmall|xxsmall)|body-(large|medium|small))\)|var\(--font-code-inline-size\)|inherit|unset|initial|1em|100%)/;

const CSS_FONT_SIZE = /(^|[;{\s])font-size\s*:\s*([^;}\n]+)/g;
const JS_FONT_SIZE = /\bfontSize\s*:\s*([^,}\n]+)/g;
// The font shorthand can carry a size too (`font: 600 13px/1.2 Inter`): only
// a --font-* token (or inherit) is allowed there.
const CSS_FONT_SHORTHAND = /(^|[;{\s])font\s*:\s*([^;}\n]+)/g;
const JS_FONT_SHORTHAND = /\bfont\s*:\s*((?:"[^"\n]*"|'[^'\n]*'|`[^`\n]*`|[^,;}\n])+)/g;
const SHORTHAND_ALLOWED = /^\s*["'`]?\s*(var\(--font-[\w-]+\)|inherit|unset|initial)\s*["'`]?\s*(!important)?\s*$/;
const isShorthandAllowed = (value) =>
  SHORTHAND_ALLOWED.test(value) ||
  (/\?/.test(value) && [...value.matchAll(/(["'`])(.*?)\1/g)].every((m) => SHORTHAND_ALLOWED.test(m[2])));

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (EXTENSIONS.has(extname(name))) files.push(path);
  }
  return files;
}

// A JS expression that only chooses between tokens is fine too, e.g.
//   fontSize: compact ? "var(--font-size-body-medium)" : "var(--font-size-body-large)"
function isAllowed(value) {
  if (ALLOWED_VALUE.test(value)) return true;
  if (!/\?/.test(value)) return false;
  const literals = [...value.matchAll(/(["'`])(.*?)\1/g)].map((m) => m[2]);
  return literals.length > 0 && literals.every((l) => ALLOWED_VALUE.test(l));
}

function countRawSizes(text, ext) {
  let count = 0;
  const lines = [];
  const scan = (regex, valueIndex) => {
    for (const match of text.matchAll(regex)) {
      const value = match[valueIndex];
      if (isAllowed(value)) continue;
      count += 1;
      lines.push(text.slice(0, match.index).split("\n").length);
    }
  };
  // CSS rules can also live in template strings inside .tsx files.
  scan(CSS_FONT_SIZE, 2);
  if (ext !== ".css") scan(JS_FONT_SIZE, 1);
  const scanShorthand = (regex, valueIndex) => {
    for (const match of text.matchAll(regex)) {
      if (isShorthandAllowed(match[valueIndex])) continue;
      count += 1;
      lines.push(text.slice(0, match.index).split("\n").length);
    }
  };
  // In .tsx the JS pattern also covers CSS in template strings (it stops at ";").
  if (ext === ".css") scanShorthand(CSS_FONT_SHORTHAND, 2);
  else scanShorthand(JS_FONT_SHORTHAND, 1);
  return { count, lines };
}

const args = new Set(process.argv.slice(2));
const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : {};
const current = {};
const where = {};

for (const file of walk(SRC)) {
  const rel = relative(ROOT, file).split("\\").join("/");
  const { count, lines } = countRawSizes(readFileSync(file, "utf8"), extname(file));
  if (count > 0) {
    current[rel] = count;
    where[rel] = lines;
  }
}

if (args.has("--report")) {
  const rows = Object.entries(current).sort((a, b) => b[1] - a[1]);
  const total = rows.reduce((sum, [, n]) => sum + n, 0);
  console.log(`${total} raw font sizes in ${rows.length} files (use the --font-* tokens instead):\n`);
  for (const [file, n] of rows) console.log(`${String(n).padStart(5)}  ${file}`);
  process.exit(0);
}

if (args.has("--init")) {
  if (existsSync(BASELINE)) {
    console.error("A baseline already exists. Use --update to lower it; it can't be reset.");
    process.exit(1);
  }
  const sorted = Object.fromEntries(Object.entries(current).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(BASELINE, JSON.stringify(sorted, null, 2) + "\n");
  console.log(`Typography baseline created: ${Object.values(sorted).reduce((a, b) => a + b, 0)} raw font sizes.`);
  process.exit(0);
}

if (args.has("--update")) {
  const next = {};
  for (const [file, n] of Object.entries(baseline)) {
    const now = current[file] ?? 0;
    if (now > 0) next[file] = Math.min(n, now);
  }
  const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(BASELINE, JSON.stringify(sorted, null, 2) + "\n");
  const before = Object.values(baseline).reduce((a, b) => a + b, 0);
  const after = Object.values(sorted).reduce((a, b) => a + b, 0);
  console.log(`Typography baseline lowered: ${before} → ${after} raw font sizes left to migrate.`);
  process.exit(0);
}

const problems = [];
for (const [file, n] of Object.entries(current)) {
  const allowed = baseline[file] ?? 0;
  if (n > allowed) problems.push({ file, n, allowed });
}

if (problems.length) {
  console.error("Typography check failed: raw font sizes were added.\n");
  for (const { file, n, allowed } of problems) {
    console.error(`  ${file}: ${n} raw font sizes (allowed ${allowed}). Lines: ${where[file].join(", ")}`);
  }
  console.error(
    "\nUse a token from src/app/globals.css instead, e.g. `font: var(--font-body-large)` or" +
      ' style={{ font: "var(--font-heading-large)" }}. See docs/typography.md.',
  );
  process.exit(1);
}

const left = Object.values(current).reduce((a, b) => a + b, 0);
console.log(`Typography check passed. ${left} older raw font sizes left to migrate (npm run lint:type -- --report).`);
