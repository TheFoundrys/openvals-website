/**
 * arXiv API (export.arxiv.org/api/query) for
 *   - one paper's full record (the /papers/<id> page), and
 *   - the OpenVals-related papers of the last few listings for
 *     /papers/feed.json (subject classes in ARXIV_SUBJECTS, OpenVals topic in
 *     title or abstract, submitted inside the listings' windows).
 * The Daily Papers lists themselves come from arXiv's listing pages, see
 * papersListing.ts.
 *
 * arXiv asks API users to stay under one request every 3 seconds; responses
 * are cached (REVALIDATE_SECONDS, an hour for paper pages).
 */

import { cache } from "react";
import { addDaysToDay, listingWindow, stepListingDay } from "./papersDates";
import { ARXIV_CATEGORIES, arxivTopicQuery, openValsTopics, type OpenValsTopic } from "./papersTopics";

export type ResearchPaper = {
  /** arXiv id without version, e.g. "2612.02900" */
  id: string;
  title: string;
  /** arxiv.org/abs/<id> */
  url: string;
  pdfUrl: string;
  /** First-version submission time (ISO); null if arXiv's API didn't send it */
  publishedAt: string | null;
  /**
   * YYYY-MM-DD of the Daily Papers day it is shown on: the day it was
   * submitted (UTC, as arXiv prints it). arXiv announces it later.
   */
  day: string;
  authors: string[];
  abstract: string | null;
  /** arXiv has no thumbnails; always null (the card draws the title) */
  thumbnail: null;
  /** arXiv categories, primary first */
  tags: string[];
  topics: OpenValsTopic[];
  /** Primary arXiv category, e.g. "cs.CL" */
  source: string;
  /** arXiv has no upvotes; always null */
  upvotes: null;
};

const API_URL = "https://export.arxiv.org/api/query";
const REVALIDATE_SECONDS = 300;
const FETCH_TIMEOUT_MS = 15000;
const ARXIV_ID = /^\d{4}\.\d{4,5}$/;
const HEADERS = { Accept: "application/atom+xml", "User-Agent": "openvals-website (daily papers)" };

/* ── Minimal Atom parsing for arXiv's response ─────────────────────────── */

const decode = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");

const clean = (s: string | undefined) => (s ? decode(s).replace(/\s+/g, " ").trim() : "");

function tag(xml: string, name: string): string | undefined {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m?.[1];
}

function tags(xml: string, name: string): string[] {
  return Array.from(xml.matchAll(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "g")), (m) => m[1]);
}

function attrs(xml: string, name: string, attr: string): string[] {
  return Array.from(xml.matchAll(new RegExp(`<${name}\\b[^>]*\\b${attr}="([^"]*)"`, "g")), (m) => decode(m[1]));
}

type ArxivEntry = {
  id: string;
  version: string;
  title: string;
  abstract: string;
  published: string;
  updated: string;
  authors: string[];
  primaryCategory: string;
  categories: string[];
  comment: string | null;
  journalRef: string | null;
  doi: string | null;
};

function parseEntries(xml: string): { total: number; entries: ArxivEntry[] } {
  const total = Number(tag(xml, "opensearch:totalResults") ?? 0) || 0;
  const entries: ArxivEntry[] = [];
  for (const entry of tags(xml, "entry")) {
    // <id>http://arxiv.org/abs/2612.02900v1</id>
    const idMatch = clean(tag(entry, "id")).match(/abs\/(\d{4}\.\d{4,5})(v\d+)?$/);
    if (!idMatch) continue;
    const title = clean(tag(entry, "title"));
    const published = clean(tag(entry, "published"));
    if (!title || Number.isNaN(Date.parse(published))) continue;
    const primary = attrs(entry, "arxiv:primary_category", "term")[0] ?? "";
    const categories = Array.from(new Set([primary, ...attrs(entry, "category", "term")].filter(Boolean)));
    entries.push({
      id: idMatch[1],
      version: idMatch[2] ?? "",
      title,
      abstract: clean(tag(entry, "summary")),
      published,
      updated: clean(tag(entry, "updated")),
      authors: tags(entry, "author").map((a) => clean(tag(a, "name"))).filter(Boolean),
      primaryCategory: primary,
      categories,
      comment: clean(tag(entry, "arxiv:comment")) || null,
      journalRef: clean(tag(entry, "arxiv:journal_ref")) || null,
      doi: clean(tag(entry, "arxiv:doi")) || null,
    });
  }
  return { total, entries };
}

async function queryArxiv(params: Record<string, string>, revalidate = REVALIDATE_SECONDS, timeout = FETCH_TIMEOUT_MS) {
  const url = `${API_URL}?${new URLSearchParams(params).toString()}`;
  const res = await fetch(url, {
    headers: HEADERS,
    signal: AbortSignal.timeout(timeout),
    next: { revalidate },
  });
  if (!res.ok) {
    const body = (await res.text().catch(() => "")).slice(0, 200);
    throw new Error(`HTTP ${res.status} from export.arxiv.org: ${body}`);
  }
  return parseEntries(await res.text());
}

function toPaper(e: ArxivEntry): ResearchPaper {
  const publishedAt = new Date(e.published).toISOString();
  return {
    id: e.id,
    title: e.title,
    url: `https://arxiv.org/abs/${e.id}`,
    pdfUrl: `https://arxiv.org/pdf/${e.id}`,
    publishedAt,
    day: publishedAt.slice(0, 10),
    authors: e.authors,
    abstract: e.abstract || null,
    thumbnail: null,
    tags: e.categories,
    topics: openValsTopics(e.title, e.abstract),
    source: e.primaryCategory || "arXiv",
    upvotes: null,
  };
}

/* ── List pages ────────────────────────────────────────────────────────── */

/** Instant → arXiv's YYYYMMDDHHMM (GMT) */
const stamp = (t: Date) => t.toISOString().slice(0, 16).replace(/[-T:]/g, "");

function searchQuery(from: Date, to: Date): string {
  const cats = ARXIV_CATEGORIES.map((c) => `cat:${c}`).join(" OR ");
  // The window is [from, to); arXiv's range is inclusive, so end a minute early
  const end = new Date(to.getTime() - 60_000);
  return `(${cats}) AND (${arxivTopicQuery()}) AND submittedDate:[${stamp(from)} TO ${stamp(end)}]`;
}

/**
 * OpenVals-related papers in arXiv's last `count` listings up to `latest`,
 * newest first (for /papers/feed.json). Throws if arXiv can't be reached.
 */
export async function loadRecentListings(latest: string, count: number): Promise<ResearchPaper[]> {
  const from = listingWindow(stepListingDay(latest, -(count - 1))).from;
  const { entries } = await queryArxiv({
    search_query: searchQuery(from, listingWindow(latest).to),
    start: "0",
    max_results: "1000",
    sortBy: "submittedDate",
    sortOrder: "descending",
  });
  return entries.map(toPaper);
}

/* ── A day's papers, by submission time ────────────────────────────────── */

/** arXiv asks for one API request every 3 seconds */
const API_GAP_MS = 3000;
let nextApiSlot = 0;

async function apiTurn(): Promise<void> {
  const wait = nextApiSlot - Date.now();
  nextApiSlot = Math.max(Date.now(), nextApiSlot) + API_GAP_MS;
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
}

/** Papers per request when loading a day by submission time (~1.1 MB of Atom) */
export const WINDOW_PAGE_SIZE = 500;

/** Wait before the one retry when arXiv says "too many requests" */
const RETRY_WAIT_MS = 15_000;
/** After arXiv refuses twice, don't ask again for this long: visitors get the fallback at once */
const COOL_DOWN_MS = 60_000;
let blockedUntil = 0;

/** Every arXiv paper, in every field, submitted on `day` (UTC), newest first, one page at a time */
export async function loadSubmittedDay(day: string, page: number): Promise<{ total: number; papers: ResearchPaper[] }> {
  if (Date.now() < blockedUntil) throw new Error("arXiv's API refused a moment ago; not asking again yet");
  const from = new Date(`${day}T00:00:00Z`);
  const to = new Date(`${addDaysToDay(day, 1)}T00:00:00Z`);
  const query = async () => {
    await apiTurn();
    return queryArxiv(
      {
        // arXiv's range is inclusive, so end a minute before midnight
        search_query: `submittedDate:[${stamp(from)} TO ${stamp(new Date(to.getTime() - 60_000))}]`,
        start: String((page - 1) * WINDOW_PAGE_SIZE),
        max_results: String(WINDOW_PAGE_SIZE),
        sortBy: "submittedDate",
        sortOrder: "descending",
      },
      0,
    );
  };
  let result: Awaited<ReturnType<typeof query>>;
  try {
    result = await query();
  } catch {
    await new Promise((r) => setTimeout(r, RETRY_WAIT_MS));
    try {
      result = await query();
    } catch (error) {
      blockedUntil = Date.now() + COOL_DOWN_MS;
      throw error;
    }
  }
  return { total: result.total, papers: result.entries.map(toPaper) };
}

/* ── One author (the /papers/authors/<name> page and its feed) ──────────── */

/** Clean an author name from a URL: no quotes, at most 100 characters */
export function cleanAuthorName(raw: string): string {
  return raw.replace(/["\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 100);
}

/** An author's papers take arXiv up to ~15 s when it hasn't been asked for them lately */
const AUTHOR_TIMEOUT_MS = 25_000;
/** arXiv often refuses servers that share an address with others (HTTP 429): waits before asking again */
const AUTHOR_RETRY_WAITS_MS = [4_000, 10_000];
/** No new try after this long */
const AUTHOR_GIVE_UP_MS = 30_000;

/**
 * One page of an author's arXiv papers, newest first, by exact name (arXiv's au:"First Last").
 * arXiv has no author ids in its API, so two people with the same name share
 * one list. Throws if arXiv can't be reached; day lists then don't ask arXiv
 * for a minute either, so recentPapersBy() can read the saved ones at once.
 */
export async function loadAuthorPapers(name: string, max: number, page = 1): Promise<{ total: number; papers: ResearchPaper[] }> {
  const query = () =>
    queryArxiv(
      {
        search_query: `au:"${name}"`,
        start: String((page - 1) * max),
        max_results: String(max),
        sortBy: "submittedDate",
        sortOrder: "descending",
      },
      3600,
      AUTHOR_TIMEOUT_MS,
    );
  const started = Date.now();
  for (let attempt = 0; ; attempt++) {
    try {
      const { total, entries } = await query();
      return { total, papers: entries.map(toPaper) };
    } catch (error) {
      if (attempt === AUTHOR_RETRY_WAITS_MS.length || Date.now() - started > AUTHOR_GIVE_UP_MS) {
        blockedUntil = Date.now() + COOL_DOWN_MS;
        throw error;
      }
      await new Promise((r) => setTimeout(r, AUTHOR_RETRY_WAITS_MS[attempt]));
      await apiTurn();
    }
  }
}

/* ── One paper (the /papers/<id> page) ─────────────────────────────────── */

export type PaperDetail = {
  id: string;
  version: string;
  title: string;
  authors: string[];
  abstract: string | null;
  /** First version (ISO) */
  publishedAt: string;
  /** Latest version (ISO), when it differs from the first */
  updatedAt: string | null;
  primaryCategory: string;
  categories: string[];
  comment: string | null;
  journalRef: string | null;
  doi: string | null;
  arxivUrl: string;
  pdfUrl: string;
  htmlUrl: string;
  topics: OpenValsTopic[];
};

/** A row of the table on arxiv.org/abs/<id>, e.g. "comments" or "jref" */
const absCell = (html: string, name: string) =>
  clean(html.match(new RegExp(`<td class="tablecell ${name}[^"]*">([\\s\\S]*?)</td>`))?.[1].replace(/<[^>]+>/g, " ")) || null;

/** "18 Dec 2026" → ISO */
const absDate = (text: string | undefined) => {
  const time = text ? Date.parse(`${text} 00:00 UTC`) : NaN;
  return Number.isNaN(time) ? null : new Date(time).toISOString();
};

/** The same record from arXiv's own page for the paper. Null if its layout isn't what we expect */
export function parseAbsPage(html: string, id: string): ArxivEntry | null {
  const meta = (name: string) => clean(html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1]);
  const title = meta("citation_title");
  const dates = clean(html.match(/<div class="dateline">([\s\S]*?)<\/div>/)?.[1].replace(/<[^>]+>/g, " "));
  const published = absDate(dates.match(/Submitted on (\d{1,2} \w{3} \d{4})/)?.[1]);
  if (!title || !published) return null;
  const revised = dates.match(/last revised (\d{1,2} \w{3} \d{4}) \(this version, (v\d+)\)/);
  const authors = html.match(/<div class="authors">([\s\S]*?)<\/div>/)?.[1] ?? "";
  const categories = Array.from((absCell(html, "subjects") ?? "").matchAll(/\(([a-zA-Z-]+(?:\.[a-zA-Z-]+)?)\)(?=\s*(?:;|$))/g), (m) => m[1]);
  return {
    id,
    version: revised?.[2] ?? "v1",
    title,
    abstract: meta("citation_abstract"),
    published,
    updated: absDate(revised?.[1]) ?? published,
    authors: tags(authors, "a").map((a) => clean(a.replace(/<[^>]+>/g, " "))).filter(Boolean),
    primaryCategory: categories[0] ?? "",
    categories,
    comment: absCell(html, "comments"),
    journalRef: absCell(html, "jref"),
    doi: meta("citation_doi") || null,
  };
}

async function loadAbsPage(id: string): Promise<ArxivEntry | null> {
  const res = await fetch(`https://arxiv.org/abs/${id}`, {
    headers: { ...HEADERS, Accept: "text/html" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    next: { revalidate: 3600 },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`HTTP ${res.status} from arxiv.org/abs/${id}`);
  const entry = parseAbsPage(await res.text(), id);
  if (!entry) throw new Error(`arxiv.org/abs/${id} could not be read`);
  return entry;
}

/** Whether this is written like an arXiv id; arXiv may still not have the paper */
export const isArxivId = (id: string) => ARXIV_ID.test(id);

/**
 * One paper by arXiv id; null if the id is malformed or arXiv doesn't have it.
 * Read from arXiv's own page when its API refuses. The page and its metadata
 * share one request.
 */
export const loadPaper = cache(async (id: string): Promise<PaperDetail | null> => {
  if (!isArxivId(id)) return null;
  let e: ArxivEntry | null | undefined;
  try {
    e = (await queryArxiv({ id_list: id, max_results: "1" }, 3600, 8000)).entries.find((x) => x.id === id);
  } catch (error) {
    console.error(`arXiv's API failed for ${id}; reading arxiv.org/abs instead`, error);
    e = await loadAbsPage(id);
  }
  if (!e) return null;
  return {
    id: e.id,
    version: e.version,
    title: e.title,
    authors: e.authors,
    abstract: e.abstract || null,
    publishedAt: new Date(e.published).toISOString(),
    updatedAt: e.updated && e.updated !== e.published ? new Date(e.updated).toISOString() : null,
    primaryCategory: e.primaryCategory,
    categories: e.categories,
    comment: e.comment,
    journalRef: e.journalRef,
    doi: e.doi,
    arxivUrl: `https://arxiv.org/abs/${e.id}`,
    pdfUrl: `https://arxiv.org/pdf/${e.id}`,
    htmlUrl: `https://arxiv.org/html/${e.id}`,
    topics: openValsTopics(e.title, e.abstract),
  };
});
