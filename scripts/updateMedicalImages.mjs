// node scripts/updateMedicalImages.mjs
// Lists the medical and biology drawings in Bioicons (github.com/duerrsimon/bioicons)
// for /tools/medical-images. The images stay in Bioicons, fixed to one commit.
// Bioicons is used because Servier's own site doesn't allow automated access.
import { writeFileSync } from "node:fs";

const REPO = "duerrsimon/bioicons";

// The other licenses there ask for more than a credit, such as sharing your own work the same way
const LICENSES = ["cc-0", "cc-by-3.0", "cc-by-4.0"];

// Not medical. Servier's few drawings in these topics are kept.
const OTHER_TOPICS = new Set([
  "Chemo-_and_Bioinformatics",
  "Computer_hardware",
  "Machine_Learning",
  "Molecular_modelling",
  "Safety_symbols",
  "Scientific_graphs",
]);

const MAX_BYTES = 2_000_000;

async function get(url) {
  const response = await fetch(url, { headers: { "User-Agent": "tools-search/1.0" } });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${url}`);
  return response.json();
}

const { sha } = await get(`https://api.github.com/repos/${REPO}/commits/main`);
const [{ tree, truncated }, links] = await Promise.all([
  get(`https://api.github.com/repos/${REPO}/git/trees/${sha}?recursive=1`),
  get(`https://raw.githubusercontent.com/${REPO}/${sha}/static/icons/authors.json`),
]);
if (truncated) throw new Error("GitHub sent an incomplete list");

// Folder names and author names differ in case, dashes and spaces
const plain = (name) => name.replace(/[^\p{L}\p{N}]+/gu, "").toLowerCase();

function webAddress(link) {
  if (/^https?:\/\//.test(link)) return link;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(link) ? `https://${link}` : undefined;
}

const linkOf = new Map(Object.entries(links).map(([name, link]) => [plain(name), webAddress(link)]));

const topics = {};
const authors = {};
let count = 0;
for (const { path, size } of tree) {
  const [, license, topic, author, name] = path.match(/^static\/icons\/([^/]+)\/([^/]+)\/([^/]+)\/([^/]+)\.svg$/) ?? [];
  if (!name || !LICENSES.includes(license) || size > MAX_BYTES) continue;
  if (OTHER_TOPICS.has(topic) && author !== "Servier") continue;
  ((topics[topic] ??= {})[`${license}/${author}`] ??= []).push(name);
  authors[author] = linkOf.get(plain(author)) ?? "";
  count += 1;
}
if (count < 2000) throw new Error(`Only ${count} images found; the list was not changed`);

const lines = Object.entries(topics).map(([topic, groups]) => `    ${JSON.stringify(topic)}: ${JSON.stringify(groups)}`);
writeFileSync(
  new URL("../src/lib/tools/medicalImages.json", import.meta.url),
  `{\n  "commit": "${sha}",\n  "authors": ${JSON.stringify(authors)},\n  "topics": {\n${lines.join(",\n")}\n  }\n}\n`,
);
console.log(`${count} images by ${Object.keys(authors).length} artists in ${lines.length} topics, from commit ${sha.slice(0, 7)}`);
