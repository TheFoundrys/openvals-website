import data from "./medicalImages.json";

/* Servier Medical Art drawings, served from Bioicons. scripts/updateMedicalImages.mjs writes the list. */

export type MedicalImage = { name: string; topic: string; url: string; file: string };

export const IMAGE_CREDIT =
  "Images by Servier Medical Art (https://smart.servier.com), licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/), via Bioicons.";

const FOLDER = `https://cdn.jsdelivr.net/gh/duerrsimon/bioicons@${data.commit}/static/icons/cc-by-3.0`;

const TOPIC_NAMES: Record<string, string> = {
  Blood_Immunology: "Blood and immunity",
  "People-Other": "People",
  Plants_Algae: "Plants and algae",
  Receptors_channels: "Receptors and channels",
};

const ACRONYMS: Record<string, string> = { dna: "DNA", rna: "RNA", mrna: "mRNA", trna: "tRNA", atp: "ATP", hiv: "HIV", "3d": "3D" };

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "venous-thrombosis-4" -> "Venous thrombosis 4" */
function readableName(file: string) {
  const words = file.split(/[-_.()\s]+/).filter(Boolean);
  const name = words.map((word) => ACRONYMS[word.toLowerCase()] ?? word).join(" ");
  return /^[a-z]+[A-Z]/.test(name) ? name : sentence(name);
}

export const TOPICS = Object.keys(data.topics)
  .map((id) => ({ id, name: TOPIC_NAMES[id] ?? sentence(id.replace(/_/g, " ").toLowerCase()) }))
  .sort((a, b) => a.name.localeCompare(b.name));

/** "kidneys" should find "kidney" */
const words = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map((word) => (word.length > 3 ? word.replace(/s$/, "") : word));

const IMAGES = Object.entries(data.topics).flatMap(([topic, files]) =>
  files.map((file) => {
    const name = readableName(file);
    return {
      image: { name, topic, file, url: `${FOLDER}/${topic}/Servier/${encodeURIComponent(file)}.svg` } satisfies MedicalImage,
      words: words(name),
      topicWords: words(TOPICS.find(({ id }) => id === topic)!.name),
    };
  }),
);

export const IMAGE_COUNT = IMAGES.length;

/** Images whose name or topic has every word of the search; matching names come first */
export function searchMedicalImages(query: string, topic?: string): MedicalImage[] {
  const wanted = words(query);
  const has = (list: string[], word: string) => list.some((item) => item.startsWith(word));
  const pool = IMAGES.filter(({ image }) => !topic || image.topic === topic);
  const byName = pool.filter((item) => wanted.every((word) => has(item.words, word)));
  if (wanted.length === 0) return byName.map(({ image }) => image);
  const named = new Set(byName);
  const byTopic = pool.filter((item) => !named.has(item) && wanted.every((word) => has(item.words, word) || has(item.topicWords, word)));
  return [...byName, ...byTopic].map(({ image }) => image);
}
