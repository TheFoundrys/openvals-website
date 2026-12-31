import { readQuery } from "./query";

/* The tools on /tools and in /api/v1/search. Sites checked on 19 December 2026,
   and the last three learning tools on 31 December 2026. */

export const CATEGORIES = [
  { id: "research", name: "Research and papers" },
  { id: "learning", name: "Learning tools" },
  { id: "web", name: "Web and everyday" },
  { id: "media", name: "Music, radio and video" },
  { id: "design", name: "Images and design" },
  { id: "code", name: "Developer tools" },
  { id: "privacy", name: "Privacy and security" },
  { id: "files", name: "Files and PDFs" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export type Tool = {
  id: string;
  name: string;
  domain: string;
  category: CategoryId;
  text: string;
  /** Other words people search for */
  keywords: string;
  /** Shown when the site has moved or stopped working */
  note?: string;
  /** Its page in OpenVals, when it can be used here */
  page?: string;
  /** Made by OpenVals, not by another website */
  own?: boolean;
};

/* Only the free tools are shown for now. The paid tools and the ones that only open another
   website are commented out below; remove the // to bring one back. */
export const TOOLS: Tool[] = [
  { id: "unpaywall", name: "Unpaywall", domain: "unpaywall.org", category: "research", text: "Find free, legal copies of research papers", keywords: "open access pdf journal article doi" },
  { id: "doaj", name: "DOAJ", domain: "doaj.org", category: "research", text: "Search free academic journals and articles", keywords: "open access directory journal article" },
  // { id: "elicit", name: "Elicit", domain: "elicit.com", category: "research", text: "Research assistant that finds and summarises papers", keywords: "ai literature review evidence" },
  // { id: "consensus", name: "Consensus", domain: "consensus.app", category: "research", text: "Answers to questions, backed by research", keywords: "ai evidence science question" },
  // { id: "connected-papers", name: "Connected Papers", domain: "connectedpapers.com", category: "research", text: "See how research papers relate to each other", keywords: "graph citation literature map" },
  { id: "semantic-scholar", name: "Semantic Scholar", domain: "semanticscholar.org", category: "research", text: "Search academic papers across every field", keywords: "ai citation science literature" },
  // { id: "scispace", name: "SciSpace", domain: "scispace.com", category: "research", text: "Understand research papers in plain language", keywords: "ai explain pdf summary" },
  { id: "open-library", name: "Open Library", domain: "openlibrary.org", category: "learning", text: "Borrow and read books online", keywords: "ebook reading library" },
  // { id: "gutenberg", name: "Project Gutenberg", domain: "gutenberg.org", category: "learning", text: "More than 70,000 free ebooks", keywords: "classic literature public domain download" },
  { id: "openstax", name: "OpenStax", domain: "openstax.org", category: "learning", text: "Free, peer-reviewed textbooks", keywords: "books school college course student" },
  // { id: "open-culture", name: "Open Culture", domain: "openculture.com", category: "learning", text: "Free courses, films and audiobooks", keywords: "books class lecture movie education" },
  // { id: "wolfram-alpha", name: "WolframAlpha", domain: "wolframalpha.com", category: "learning", text: "Solve maths, science and data problems", keywords: "calculator equation math compute" },
  { id: "learn-anything", name: "Learn Anything", domain: "learn-anything.xyz", category: "learning", text: "Find learning resources for almost any topic", keywords: "study course guide tutorial map curated education", page: "/tools/learn-anything" },
  { id: "quickref", name: "QuickRef.ME", domain: "quickref.me", category: "learning", text: "Cheat sheets for developers", keywords: "programming code commands shortcuts reference syntax python git", page: "/tools/cheat-sheets" },
  { id: "servier-medical-art", name: "Servier Medical Art", domain: "smart.servier.com", category: "learning", text: "Free medical images for slides and papers, with credit", keywords: "medicine biology anatomy health illustration picture drawing presentation science", page: "/tools/medical-images" },
  { id: "internet-archive", name: "Internet Archive", domain: "archive.org", category: "web", text: "Old web pages, books, films and software", keywords: "wayback machine history library" },
  // { id: "archive-today", name: "archive.today", domain: "archive.ph", category: "web", text: "Save a lasting copy of a web page", keywords: "snapshot screenshot backup" },
  // { id: "similarsites", name: "SimilarSites", domain: "similarsites.com", category: "web", text: "Find websites like one you know", keywords: "alternative discover" },
  // { id: "alternativeto", name: "AlternativeTo", domain: "alternativeto.net", category: "web", text: "Find alternatives to apps and software", keywords: "replacement compare program" },
  // { id: "tineye", name: "TinEye", domain: "tineye.com", category: "web", text: "Find where an image appears online", keywords: "reverse image search photo source" },
  // { id: "raindrop", name: "Raindrop.io", domain: "raindrop.io", category: "web", text: "Save and organise bookmarks", keywords: "links collection manager" },
  // { id: "downdetector", name: "Downdetector", domain: "downdetector.com", category: "web", text: "Check whether a service is down", keywords: "outage status problem" },
  // { id: "fast", name: "Fast.com", domain: "fast.com", category: "web", text: "Test your internet speed", keywords: "bandwidth connection wifi" },
  // { id: "justwatch", name: "JustWatch", domain: "justwatch.com", category: "media", text: "Find where to stream a film or show", keywords: "movie tv netflix watch" },
  // { id: "summarize-tech", name: "summarize.tech", domain: "summarize.tech", category: "media", text: "Summaries of YouTube videos", keywords: "ai video transcript", note: "Not working when last checked" },
  // { id: "radio-garden", name: "Radio Garden", domain: "radio.garden", category: "media", text: "Listen to live radio around the world", keywords: "station globe music" },
  // { id: "every-noise", name: "Every Noise at Once", domain: "everynoise.com", category: "media", text: "Explore music genres", keywords: "discover artist spotify" },
  // { id: "tunefind", name: "Tunefind", domain: "tunefind.com", category: "media", text: "Find songs from films and shows", keywords: "soundtrack movie tv music" },
  // { id: "music-for-programming", name: "Music for Programming", domain: "musicforprogramming.net", category: "media", text: "Long mixes for focused work", keywords: "concentration coding ambient" },
  // { id: "mynoise", name: "myNoise", domain: "mynoise.net", category: "media", text: "Background sounds you can adjust", keywords: "focus sleep rain ambient white noise" },
  // { id: "coffitivity", name: "Coffitivity", domain: "coffitivity.com", category: "media", text: "Caf\u00e9 sounds to work to", keywords: "coffee focus ambient background" },
  { id: "photopea", name: "Photopea", domain: "photopea.com", category: "design", text: "Edit images in the browser, like Photoshop", keywords: "photo editor psd layers", page: "/tools/photopea" },
  // { id: "squoosh", name: "Squoosh", domain: "squoosh.app", category: "design", text: "Make image files smaller", keywords: "compress optimise webp jpeg png resize" },
  // { id: "remove-bg", name: "remove.bg", domain: "remove.bg", category: "design", text: "Remove the background from an image", keywords: "photo cutout transparent", note: "Now part of Canva" },
  // { id: "cleanup-pictures", name: "Cleanup.pictures", domain: "cleanup.pictures", category: "design", text: "Remove objects from photos", keywords: "erase retouch image" },
  // { id: "unscreen", name: "Unscreen", domain: "unscreen.com", category: "design", text: "Remove the background from a video", keywords: "green screen cutout", note: "Now part of Canva" },
  // { id: "shots", name: "Shots", domain: "shots.so", category: "design", text: "Turn screenshots into product mockups", keywords: "image device presentation" },
  // { id: "smartmockups", name: "Smartmockups", domain: "smartmockups.com", category: "design", text: "Create product mockups", keywords: "template device image", note: "Now part of Canva" },
  // { id: "carbon", name: "Carbon", domain: "carbon.now.sh", category: "code", text: "Turn code into a good-looking image", keywords: "screenshot snippet share" },
  // { id: "ray-so", name: "Ray.so", domain: "ray.so", category: "code", text: "Make code screenshots", keywords: "image snippet share" },
  // { id: "phind", name: "Phind", domain: "phind.com", category: "code", text: "AI answers for developers", keywords: "programming search assistant" },
  // { id: "regex101", name: "regex101", domain: "regex101.com", category: "code", text: "Write and test regular expressions", keywords: "regexp pattern debug" },
  // { id: "code-beautify", name: "Code Beautify", domain: "codebeautify.org", category: "code", text: "Format and convert code", keywords: "json xml html css minify validate" },
  // { id: "json-formatter", name: "JSON Formatter", domain: "jsonformatter.org", category: "code", text: "Format and check JSON", keywords: "validate beautify parse" },
  // { id: "explainshell", name: "explainshell", domain: "explainshell.com", category: "code", text: "See what a terminal command does", keywords: "bash linux command line" },
  { id: "haveibeenpwned", name: "Have I Been Pwned", domain: "haveibeenpwned.com", category: "privacy", text: "Check whether your data was in a breach", keywords: "password leak email hacked security", page: "/tools/password-check" },
  // { id: "virustotal", name: "VirusTotal", domain: "virustotal.com", category: "privacy", text: "Scan files and links for malware", keywords: "virus security url" },
  // { id: "privnote", name: "Privnote", domain: "privnote.com", category: "privacy", text: "Send notes that delete themselves", keywords: "secret message private" },
  // { id: "temp-mail", name: "Temp Mail", domain: "temp-mail.org", category: "privacy", text: "A temporary email address", keywords: "disposable inbox spam" },
  // { id: "10minutemail", name: "10 Minute Mail", domain: "10minutemail.com", category: "privacy", text: "An email address that lasts ten minutes", keywords: "temporary disposable inbox" },
  // { id: "file-io", name: "file.io", domain: "file.io", category: "files", text: "Share a file that deletes itself", keywords: "temporary upload transfer" },
  // { id: "smallpdf", name: "Smallpdf", domain: "smallpdf.com", category: "files", text: "Convert, compress and edit PDFs", keywords: "word merge sign document" },
  // { id: "ilovepdf", name: "iLovePDF", domain: "ilovepdf.com", category: "files", text: "Merge and split PDFs", keywords: "combine compress convert document" },
];

/** Simple tools of our own, for the sites that can't be connected. They run in the visitor's browser */
export const OWN_TOOLS: Tool[] = [
  { id: "openvals-json", name: "JSON formatter", domain: "openvalidations.com", category: "code", text: "Check JSON and make it easy to read", keywords: "validate beautify parse minify pretty format code", page: "/tools/json-formatter", own: true },
  { id: "openvals-regex", name: "Regex tester", domain: "openvalidations.com", category: "code", text: "Try a regular expression on your own text", keywords: "regexp pattern match test debug", page: "/tools/regex-tester", own: true },
  { id: "openvals-image", name: "Image compressor", domain: "openvalidations.com", category: "design", text: "Make photos smaller before you share them", keywords: "compress optimise resize webp jpeg png file size reduce shrink picture", page: "/tools/image-compressor", own: true },
  { id: "openvals-pdf", name: "Merge and split PDFs", domain: "openvalidations.com", category: "files", text: "Join PDFs or keep only the pages you need", keywords: "combine extract remove delete reorder pages document", page: "/tools/pdf-pages", own: true },
];

/* What it takes to use each tool inside OpenVals, not what its own website costs.
   Prices and terms checked on 23 December 2026. */
export const ACCESS = [
  { id: "free", name: "Free" },
  { id: "paid", name: "Paid" },
  { id: "redirect", name: "Redirect" },
] as const;

export type AccessId = (typeof ACCESS)[number]["id"];

const FREE = new Set("unpaywall doaj open-library openstax internet-archive haveibeenpwned photopea semantic-scholar servier-medical-art quickref learn-anything".split(" "));
const PAID = new Set("wolfram-alpha virustotal tineye remove-bg cleanup-pictures ilovepdf elicit consensus justwatch".split(" "));

export function accessOf(tool: Tool): AccessId {
  if (tool.own || FREE.has(tool.id)) return "free";
  return PAID.has(tool.id) ? "paid" : "redirect";
}

export function isCategoryId(value: unknown): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value);
}

export const categoryName = (id: CategoryId) => CATEGORIES.find((category) => category.id === id)!.name;

/** Words that say nothing about which tool someone needs */
const FILLER = new Set(
  "a an and are best can do find for free from get how i in is it me my need of on online or please show site that the to tool tools use want website what where which with".split(" "),
);

/** "papers" and "paper", "images" and "image" should match each other */
const stem = (word: string) => (word.length > 3 ? word.replace(/ing$/, "").replace(/(es|s|e)$/, "") : word);

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

const INDEX = [...OWN_TOOLS, ...TOOLS].map((tool) => ({
  tool,
  fields: [
    { weight: 8, words: words(tool.own ? tool.name : `${tool.name} ${tool.domain}`).map(stem) },
    { weight: 4, words: words(tool.text).map(stem) },
    { weight: 2, words: words(`${tool.keywords} ${categoryName(tool.category)}`).map(stem) },
  ],
}));

/**
 * Tools that fit a search, best first. A tool must match at least half of the
 * words, so "merge two pdf files" still finds the PDF tools.
 */
export function searchTools(query: string, category?: CategoryId): Tool[] {
  const { kind, text } = readQuery(query);
  // A website finds only the tool at that address; a DOI or a command finds none
  if (kind !== "words") return TOOLS.filter((tool) => kind === "site" && tool.domain === text.split("/")[0].toLowerCase());

  const all = words(query);
  const useful = all.filter((word) => !FILLER.has(word));
  const wanted = [...new Set((useful.length > 0 ? useful : all).map(stem))];
  const pool = INDEX.filter(({ tool }) => !category || tool.category === category);
  if (wanted.length === 0) return pool.map(({ tool }) => tool);

  return pool
    .map(({ tool, fields }) => {
      const scores = wanted.map((word) =>
        Math.max(
          ...fields.map((field) =>
            field.words.includes(word) ? field.weight : word.length > 2 && field.words.some((w) => w.startsWith(word)) ? field.weight / 2 : 0,
          ),
        ),
      );
      const hits = scores.filter(Boolean).length;
      return { tool, hits, score: scores.reduce((sum, score) => sum + score, 0) };
    })
    .filter(({ hits }) => hits > 0 && hits * 2 >= wanted.length)
    .sort((a, b) => b.hits - a.hits || b.score - a.score)
    .map(({ tool }) => tool);
}
