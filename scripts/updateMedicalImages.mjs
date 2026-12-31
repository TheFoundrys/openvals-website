// node scripts/updateMedicalImages.mjs
// Lists the Servier Medical Art drawings in Bioicons (github.com/duerrsimon/bioicons)
// for /tools/medical-images. The images stay in Bioicons, fixed to one commit.
// Bioicons is used because Servier's own site doesn't allow automated access.
import { writeFileSync } from "node:fs";

const API = "https://api.github.com/repos/duerrsimon/bioicons";

async function get(path) {
  const response = await fetch(`${API}/${path}`, { headers: { "User-Agent": "tools-search/1.0" } });
  if (!response.ok) throw new Error(`HTTP ${response.status} from ${path}`);
  return response.json();
}

const { sha } = await get("commits/main");
const { tree, truncated } = await get(`git/trees/${sha}?recursive=1`);
if (truncated) throw new Error("GitHub sent an incomplete list");

const topics = {};
let count = 0;
for (const { path } of tree) {
  const [, topic, name] = path.match(/^static\/icons\/cc-by-3\.0\/([^/]+)\/Servier\/([^/]+)\.svg$/) ?? [];
  if (!name) continue;
  (topics[topic] ??= []).push(name);
  count += 1;
}
if (count < 1000) throw new Error(`Only ${count} images found; the list was not changed`);

const lines = Object.entries(topics).map(([topic, names]) => `    ${JSON.stringify(topic)}: ${JSON.stringify(names)}`);
writeFileSync(
  new URL("../src/lib/tools/medicalImages.json", import.meta.url),
  `{\n  "commit": "${sha}",\n  "topics": {\n${lines.join(",\n")}\n  }\n}\n`,
);
console.log(`${count} images in ${lines.length} topics, from commit ${sha.slice(0, 7)}`);
