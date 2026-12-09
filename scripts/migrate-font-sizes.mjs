#!/usr/bin/env node
/**
 * Moves raw font sizes onto the type scale (docs/typography.md).
 * Each px value goes to the nearest step, with 12px as the floor:
 *   ≤12.5 → --font-size-body-small (12)   13–14.5 → --font-size-body-medium (14)
 *   15–17 → --font-size-body-large (16)   18–22   → --font-size-heading-medium (20)
 *   23–26 → --font-size-heading-large (24) 27–30  → --font-size-heading-xlarge (28)
 *   ≥31   → --font-size-heading-xxlarge (32)
 * clamp()/rem/em values are left for a person to decide.
 *
 *   node scripts/migrate-font-sizes.mjs <files…>          show what would change
 *   node scripts/migrate-font-sizes.mjs --write <files…>  change the files
 * Then lower the guard's baseline: node scripts/check-typography.mjs --update
 */
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const write = args.includes("--write");
const files = args.filter((a) => a !== "--write");

function token(px) {
  if (px <= 12.5) return "--font-size-body-small";
  if (px < 15) return "--font-size-body-medium";
  if (px < 18) return "--font-size-body-large";
  if (px < 23) return "--font-size-heading-medium";
  if (px < 27) return "--font-size-heading-large";
  if (px < 31) return "--font-size-heading-xlarge";
  return "--font-size-heading-xxlarge";
}

let total = 0;
for (const file of files) {
  let text = readFileSync(file, "utf8");
  const changes = {};
  const note = (px, t) => { const k = `${px}px → ${t}`; changes[k] = (changes[k] || 0) + 1; total += 1; };
  // style={{ fontSize: "14px" }} or fontSize: 14
  text = text.replace(/\bfontSize:\s*(["'])(\d+(?:\.\d+)?)px\1/g, (_, q, n) => { const t = token(+n); note(n, t); return `fontSize: ${q}var(${t})${q}`; });
  text = text.replace(/\bfontSize:\s*(\d+(?:\.\d+)?)(?=\s*[,}])/g, (_, n) => { const t = token(+n); note(n, t); return `fontSize: "var(${t})"`; });
  // font-size: 14px (CSS files and CSS in template strings)
  text = text.replace(/font-size:\s*(\d+(?:\.\d+)?)px/g, (_, n) => { const t = token(+n); note(n, t); return `font-size: var(${t})`; });
  console.log(`${file}`);
  for (const [k, n] of Object.entries(changes)) console.log(`  ${String(n).padStart(3)} × ${k}`);
  if (write) writeFileSync(file, text);
}
console.log(`${write ? "Changed" : "Would change"} ${total} font sizes.`);
