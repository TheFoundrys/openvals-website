import topics from "./learnTopics.json";

/* Topics of Learn Anything. scripts/updateLearnTopics.mjs writes the list. */

export type LearnTopic = { id: string; name: string; links: number };

export const TOPICS_PATH = "/tools/learn-anything";
export const TOPIC_COUNT = topics.length;

const byName = (a: LearnTopic, b: LearnTopic) => a.name.localeCompare(b.name, "en");

const TOPICS: LearnTopic[] = [...topics].sort(byName);

const BY_ID = new Map(TOPICS.map((topic) => [topic.id, topic]));

export const findTopic = (id: string) => BY_ID.get(id);

export const topicUrl = (id: string) => `https://learn-anything.xyz/${id}`;

const pick = (ids: string) => ids.split(" ").flatMap((id) => BY_ID.get(id) ?? []);

/** A starting point, before a search or a letter */
export const SUBJECTS = [
  { name: "Technology", topics: pick("programming python javascript web databases algorithms operating-systems networking security") },
  { name: "AI and data", topics: pick("artificial-intelligence machine-learning neural-networks computer-vision data-science statistics") },
  { name: "Science", topics: pick("math physics chemistry biology neuroscience medicine research") },
  { name: "Art and creativity", topics: pick("art design photography music drawing animation 3d-modeling writing") },
  { name: "Mind and health", topics: pick("psychology philosophy health nutrition fitness sleep meditation") },
  { name: "People and places", topics: pick("languages history geography education law politics") },
  { name: "Work and business", topics: pick("startups business marketing finance investing management product-management") },
];

const letterOf = ({ name }: LearnTopic) => (/^[a-z]/i.test(name) ? name[0].toLowerCase() : "0-9");

export const LETTERS = [...new Set(TOPICS.map(letterOf))].sort();

export const topicsByLetter = (letter: string) => TOPICS.filter((topic) => letterOf(topic) === letter);

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}+#]+/gu) ?? [];

/** Topics whose name has every word of the search; exact names, then those with the most links, come first */
export function searchTopics(query: string): LearnTopic[] {
  const wanted = words(query);
  if (wanted.length === 0) return [];
  const exact = wanted.join(" ");
  const rank = ({ name }: LearnTopic) => Number(words(name).join(" ") === exact);
  return TOPICS.filter(({ name }) => {
    const list = words(name);
    return wanted.every((word) => list.some((item) => item.startsWith(word)));
  }).sort((a, b) => rank(b) - rank(a) || b.links - a.links);
}
