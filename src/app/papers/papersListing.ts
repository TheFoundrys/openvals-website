/**
 * Daily Papers lists: arXiv's own daily Computer Science listing, exactly as
 * arXiv announces it. arxiv.org/catchup/cs/<day> is the listing for one
 * announcement day: its "New submissions" and "Cross submissions" sections
 * (replacements are left out, as on arxiv.org/list/cs/new). Each entry has
 * id, title, authors, comments, subjects and abstract.
 *
 * Why not the arXiv API: it can only filter by submission time. Papers held
 * for moderation and older papers newly cross-listed to cs are announced days
 * after they were submitted, so a submission-time window misses about 1 in 7
 * of a day's papers. The catchup page is the listing itself.
 *
 * A listing never changes once announced, so each day is fetched once and
 * kept for a week. arXiv takes about 30 seconds to build a day's page, so only
 * the first visit to a day waits for it. Weeks and months are built from
 * their days; if a day can't be loaded, the others are still shown.
 * Filtering, search and paging run here, over the whole period, so counts and
 * "Showing 1–200 of N" are exact.
 */

import { unstable_cache } from "next/cache";
import { stepListingDay, keyStartDay, keyEndDay, isListingDay, type Period } from "./papersDates";
import { OPENVALS_TOPICS, openValsTopics, type OpenValsTopic } from "./papersTopics";
import type { ResearchPaper } from "./papersSource";

const CATCHUP_URL = "https://arxiv.org/catchup/cs";
const HEADERS = { Accept: "text/html", "User-Agent": "openvals-website (daily papers)" };
/** arXiv takes ~30 s to build a day's page with abstracts; allow for a slow day */
const FETCH_TIMEOUT_MS = 90000;
/** Abstracts on list cards are cut to this; the paper page has the full text */
const LIST_ABSTRACT_MAX = 400;
/** Papers per page */
export const LISTING_PAGE_SIZE = 200;
/** Days fetched at once when building a week or month */
const DAY_CONCURRENCY = 3;

export type ListingPaper = ResearchPaper & {
  /** Listed in cs as a cross-list (its primary subject is outside cs) */
  crossList: boolean;
  comment: string | null;
};

export type Subject = { code: string; name: string };

type Listing = { papers: ListingPaper[]; subjects: Subject[] };

/* ── Parsing arxiv.org/catchup/cs/<day>?abs=True ───────────────────────── */

const decode = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");

const text = (html: string | undefined) =>
  html ? decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim() : "";

const block = (html: string, cls: string) =>
  html.match(new RegExp(`<div class='${cls}[^']*'>([\\s\\S]*?)</div>`))?.[1];

/** "Machine Learning (cs.LG)" → { code: "cs.LG", name: "Machine Learning" } */
function parseSubject(s: string): Subject | null {
  const m = text(s).match(/^(.*)\(([a-zA-Z-]+(?:\.[a-zA-Z-]+)?)\)$/);
  return m ? { code: m[2], name: m[1].trim() } : null;
}

function cutAbstract(s: string): string {
  if (s.length <= LIST_ABSTRACT_MAX) return s;
  const cut = s.slice(0, LIST_ABSTRACT_MAX);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

/**
 * One catchup page in the compact form that is cached (a 2,000-entry page as
 * full objects comes close to the 2 MB cache limit):
 * [id, title, authors, abstract (cut), subject codes, OpenVals topic indexes,
 *  cross-list 0/1, comment]
 */
type Row = [string, string, string[], string, string[], number[], 0 | 1, string];
type CatchupPage = { rows: Row[]; subjects: [string, string][]; done: boolean };

function parseCatchupPage(html: string): CatchupPage {
  const end = html.search(/<h3>\s*Replacement submissions/);
  const crossStart = html.search(/<h3>\s*Cross submissions/);
  const body = end > 0 ? html.slice(0, end) : html;
  const subjects = new Map<string, string>();
  const rows: Row[] = [];

  const entryRx = /<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g;
  for (const m of body.matchAll(entryRx)) {
    const id = m[1].match(/id="(\d{4}\.\d{4,5})"/)?.[1];
    if (!id) continue;
    const dd = m[2];
    const title = text(block(dd, "list-title")).replace(/^Title:\s*/, "");
    if (!title) continue;
    const authors = Array.from(block(dd, "list-authors")?.matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g) ?? [], (a) => text(a[1]));
    const comment = text(block(dd, "list-comments")).replace(/^Comments:\s*/, "");
    const subjectHtml = block(dd, "list-subjects") ?? "";
    const primary = parseSubject(subjectHtml.match(/<span class="primary-subject">([\s\S]*?)<\/span>/)?.[1] ?? "");
    const rest = text(subjectHtml.replace(/<span class="primary-subject">[\s\S]*?<\/span>/, ""))
      .replace(/^Subjects:\s*/, "")
      .split(";")
      .map(parseSubject)
      .filter((s): s is Subject => Boolean(s));
    const all = [primary, ...rest].filter((s): s is Subject => Boolean(s));
    for (const s of all) subjects.set(s.code, s.name);
    const abstract = text(dd.match(/<p class='mathjax'>([\s\S]*?)<\/p>/)?.[1]);
    // Topics come from the full abstract, before it is cut
    const topics = openValsTopics(title, abstract).map((t) => OPENVALS_TOPICS.findIndex((x) => x.label === t));
    const cross = crossStart >= 0 && (m.index ?? 0) > crossStart ? 1 : 0;
    rows.push([id, title, authors, cutAbstract(abstract), all.map((s) => s.code), topics, cross, comment]);
  }
  return { rows, subjects: Array.from(subjects), done: end >= 0 };
}

function expand(row: Row, day: string): ListingPaper {
  const [id, title, authors, abstract, tags, topics, cross, comment] = row;
  return {
    id,
    title,
    url: `https://arxiv.org/abs/${id}`,
    pdfUrl: `https://arxiv.org/pdf/${id}`,
    publishedAt: `${day}T00:00:00.000Z`,
    day,
    authors,
    abstract: abstract || null,
    thumbnail: null,
    tags,
    topics: topics.map((i) => OPENVALS_TOPICS[i].label as OpenValsTopic),
    source: tags[0] ?? "arXiv",
    upvotes: null,
    crossList: cross === 1,
    comment: comment || null,
  };
}

/** A whole catchup page as papers (used by tests) */
export function parseCatchup(html: string, day: string): Listing {
  const page = parseCatchupPage(html);
  return { papers: page.rows.map((r) => expand(r, day)), subjects: page.subjects.map(([code, name]) => ({ code, name })) };
}

async function fetchCatchupPage(day: string, page: number): Promise<CatchupPage> {
  const url = `${CATCHUP_URL}/${day}?abs=True&page=${page}`;
  // A page is up to ~6 MB, over the fetch cache's limit: the parsed page is cached instead
  const get = () => fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), cache: "no-store" });
  let res: Response;
  try {
    res = await get();
    if (res.status >= 500) throw new Error(`HTTP ${res.status}`);
  } catch {
    // One retry for a timeout or a server error
    res = await get();
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} from arxiv.org/catchup/cs/${day}?page=${page}`);
  const parsed = parseCatchupPage(await res.text());
  // An empty first page means the day isn't announced yet: throw so it isn't cached
  if (page === 1 && parsed.rows.length === 0) throw new Error(`arxiv.org/catchup/cs/${day} has no entries yet`);
  return parsed;
}

/** arXiv shows 2,000 entries a page; big days continue on page 2, 3, … */
const MAX_PAGES = 5;

async function loadListing(day: string): Promise<Listing> {
  const rows: Row[] = [];
  const subjects = new Map<string, string>();
  for (let page = 1; page <= MAX_PAGES; page++) {
    const part = await unstable_cache(
      () => fetchCatchupPage(day, page),
      // A listing never changes once announced; an unannounced day throws and isn't cached
      ["arxiv-catchup-cs", day, String(page)],
      { revalidate: 7 * 86400 },
    )();
    rows.push(...part.rows);
    for (const [code, name] of part.subjects) subjects.set(code, name);
    if (part.done || part.rows.length === 0) break;
  }
  return { papers: rows.map((r) => expand(r, day)), subjects: Array.from(subjects, ([code, name]) => ({ code, name })) };
}

/** Listing days in a day, week or month, newest first, up to `latest` */
function listingDays(key: string, period: Period, latest: string): string[] {
  if (period === "day") return isListingDay(key) && key <= latest ? [key] : [];
  const start = keyStartDay(key, period);
  const endKey = keyEndDay(key, period);
  let d = endKey < latest ? endKey : latest;
  if (!isListingDay(d)) d = stepListingDay(d, -1);
  const days: string[] = [];
  while (d >= start) {
    days.push(d);
    d = stepListingDay(d, -1);
  }
  return days;
}

/** Each day's listing, or null for a day arXiv couldn't send */
async function loadDays(days: string[]): Promise<(Listing | null)[]> {
  const out: (Listing | null)[] = new Array(days.length).fill(null);
  for (let i = 0; i < days.length; i += DAY_CONCURRENCY) {
    const batch = days.slice(i, i + DAY_CONCURRENCY);
    const loaded = await Promise.allSettled(batch.map((d) => loadListing(d)));
    loaded.forEach((r, j) => {
      if (r.status === "fulfilled") out[i + j] = r.value;
      else console.error(`Failed to load arXiv's listing for ${batch[j]}`, r.reason);
    });
  }
  return out;
}

/* ── Filtering, search and paging ──────────────────────────────────────── */

export type ListingFilters = {
  /** arXiv subject class, e.g. "cs.CR" (primary or cross-listed) */
  subject: string | null;
  topic: OpenValsTopic | null;
  /** Words to find in title, authors, abstract or subjects */
  q: string;
};

export type ListingResult = {
  status: "ok" | "error";
  /** This page of papers, after filters */
  papers: ListingPaper[];
  /** Papers matching the filters */
  total: number;
  /** Every paper in the period's listings */
  listed: number;
  /** cs subject classes in the period, largest first, counted within the topic and search */
  subjects: (Subject & { count: number })[];
  /** OpenVals topics, counted within the subject and search */
  topics: { label: OpenValsTopic; count: number }[];
  /** Days in the period arXiv couldn't send (the rest are shown) */
  missingDays: string[];
};

const EMPTY: Omit<ListingResult, "status"> = { papers: [], total: 0, listed: 0, subjects: [], topics: [], missingDays: [] };

function matchesQuery(p: ListingPaper, words: string[]): boolean {
  if (words.length === 0) return true;
  const hay = [p.title, p.authors.join(" "), p.abstract ?? "", p.tags.join(" "), p.id].join(" ").toLowerCase();
  return words.every((w) => hay.includes(w));
}

export async function loadListingPeriod(
  period: Period,
  key: string,
  latest: string,
  filters: ListingFilters,
  page = 1,
): Promise<ListingResult> {
  const days = listingDays(key, period, latest);
  if (days.length === 0) return { status: "ok", ...EMPTY };

  const loaded = await loadDays(days);
  const listings = loaded.filter((l): l is Listing => l !== null);
  const missingDays = days.filter((_, i) => loaded[i] === null);
  if (listings.length === 0) return { status: "error", ...EMPTY, missingDays };

  const all = listings.flatMap((l) => l.papers);
  const names = new Map(listings.flatMap((l) => l.subjects.map((s) => [s.code, s.name] as const)));
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const searched = all.filter((p) => matchesQuery(p, words));
  const inSubject = (p: ListingPaper) => !filters.subject || p.tags.includes(filters.subject);
  const inTopic = (p: ListingPaper) => !filters.topic || p.topics.includes(filters.topic);

  const subjectCount = new Map<string, number>();
  for (const p of searched) {
    if (!inTopic(p)) continue;
    for (const t of p.tags) if (t.startsWith("cs.")) subjectCount.set(t, (subjectCount.get(t) ?? 0) + 1);
  }
  const subjects = Array.from(subjectCount, ([code, count]) => ({ code, name: names.get(code) ?? code, count })).sort(
    (a, b) => b.count - a.count || a.code.localeCompare(b.code),
  );
  const topics = OPENVALS_TOPICS.map((t) => ({
    label: t.label as OpenValsTopic,
    count: searched.filter((p) => inSubject(p) && p.topics.includes(t.label)).length,
  })).filter((t) => t.count > 0);

  const matching = searched.filter((p) => inSubject(p) && inTopic(p));
  const start = (Math.max(1, page) - 1) * LISTING_PAGE_SIZE;
  return {
    status: "ok",
    papers: matching.slice(start, start + LISTING_PAGE_SIZE),
    total: matching.length,
    listed: all.length,
    subjects,
    topics,
    missingDays,
  };
}
