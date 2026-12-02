/**
 * Daily Papers data: research papers read from an external JSON endpoint.
 *
 * Source: PAPERS_SOURCE_URL (server-side env var) if set, otherwise
 * DEFAULT_PAPERS_SOURCE_URL below — Vishwanath Akuthota's works in OpenAlex
 * (openalex.org, a free CC0 scholarly index). ResearchGate, where his profile
 * lives, has no public API and blocks automated requests, so OpenAlex serves
 * the same papers. Nothing here invents papers or numbers: fields the source
 * doesn't provide are left out of the card.
 *
 * Accepted response shapes: an array of papers, or an object with the array
 * under `papers`, `items`, `data` or `results` (OpenAlex). Each paper may use any of these names
 * (first match wins):
 *
 *   title        title | display_name | name                    (required)
 *   url          url | link | html_url | paperUrl | doi | arxiv id (required*)
 *   published    publishedAt | published_at | published | date_published |
 *                publication_date | date | submittedOnDailyAt    (required)
 *   authors      authors (string[] | {name}[] | "A, B") | author |
 *                authorships[].author.display_name (OpenAlex)
 *   abstract     abstract | summary | description | abstract_inverted_index
 *   pdf          pdfUrl | pdf_url | pdf | best_oa_location.pdf_url
 *   thumbnail    thumbnail | image | imageUrl | image_url
 *   tags         tags | categories | keywords (string[] | {name|display_name}[])
 *   source       source | venue | conference | journal |
 *                primary_location.source.display_name   (e.g. "arXiv")
 *   upvotes      upvotes (number; shown only when present)
 *
 * * An arXiv id (`arxivId`, or an `id` like "2411.01234") becomes
 *   https://arxiv.org/abs/<id> when no url is given. Items shaped like Hugging
 *   Face's /api/daily_papers ({ paper: {...}, ... }) are flattened.
 */

import papersSnapshot from "./papersSnapshot.json";

export type ResearchPaper = {
  id: string;
  title: string;
  /** Where the card links to: the paper's page (opens in a new tab) */
  url: string;
  pdfUrl: string | null;
  /** ISO timestamp */
  publishedAt: string;
  /** YYYY-MM-DD in UTC, used for the date navigator */
  day: string;
  authors: string[];
  abstract: string | null;
  thumbnail: string | null;
  tags: string[];
  /** Venue or archive, e.g. "arXiv" */
  source: string | null;
  upvotes: number | null;
};

export type PapersResult =
  | { status: "error"; papers: [] }
  | { status: "ok"; papers: ResearchPaper[] };

/** Vishwanath Akuthota (OpenAlex author A5094254049), newest first */
export const DEFAULT_PAPERS_SOURCE_URL =
  "https://api.openalex.org/works?filter=author.id:A5094254049&sort=publication_date:desc&per_page=100" +
  "&select=id,title,display_name,publication_date,doi,authorships,primary_location,best_oa_location,abstract_inverted_index,keywords";

/** Re-fetch the source at most every 5 minutes */
const REVALIDATE_SECONDS = 300;
const ARXIV_ID = /^\d{4}\.\d{4,5}(v\d+)?$/;

type Raw = Record<string, unknown>;

const isObj = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);

function str(item: Raw, ...keys: string[]): string | null {
  for (const k of keys) {
    const v = item[k];
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return null;
}

function names(value: unknown): string[] {
  if (typeof value === "string") {
    return value
      .split(/\s*(?:,|;| and )\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => (typeof v === "string" ? v : isObj(v) ? str(v, "name", "display_name", "title", "term", "label") : null))
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.trim());
}

function httpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const u = new URL(value);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** OpenAlex stores abstracts as { word: [positions] }; rebuild the text */
function invertedIndexText(index: unknown): string | null {
  if (!isObj(index)) return null;
  const words: string[] = [];
  for (const [word, positions] of Object.entries(index)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) if (typeof pos === "number") words[pos] = word;
  }
  const text = words.filter(Boolean).join(" ").trim();
  return text || null;
}

const nested = (item: Raw, a: string, b: string): Raw | null => {
  const outer = item[a];
  return isObj(outer) && isObj(outer[b]) ? (outer[b] as Raw) : null;
};

function normalize(input: unknown): ResearchPaper | null {
  if (!isObj(input)) return null;
  // Hugging Face daily_papers: { paper: {...}, title, thumbnail, publishedAt }
  const item: Raw = isObj(input.paper) ? { ...input.paper, ...input } : input;

  const title = str(item, "title", "display_name", "name");
  if (!title) return null;

  const rawId = str(item, "arxivId", "arxiv_id", "id");
  const arxivId = rawId && ARXIV_ID.test(rawId) ? rawId : null;
  const url =
    httpUrl(str(item, "url", "link", "html_url", "paperUrl", "paper_url", "doi")) ??
    (arxivId ? `https://arxiv.org/abs/${arxivId}` : null);
  if (!url) return null;

  const dateRaw = str(item, "publishedAt", "published_at", "published", "date_published", "publication_date", "date", "submittedOnDailyAt");
  const time = dateRaw ? Date.parse(dateRaw) : NaN;
  if (Number.isNaN(time)) return null;
  const publishedAt = new Date(time).toISOString();

  const upvotes = typeof item.upvotes === "number" && Number.isFinite(item.upvotes) ? item.upvotes : null;

  return {
    id: rawId ?? url,
    title: title.replace(/\s+/g, " "),
    url,
    pdfUrl:
      httpUrl(str(item, "pdfUrl", "pdf_url", "pdf")) ??
      httpUrl(isObj(item.best_oa_location) ? str(item.best_oa_location, "pdf_url") : null) ??
      (arxivId ? `https://arxiv.org/pdf/${arxivId}` : null),
    publishedAt,
    day: publishedAt.slice(0, 10),
    authors: Array.isArray(item.authorships)
      ? item.authorships
          .map((a) => (isObj(a) && isObj(a.author) ? str(a.author, "display_name", "name") : null))
          .filter((n): n is string => Boolean(n))
      : names(item.authors ?? item.author),
    abstract:
      (str(item, "abstract", "summary", "description") ?? invertedIndexText(item.abstract_inverted_index))?.replace(
        /\s+/g,
        " ",
      ) ?? null,
    thumbnail: httpUrl(str(item, "thumbnail", "image", "imageUrl", "image_url")),
    tags: Array.from(new Set(names(item.tags ?? item.categories ?? item.keywords))),
    source:
      str(item, "source", "venue", "conference", "journal") ??
      (nested(item, "primary_location", "source") ? str(nested(item, "primary_location", "source")!, "display_name") : null),
    upvotes,
  };
}

function listFrom(json: unknown): unknown[] {
  if (Array.isArray(json)) return json;
  if (isObj(json)) {
    for (const key of ["papers", "items", "data", "results"]) {
      if (Array.isArray(json[key])) return json[key] as unknown[];
    }
  }
  return [];
}

/** Normalize, de-duplicate by id, newest first */
function toPapers(json: unknown): ResearchPaper[] {
  const seen = new Set<string>();
  return listFrom(json)
    .map(normalize)
    .filter((p): p is ResearchPaper => {
      if (!p || seen.has(p.id)) return false;
      seen.add(p.id);
      return true;
    })
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

/** Give up on a slow source so the page never hangs waiting for it */
const FETCH_TIMEOUT_MS = 6000;

/**
 * Research papers, newest first.
 *
 * Tries the live source first. For the default OpenAlex source, a saved copy
 * (papersSnapshot.json) is used whenever the live request fails or comes back
 * empty — OpenAlex can refuse, rate-limit or time out requests from hosting
 * providers' servers even when it answers a normal computer fine. Refresh the
 * snapshot by saving the DEFAULT_PAPERS_SOURCE_URL response over that file.
 */
export async function loadResearchPapers(): Promise<PapersResult> {
  const custom = process.env.PAPERS_SOURCE_URL?.trim();
  const source = custom || DEFAULT_PAPERS_SOURCE_URL;

  try {
    const res = await fetch(source, {
      headers: { Accept: "application/json", "User-Agent": "openvals-website (daily papers)" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) {
      const body = (await res.text().catch(() => "")).slice(0, 200);
      throw new Error(`HTTP ${res.status} from ${new URL(source).host}: ${body}`);
    }
    const papers = toPapers(await res.json());
    if (papers.length > 0 || custom) return { status: "ok", papers };
    console.error("Research papers source returned no papers; using the saved copy");
  } catch (error) {
    console.error("Failed to load research papers from the live source", error);
    if (custom) return { status: "error", papers: [] };
  }

  // Default source only: fall back to the saved OpenAlex response
  const snapshot = toPapers(papersSnapshot);
  return snapshot.length > 0 ? { status: "ok", papers: snapshot } : { status: "error", papers: [] };
}
