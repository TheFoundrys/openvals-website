/**
 * Daily Papers data, straight from arXiv's API (export.arxiv.org/api/query),
 * fetched live and cached briefly. Nothing comes from any other site.
 *
 * A list page asks arXiv for papers that are
 *   - in an AI category (ARXIV_CATEGORIES), and
 *   - have an OpenVals topic word in the title (papersTopics.ts), and
 *   - were submitted in the period (submittedDate, UTC),
 * newest first, PAGE_SIZE at a time. A paper page asks for one id.
 *
 * arXiv provides title, authors, abstract, dates, categories, comments,
 * journal reference, DOI and links. It has no upvotes or thumbnails, so the
 * cards show the submission date and draw the title instead of an image.
 *
 * arXiv asks API users to stay under one request every 3 seconds; the cache
 * (REVALIDATE_SECONDS) keeps traffic to a few requests per page per 5 minutes.
 */

import { addDaysToDay, keyStartDay, keyEndDay, type Period } from "./papersDates";
import { ARXIV_CATEGORIES, arxivTitleQuery, openValsTopics, type OpenValsTopic } from "./papersTopics";

export type ResearchPaper = {
  /** arXiv id without version, e.g. "2612.02900" */
  id: string;
  title: string;
  /** arxiv.org/abs/<id> */
  url: string;
  pdfUrl: string;
  /** First-version submission time (ISO) */
  publishedAt: string;
  /** YYYY-MM-DD (UTC) of publishedAt; drives the date navigator */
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

export type PapersResult =
  | { status: "error"; papers: []; total: 0 }
  | { status: "ok"; papers: ResearchPaper[]; total: number };

const API_URL = "https://export.arxiv.org/api/query";
const REVALIDATE_SECONDS = 300;
const FETCH_TIMEOUT_MS = 15000;
/** Papers per list page ("Load more" fetches the next page) */
export const PAGE_SIZE = 200;
/** The newest-papers page looks back this many days for the latest day with papers */
const LATEST_LOOKBACK_DAYS = 7;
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

async function queryArxiv(params: Record<string, string>, revalidate = REVALIDATE_SECONDS) {
  const url = `${API_URL}?${new URLSearchParams(params).toString()}`;
  const res = await fetch(url, {
    headers: HEADERS,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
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
    topics: openValsTopics(e.title),
    source: e.primaryCategory || "arXiv",
    upvotes: null,
  };
}

/* ── List pages ────────────────────────────────────────────────────────── */

/** YYYY-MM-DD → arXiv's YYYYMMDDHHMM */
const stamp = (day: string, time: "0000" | "2359") => `${day.replace(/-/g, "")}${time}`;

function searchQuery(fromDay: string, toDay: string): string {
  const cats = ARXIV_CATEGORIES.map((c) => `cat:${c}`).join(" OR ");
  return `(${cats}) AND (${arxivTitleQuery()}) AND submittedDate:[${stamp(fromDay, "0000")} TO ${stamp(toDay, "2359")}]`;
}

/**
 * OpenVals-related arXiv papers submitted in one day, ISO week or month,
 * newest first, page `page` (1-based) of PAGE_SIZE. With no key: the most
 * recent day in the last LATEST_LOOKBACK_DAYS that has any (today's
 * submissions only appear once arXiv announces them).
 */
export async function loadDailyPapers(period: Period, key: string | null, page = 1): Promise<PapersResult> {
  try {
    if (!key) {
      const today = new Date().toISOString().slice(0, 10);
      const { entries } = await queryArxiv({
        search_query: searchQuery(addDaysToDay(today, -LATEST_LOOKBACK_DAYS), today),
        start: "0",
        max_results: String(PAGE_SIZE),
        sortBy: "submittedDate",
        sortOrder: "descending",
      });
      const papers = entries.map(toPaper);
      const newest = papers[0]?.day;
      const latest = newest ? papers.filter((p) => p.day === newest) : [];
      return { status: "ok", papers: latest, total: latest.length };
    }

    const { total, entries } = await queryArxiv({
      search_query: searchQuery(keyStartDay(key, period), keyEndDay(key, period)),
      start: String((Math.max(1, page) - 1) * PAGE_SIZE),
      max_results: String(PAGE_SIZE),
      sortBy: "submittedDate",
      sortOrder: "descending",
    });
    return { status: "ok", papers: entries.map(toPaper), total };
  } catch (error) {
    console.error("Failed to load daily papers from arXiv", error);
    return { status: "error", papers: [], total: 0 };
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

/** One paper by arXiv id; null if the id is malformed or arXiv doesn't have it */
export async function loadPaper(id: string): Promise<PaperDetail | null> {
  if (!ARXIV_ID.test(id)) return null;
  const { entries } = await queryArxiv({ id_list: id, max_results: "1" }, 3600);
  const e = entries.find((x) => x.id === id);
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
    topics: openValsTopics(e.title),
  };
}
