// node scripts/updateLearnTopics.mjs
// Reads the topic index that Learn Anything publishes for automated readers (llms-full.txt),
// for /tools/learn-anything. Only topic names and how many links each has are saved.
// The resource lists have no license, so they stay on learn-anything.xyz and are never copied.
import { writeFileSync } from "node:fs";

// Topics with fewer links aren't worth opening
const MIN_LINKS = 5;

const response = await fetch("https://learn-anything.xyz/llms-full.txt", { headers: { "User-Agent": "tools-search/1.0" } });
if (!response.ok) throw new Error(`HTTP ${response.status}`);
const text = await response.text();

const topics = [...text.matchAll(/^- \[(.+)\]\(https:\/\/learn-anything\.xyz\/([\w-]+)\): ([\d,]+) resource links?; (?:available|partial)\.$/gm)]
  .map(([, name, id, links]) => ({ id, name, links: Number(links.replace(/,/g, "")) }))
  .filter(({ links }) => links >= MIN_LINKS);
if (topics.length < 500) throw new Error(`Only ${topics.length} topics found; the list was not changed`);

writeFileSync(
  new URL("../src/lib/tools/learnTopics.json", import.meta.url),
  `[\n${topics.map((topic) => `  ${JSON.stringify(topic)}`).join(",\n")}\n]\n`,
);
console.log(`${topics.length} topics`);
