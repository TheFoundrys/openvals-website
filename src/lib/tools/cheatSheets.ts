import data from "./cheatSheets.json";

/* Cheat sheets of Reference (first published as QuickRef.ME). scripts/updateCheatSheets.mjs writes the list. */

export type CheatSheet = { id: string; title: string; category: string };

export const SHEETS_PATH = "/tools/cheat-sheets";

/** Categories with one or two sheets join a larger one */
const CATEGORY_NAMES: Record<string, string> = {
  "Keyboard Shortcuts": "Keyboard shortcuts",
  "Linux Command": "Linux commands",
  "Operating System": "Linux commands",
  AI: "AI tools",
  Database: "Databases",
  Game: "Other",
  Productivity: "Keyboard shortcuts",
  Python: "Programming",
  Testing: "Programming",
  Toolkit: "Developer tools",
};

const readableTitle = (title: string) => title.replace(/ (Cheat Sheet|Shortcuts)$/, "").replace(/^Github/, "GitHub").replace(/^RegEX$/, "Regex");

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}+#]+/gu) ?? [];

const SHEETS = data.sheets
  .map(({ id, title, category, tags }) => {
    const sheet: CheatSheet = { id, title: readableTitle(title), category: CATEGORY_NAMES[category] ?? category };
    return { sheet, names: words(`${sheet.title} ${id}`), topics: words(`${tags.join(" ")} ${sheet.category}`) };
  })
  .sort((a, b) => a.sheet.title.localeCompare(b.sheet.title, "en"));

export const SHEET_COUNT = SHEETS.length;

/** In the order the page shows them */
export const SHEET_CATEGORIES = ["Programming", "Linux commands", "Developer tools", "Databases", "AI tools", "Keyboard shortcuts", "Other"].map((name) => ({
  id: name.toLowerCase().replace(/ /g, "-"),
  name,
}));

export const findSheet = (id: string) => SHEETS.find(({ sheet }) => sheet.id === id)?.sheet;

/** Sheets whose name or topics have every word of the search; matching names come first */
export function searchCheatSheets(query: string): CheatSheet[] {
  const wanted = words(query);
  const has = (list: string[], word: string) => list.some((item) => item.startsWith(word));
  const byName = SHEETS.filter(({ names }) => wanted.every((word) => has(names, word)));
  const byTopic = SHEETS.filter((item) => !byName.includes(item) && wanted.every((word) => has(item.names, word) || has(item.topics, word)));
  return [...byName, ...byTopic].map(({ sheet }) => sheet);
}

/** The original file on GitHub, for the credit */
export const sourceUrl = (id: string) => `https://github.com/Fechin/reference/blob/${data.commit}/source/_posts/${id}.md`;

export async function loadSheet(id: string): Promise<string> {
  const response = await fetch(`https://raw.githubusercontent.com/Fechin/reference/${data.commit}/source/_posts/${id}.md`, {
    signal: AbortSignal.timeout(10_000),
    // The address names a fixed version, so the file never changes
    next: { revalidate: 30 * 24 * 3600 },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for cheat sheet ${id}`);
  return response.text();
}
