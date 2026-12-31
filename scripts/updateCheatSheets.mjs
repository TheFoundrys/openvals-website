// node scripts/updateCheatSheets.mjs
// Lists the cheat sheets of Reference (github.com/Fechin/reference, first published as QuickRef.ME)
// for /tools/cheat-sheets. Only names and topics are saved here. The sheets themselves (GPL-3.0)
// are read from GitHub, fixed to one commit, so a later change there can't reach the app unseen.
import { writeFileSync } from "node:fs";

const REPO = "Fechin/reference";

// Advertising, an instruction page for contributors, and pages that only work with outside images or widgets
const LEFT_OUT = new Set(["ai", "color-picker", "colorscreen", "gospinwheel", "quickref", "sbti"]);

async function get(url) {
  const response = await fetch(url, { headers: { "User-Agent": "tools-search/1.0" } });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${url}`);
  return response;
}

const { sha } = await (await get(`https://api.github.com/repos/${REPO}/commits/main`)).json();
const { tree, truncated } = await (await get(`https://api.github.com/repos/${REPO}/git/trees/${sha}?recursive=1`)).json();
if (truncated) throw new Error("GitHub sent an incomplete list");

const ids = tree.map(({ path }) => path.match(/^source\/_posts\/([a-z0-9-]+)\.md$/)?.[1]).filter((id) => id && !LEFT_OUT.has(id));

async function describe(id) {
  const text = (await (await get(`https://raw.githubusercontent.com/${REPO}/${sha}/source/_posts/${id}.md`)).text())
    .replace(/\r\n/g, "\n")
    .trimStart();
  const header = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1];
  const title = header?.match(/^title: *(.+)$/m)?.[1].replace(/^["']|["']$/g, "").trim();
  const category = header?.match(/^categories:\s*\n\s*- *(.+)$/m)?.[1].trim();
  if (!title || !category) {
    console.log(`Skipped ${id}: no title or category`);
    return undefined;
  }
  const tags = [...(header.match(/^tags:\s*\n((?:\s*-.*\n?)*)/m)?.[1] ?? "").matchAll(/- *(\S.*)/g)].map(([, tag]) => tag.trim());
  return { id, title, category, tags };
}

const sheets = [];
for (let start = 0; start < ids.length; start += 20) {
  sheets.push(...(await Promise.all(ids.slice(start, start + 20).map(describe))).filter(Boolean));
}
if (sheets.length < 150) throw new Error(`Only ${sheets.length} sheets found; the list was not changed`);

writeFileSync(
  new URL("../src/lib/tools/cheatSheets.json", import.meta.url),
  `{\n  "commit": "${sha}",\n  "sheets": [\n${sheets.map((sheet) => `    ${JSON.stringify(sheet)}`).join(",\n")}\n  ]\n}\n`,
);
console.log(`${sheets.length} cheat sheets, from commit ${sha.slice(0, 7)}`);
