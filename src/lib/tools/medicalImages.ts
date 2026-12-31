import data from "./medicalImages.json";

/* Drawings by Servier Medical Art and other artists, served from Bioicons. scripts/updateMedicalImages.mjs writes the list. */

export type MedicalImage = {
  name: string;
  topic: string;
  url: string;
  file: string;
  artist: { name: string; url?: string };
  license: { name: string; url: string };
};

const FOLDER = `https://cdn.jsdelivr.net/gh/duerrsimon/bioicons@${data.commit}/static/icons`;

const LICENSES: Record<string, MedicalImage["license"]> = {
  "cc-0": { name: "CC0", url: "https://creativecommons.org/publicdomain/zero/1.0/" },
  "cc-by-3.0": { name: "CC BY 3.0", url: "https://creativecommons.org/licenses/by/3.0/" },
  "cc-by-4.0": { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
};

const ARTIST_NAMES: Record<string, string> = {
  "David-Eccles--gringer-": "David Eccles (gringer)",
  DBCLS: "DBCLS TogoTV",
  Helicase_11: "Helicase_11",
  ModifiedFrom_Servier: "Bioicons, changed from Servier Medical Art",
  Servier: "Servier Medical Art",
};

const AUTHORS: Record<string, string> = data.authors;

const artistOf = (id: string) => ({
  name: ARTIST_NAMES[id] ?? id.replace(/[-_]+/g, " ").trim(),
  url: AUTHORS[id] || undefined,
});

/** The line to put under the image or in the acknowledgments */
export function creditFor({ name, artist, license }: MedicalImage) {
  const by = artist.url ? `${artist.name} (${artist.url})` : artist.name;
  return `“${name}” by ${by}, ${license.name} (${license.url}), via Bioicons (https://bioicons.com).`;
}

const TOPIC_NAMES: Record<string, string> = {
  "Amino-Acids": "Amino acids",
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

const TOPIC_GROUPS: Record<string, Record<string, string[]>> = data.topics;

/** Human anatomy opens the page; the other topics follow by name */
const byInterest = [...TOPICS].sort((a, b) => Number(b.id === "Human_physiology") - Number(a.id === "Human_physiology"));

const IMAGES = byInterest.flatMap(({ id: topic, name: topicName }) =>
  Object.entries(TOPIC_GROUPS[topic]).flatMap(([group, files]) => {
    const [license, author] = group.split("/");
    const artist = artistOf(author);
    return files.map((file) => {
      const name = readableName(file);
      const path = [license, topic, author, `${file}.svg`].map(encodeURIComponent).join("/");
      const image: MedicalImage = { name, topic, file, url: `${FOLDER}/${path}`, artist, license: LICENSES[license] };
      return { image, words: words(name), topicWords: words(topicName) };
    });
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
