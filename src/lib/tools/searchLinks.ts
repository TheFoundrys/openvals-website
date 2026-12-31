import { TOOLS, type CategoryId, type Tool } from "./catalog";
import { readQuery, type QueryKind } from "./query";

/* Tools that open with the search already filled in. Each address was opened and
   checked on 21 December 2026 (Servier on 31 December), except TinEye, which showed a bot check. */

const LINKS: Record<string, { kind: QueryKind; url: (query: string) => string }> = {
  "semantic-scholar": { kind: "words", url: (q) => `https://www.semanticscholar.org/search?q=${q}` },
  "connected-papers": { kind: "words", url: (q) => `https://www.connectedpapers.com/search?q=${q}` },
  scispace: { kind: "words", url: (q) => `https://scispace.com/search?q=${q}` },
  consensus: { kind: "words", url: (q) => `https://consensus.app/results/?q=${q}` },
  gutenberg: { kind: "words", url: (q) => `https://www.gutenberg.org/ebooks/search/?query=${q}` },
  "open-culture": { kind: "words", url: (q) => `https://www.openculture.com/search?q=${q}` },
  "wolfram-alpha": { kind: "words", url: (q) => `https://www.wolframalpha.com/input?i=${q}` },
  "servier-medical-art": { kind: "words", url: (q) => `https://smart.servier.com/?s=${q}` },
  alternativeto: { kind: "words", url: (q) => `https://alternativeto.net/browse/search/?q=${q}` },
  justwatch: { kind: "words", url: (q) => `https://www.justwatch.com/us/search?q=${q}` },
  "radio-garden": { kind: "words", url: (q) => `https://radio.garden/search?q=${q}` },
  tineye: { kind: "image", url: (q) => `https://tineye.com/search?url=${q}` },
  virustotal: { kind: "site", url: (q) => `https://www.virustotal.com/gui/search/${q}` },
  similarsites: { kind: "site", url: (q) => `https://www.similarsites.com/site/${q}` },
  "archive-today": { kind: "site", url: (q) => `https://archive.ph/newest/https://${q}` },
  explainshell: { kind: "command", url: (q) => `https://explainshell.com/explain?cmd=${q}` },
};

export type SearchLink = { tool: Tool; url: string };

export function searchLinks(input: string, category?: CategoryId): SearchLink[] {
  const { kind, text } = readQuery(input);
  if (!text) return [];
  // These sites look up a whole website, not one page of it
  const query = encodeURIComponent(kind === "site" ? text.split("/")[0] : text);
  return TOOLS.flatMap((tool) => {
    const link = LINKS[tool.id];
    if (link?.kind !== kind || (category && tool.category !== category)) return [];
    return { tool, url: link.url(query) };
  });
}
