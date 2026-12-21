/**
 * Daily Papers lists: every arXiv paper in every field, under the day it was
 * submitted (UTC, the date arXiv prints on the paper), read from arXiv's API.
 * Weekends are days like any other. arXiv releases a submission a day or more
 * later, so the newest day is latestPapersDay(), not today.
 *
 * Why not arXiv's own daily listing pages: they go by announcement. About 1 in
 * 8 papers there was submitted weeks or months earlier and held for
 * moderation, so a July paper would show as today's. They also only go back 90
 * days. The listing pages (arxiv.org/catchup/<archive>/<day>) are the fallback
 * when the API can't be reached for a single day; they carry no submission
 * dates, so the page says so and the cards show none.
 *
 * Days are cached for a week, the newest ones for less (see cacheSeconds).
 * Weeks and months are built from their days; if a day can't be loaded, the
 * others are still shown. Filtering, search and paging run here, over the
 * whole period, so counts and "Showing 1–200 of N" are exact.
 */

import { unstable_cache } from "next/cache";
import { addDaysToDay, keyStartDay, keyEndDay, listingDayOf, type Period } from "./papersDates";
import { OPENVALS_TOPICS, openValsTopics, type OpenValsTopic } from "./papersTopics";
import { ARXIV_ARCHIVES, ARXIV_FIELDS, fieldOfSubject, type FieldCode } from "./papersFields";
import { loadSubmittedDay, WINDOW_PAGE_SIZE, type ResearchPaper } from "./papersSource";

const CATCHUP_URL = "https://arxiv.org/catchup";
/** Computer Science, the biggest archive: an empty listing there means the day isn't announced yet */
const SENTINEL_ARCHIVE = "cs";
const HEADERS = { Accept: "text/html", "User-Agent": "openvals-website (daily papers)" };
/** arXiv takes ~30 s to build a day's page with abstracts; allow for a slow day */
const FETCH_TIMEOUT_MS = 90000;
/** Abstracts on list cards are cut to this; the paper page has the full text */
const LIST_ABSTRACT_MAX = 400;
/** Papers per page; fills both the 2- and 3-column grid */
export const LISTING_PAGE_SIZE = 48;
/** Days fetched at once when building a week or month */
const DAY_CONCURRENCY = 2;
/** Archive listings fetched at once for one day (so at most 2 × 4 requests to arXiv at a time) */
const ARCHIVE_CONCURRENCY = 4;

export type ListingPaper = ResearchPaper & {
  /** Only a cross-list in the listings it appeared in (e.g. an older paper newly cross-listed) */
  crossList: boolean;
  comment: string | null;
};

export type Subject = { code: string; name: string };

type Listing = { papers: ListingPaper[]; subjects: Subject[] };

/* ── Parsing arxiv.org/catchup/<archive>/<day>?abs=True─────────────────────── */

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
    // The listing page doesn't say when it was submitted; so the card shows no date
    publishedAt: null,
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

async function fetchCatchupPage(archive: string, day: string, page: number): Promise<CatchupPage> {
  const url = `${CATCHUP_URL}/${archive}/${day}?abs=True&page=${page}`;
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
  if (!res.ok) throw new Error(`HTTP ${res.status} from arxiv.org/catchup/${archive}/${day}?page=${page}`);
  const parsed = parseCatchupPage(await res.text());
  // An empty first cs page means the day isn't announced yet: throw so it isn't
  // cached. Small archives (nucl-ex, hep-lat) can have an empty day.
  if (archive === SENTINEL_ARCHIVE && page === 1 && parsed.rows.length === 0) {
    throw new Error(`arxiv.org/catchup/${archive}/${day} has no entries yet`);
  }
  return parsed;
}

/** arXiv shows 2,000 entries a page; big days continue on page 2, 3, … */
const MAX_PAGES = 5;

/**
 * Seconds a day is cached. arXiv fills the newest days over several hours and
 * still adds papers it held to the last week, so those are refreshed; older
 * days hardly change.
 */
function cacheSeconds(day: string): number {
  const today = new Date().toISOString().slice(0, 10);
  if (day >= addDaysToDay(today, -4)) return 1800;
  return day >= addDaysToDay(today, -7) ? 6 * 3600 : 7 * 86400;
}

/** One archive's listing for a day, every page */
async function loadArchiveDay(archive: string, day: string): Promise<CatchupPage> {
  const rows: Row[] = [];
  const subjects: [string, string][] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const part = await unstable_cache(
      () => fetchCatchupPage(archive, day, page),
      // An unannounced day throws and isn't cached
      ["arxiv-announced", archive, day, String(page)],
      { revalidate: cacheSeconds(day) },
    )();
    rows.push(...part.rows);
    subjects.push(...part.subjects);
    if (part.done || part.rows.length === 0) break;
  }
  return { rows, subjects, done: true };
}

/**
 * Every archive's listing for a day, merged. Computer Science is loaded first:
 * if arXiv hasn't announced the day, that throws and nothing else is fetched.
 * Another archive that fails is left out this time (and tried again next
 * visit, since failures aren't cached).
 */
async function loadAnnounced(submittedDay: string): Promise<Listing> {
  // The announcement that released most of that day's submissions
  const day = listingDayOf(`${submittedDay}T12:00:00Z`);
  const parts: CatchupPage[] = [await loadArchiveDay(SENTINEL_ARCHIVE, day)];
  const rest = ARXIV_ARCHIVES.filter((a) => a !== SENTINEL_ARCHIVE);
  for (let i = 0; i < rest.length; i += ARCHIVE_CONCURRENCY) {
    const batch = rest.slice(i, i + ARCHIVE_CONCURRENCY);
    const loaded = await Promise.allSettled(batch.map((a) => loadArchiveDay(a, day)));
    loaded.forEach((r, j) => {
      if (r.status === "fulfilled") parts.push(r.value);
      else console.error(`Failed to load arXiv's ${batch[j]} listing for ${day}`, r.reason);
    });
  }

  // A cross-listed paper appears in several archives: keep it once, preferring
  // the listing where it is a new submission
  const byId = new Map<string, Row>();
  const subjects = new Map<string, string>();
  for (const part of parts) {
    for (const row of part.rows) {
      const seen = byId.get(row[0]);
      if (!seen || (seen[6] === 1 && row[6] === 0)) byId.set(row[0], row);
    }
    for (const [code, name] of part.subjects) subjects.set(code, name);
  }
  return {
    papers: Array.from(byId.values(), (r) => expand(r, submittedDay)),
    subjects: Array.from(subjects, ([code, name]) => ({ code, name })),
  };
}

type WindowRow = [...Row, string];

/** Everything submitted on a day, newest first */
async function loadSubmitted(day: string): Promise<Listing> {
  const papers: ListingPaper[] = [];
  for (let page = 1; ; page++) {
    const part = await unstable_cache(
      async () => {
        const { total, papers: found } = await loadSubmittedDay(day, page);
        // arXiv's API sometimes sends an empty page: throw so it isn't cached
        if (found.length === 0) throw new Error(`arXiv's API sent no papers for ${day}, page ${page}`);
        const rows = found.map((p): WindowRow => [
          p.id,
          p.title,
          p.authors,
          cutAbstract(p.abstract ?? ""),
          p.tags,
          p.topics.map((t) => OPENVALS_TOPICS.findIndex((x) => x.label === t)),
          0,
          "",
          p.publishedAt ?? "",
        ]);
        return { total, rows };
      },
      ["arxiv-submitted-day", day, String(page)],
      { revalidate: cacheSeconds(day) },
    )();
    for (const row of part.rows) {
      const [id, title, authors, abstract, tags, topics, cross, comment, submitted] = row;
      papers.push({
        ...expand([id, title, authors, abstract, tags, topics, cross, comment], day),
        publishedAt: submitted || null,
      });
    }
    if (page * WINDOW_PAGE_SIZE >= part.total) break;
  }
  return { papers, subjects: [] };
}

/** Days in a day, week or month, newest first, up to `latest` */
function periodDays(key: string, period: Period, latest: string): string[] {
  if (period === "day") return key <= latest ? [key] : [];
  const start = keyStartDay(key, period);
  const endKey = keyEndDay(key, period);
  let d = endKey < latest ? endKey : latest;
  const days: string[] = [];
  while (d >= start) {
    days.push(d);
    d = addDaysToDay(d, -1);
  }
  return days;
}

/** Each day's listing, or null for a day arXiv couldn't send */
async function loadDays(days: string[]): Promise<(Listing | null)[]> {
  const out: (Listing | null)[] = new Array(days.length).fill(null);
  for (let i = 0; i < days.length; i += DAY_CONCURRENCY) {
    const batch = days.slice(i, i + DAY_CONCURRENCY);
    const loaded = await Promise.allSettled(batch.map((d) => loadSubmitted(d)));
    loaded.forEach((r, j) => {
      if (r.status === "fulfilled") out[i + j] = r.value;
      else console.error(`Failed to load arXiv's papers for ${batch[j]}`, r.reason);
    });
  }
  return out;
}

/**
 * Saves days before anyone opens them, newest first, until `deadline` (ms). A
 * day already saved takes no time, so each run carries on where the last one
 * stopped. Returns the days that are ready.
 */
export async function prepareDays(latest: string, count: number, deadline: number): Promise<string[]> {
  const ready: string[] = [];
  for (let i = 0; i < count && Date.now() < deadline; i++) {
    const day = addDaysToDay(latest, -i);
    try {
      await loadSubmitted(day);
      ready.push(day);
    } catch (error) {
      // arXiv is refusing: asking for more days now would only make it worse
      console.error(`Failed to prepare arXiv's papers for ${day}`, error);
      break;
    }
  }
  return ready;
}

/** Days searched for an author when arXiv's API refuses */
const RECENT_DAYS = 14;

/**
 * An author's papers from the last days we already have, newest first. For when
 * loadAuthorPapers() failed: arXiv isn't asked, so days that aren't saved are skipped.
 */
export async function recentPapersBy(name: string, latest: string): Promise<ListingPaper[]> {
  const same = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const wanted = same(name);
  const days = Array.from({ length: RECENT_DAYS }, (_, i) => addDaysToDay(latest, -i));
  const loaded = await loadDays(days);
  return loaded.flatMap((l) => l?.papers.filter((p) => p.authors.some((a) => same(a) === wanted)) ?? []);
}

/* ── Filtering, search and paging ──────────────────────────────────────── */

export type ListingFilters = {
  /** arXiv field, e.g. "physics" (primary or cross-listed) */
  field: FieldCode | null;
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
  /** Every paper in the period */
  listed: number;
  /** arXiv fields, counted within the topic and search (a cross-listed paper counts in each of its fields) */
  fields: { code: FieldCode; name: string; count: number }[];
  /** Subject classes in the period (within the field), largest first, counted within the topic and search */
  subjects: (Subject & { count: number })[];
  /** OpenVals topics, counted within the subject and search */
  topics: { label: OpenValsTopic; count: number }[];
  /** arXiv's API failed: this is its announcement listing, without submission dates */
  undated: boolean;
  /** Days in the period arXiv couldn't send (the rest are shown) */
  missingDays: string[];
};

const EMPTY: Omit<ListingResult, "status"> = {
  papers: [],
  total: 0,
  listed: 0,
  fields: [],
  subjects: [],
  topics: [],
  undated: false,
  missingDays: [],
};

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
  const days = periodDays(key, period, latest);
  if (days.length === 0) return { status: "ok", ...EMPTY };

  const loaded = await loadDays(days);
  let undated = false;
  if (period === "day" && loaded[0] === null) {
    loaded[0] = await loadAnnounced(days[0]).catch(() => null);
    undated = loaded[0] !== null;
  }
  const listings = loaded.filter((l): l is Listing => l !== null);
  const missingDays = days.filter((_, i) => loaded[i] === null);
  if (listings.length === 0) return { status: "error", ...EMPTY, missingDays };

  const all = listings.flatMap((l) => l.papers);
  const names = new Map(listings.flatMap((l) => l.subjects.map((s) => [s.code, s.name] as const)));
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const searched = all.filter((p) => matchesQuery(p, words));
  const inField = (p: ListingPaper) => !filters.field || p.tags.some((t) => fieldOfSubject(t) === filters.field);
  const inSubject = (p: ListingPaper) => !filters.subject || p.tags.includes(filters.subject);
  const inTopic = (p: ListingPaper) => !filters.topic || p.topics.includes(filters.topic);

  const fieldCount = new Map<FieldCode, number>();
  const subjectCount = new Map<string, number>();
  for (const p of searched) {
    if (!inTopic(p)) continue;
    const fieldsOfPaper = new Set(p.tags.map(fieldOfSubject).filter((f): f is FieldCode => f !== null));
    for (const f of fieldsOfPaper) fieldCount.set(f, (fieldCount.get(f) ?? 0) + 1);
    if (!inField(p)) continue;
    for (const t of p.tags) {
      if (filters.field && fieldOfSubject(t) !== filters.field) continue;
      subjectCount.set(t, (subjectCount.get(t) ?? 0) + 1);
    }
  }
  const fields = ARXIV_FIELDS.map((f) => ({ code: f.code, name: f.name, count: fieldCount.get(f.code) ?? 0 })).filter(
    (f) => f.count > 0,
  );
  const subjects = Array.from(subjectCount, ([code, count]) => ({ code, name: names.get(code) ?? code, count })).sort(
    (a, b) => b.count - a.count || a.code.localeCompare(b.code),
  );
  const topics = OPENVALS_TOPICS.map((t) => ({
    label: t.label as OpenValsTopic,
    count: searched.filter((p) => inField(p) && inSubject(p) && p.topics.includes(t.label)).length,
  })).filter((t) => t.count > 0);

  const matching = searched.filter((p) => inField(p) && inSubject(p) && inTopic(p));
  const start = (Math.max(1, page) - 1) * LISTING_PAGE_SIZE;
  return {
    status: "ok",
    papers: matching.slice(start, start + LISTING_PAGE_SIZE),
    total: matching.length,
    listed: all.length,
    fields,
    subjects,
    topics,
    undated,
    missingDays,
  };
}
