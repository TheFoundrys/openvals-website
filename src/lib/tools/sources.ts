import type { CategoryId } from "./catalog";
import { searchCheatSheets, SHEETS_PATH } from "./cheatSheets";
import { searchTopics, TOPICS_PATH } from "./learnTopics";
import { searchMedicalImages } from "./medicalImages";
import { readQuery, type QueryKind } from "./query";

/* Live results from the tools that offer an official API that works without a paid account */

export type LiveResult = {
  title: string;
  url: string;
  /** Authors, year or similar, in one line */
  detail?: string;
};

type Source = {
  /** The tool's id in the catalog */
  id: string;
  name: string;
  category: CategoryId;
  /**
   * May its results be sold through the paid API? Open Library asks not to be
   * the backend of busy commercial services and the Internet Archive offers
   * access for research, so both stay on the free page.
   */
  paid: boolean;
  /** What it can look up */
  kinds: QueryKind[];
  search: (query: string, limit: number) => Promise<LiveResult[]>;
};

export type SourceResults = { id: string; name: string; ok: boolean; results: LiveResult[] };

const TIMEOUT_MS = 6000;
const HOUR = 3600;

/** The company's address, for the sources that ask who runs the app. Never a visitor's. */
const contactEmail = () => process.env.TOOLS_CONTACT_EMAIL?.trim();

class HttpError extends Error {
  constructor(
    readonly status: number,
    url: string,
  ) {
    super(`HTTP ${status} from ${new URL(url).hostname}`);
  }
}

async function getJson<T>(url: string, { revalidate = HOUR, headers = {} }: { revalidate?: number; headers?: HeadersInit } = {}): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "tools-search/1.0", ...headers },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate },
  });
  if (!response.ok) throw new HttpError(response.status, url);
  return response.json() as Promise<T>;
}

/** Only lowercase letters and numbers, so a search can't contain query operators */
const plain = (query: string) => (query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(" ");

/** Some paper titles contain tags such as <i> */
const withoutTags = (text: string) => text.replace(/<\/?[a-z][^>]*>/gi, "").trim();

const detail = (...parts: Array<string | number | undefined>) => parts.filter(Boolean).join(" · ") || undefined;

const people = (names: string[] = []) => (names.length > 2 ? `${names[0]} and others` : names.join(" and "));

const isWebUrl = (url: string | undefined): url is string => /^https?:\/\//i.test(url ?? "");

export const SOURCES: Source[] = [
  {
    // Unpaywall closed its keyword search in September 2026 and points to
    // OpenAlex, from the same team and with the same data (CC0).
    id: "openalex",
    name: "OpenAlex",
    category: "research",
    paid: true,
    kinds: ["words"],
    async search(query, limit) {
      type Place = { landing_page_url?: string; source?: { display_name?: string } } | null;
      type Work = {
        id: string;
        display_name?: string;
        publication_year?: number;
        authorships?: Array<{ author: { display_name: string } }>;
        best_oa_location?: Place;
        primary_location?: Place;
      };
      const params = new URLSearchParams({
        search: query,
        filter: "is_oa:true",
        "per-page": String(limit),
        select: "id,display_name,publication_year,authorships,best_oa_location,primary_location",
      });
      // Without a key: about 100 searches a day. With a free one: about 1,000.
      const key = process.env.OPENALEX_API_KEY;
      const data = await getJson<{ results?: Work[] }>(`https://api.openalex.org/works?${params}`, {
        headers: key ? { Authorization: `Bearer ${key}` } : {},
      });
      return (data.results ?? []).flatMap((work) => {
        if (!work.display_name) return [];
        const free = work.best_oa_location?.landing_page_url;
        return {
          title: withoutTags(work.display_name),
          url: isWebUrl(free) ? free : work.id,
          detail: detail(
            people(work.authorships?.map(({ author }) => author.display_name)),
            work.publication_year,
            work.primary_location?.source?.display_name,
          ),
        };
      });
    },
  },
  {
    id: "unpaywall",
    name: "Unpaywall",
    category: "research",
    paid: true,
    kinds: ["doi"],
    async search(doi) {
      type Paper = {
        title?: string;
        year?: number;
        journal_name?: string;
        z_authors?: Array<{ raw_author_name?: string }>;
        best_oa_location?: { url?: string } | null;
      };
      const email = contactEmail();
      if (!email) throw new Error("TOOLS_CONTACT_EMAIL is not set");
      try {
        const paper = await getJson<Paper>(
          `https://api.unpaywall.org/v2/${doi.split("/").map(encodeURIComponent).join("/")}?email=${encodeURIComponent(email)}`,
        );
        const free = paper.best_oa_location?.url;
        return [
          {
            title: withoutTags(paper.title ?? doi),
            url: isWebUrl(free) ? free : `https://doi.org/${doi}`,
            detail: detail(
              isWebUrl(free) ? "Free to read" : "No free copy found",
              people(paper.z_authors?.flatMap((author) => author.raw_author_name ?? [])),
              paper.year,
              paper.journal_name,
            ),
          },
        ];
      } catch (error) {
        if (error instanceof HttpError && error.status === 404) return [];
        throw error;
      }
    },
  },
  {
    id: "doaj",
    name: "DOAJ",
    category: "research",
    paid: true,
    kinds: ["words"],
    async search(query, limit) {
      type Article = {
        id: string;
        bibjson: {
          title?: string;
          year?: string;
          author?: Array<{ name?: string }>;
          journal?: { title?: string };
          link?: Array<{ type?: string; url?: string }>;
        };
      };
      const data = await getJson<{ results?: Article[] }>(
        `https://doaj.org/api/search/articles/${encodeURIComponent(query)}?pageSize=${limit}`,
      );
      return (data.results ?? []).flatMap(({ id, bibjson }) => {
        if (!bibjson.title) return [];
        const full = bibjson.link?.find((link) => link.type === "fulltext")?.url;
        return {
          title: withoutTags(bibjson.title),
          url: isWebUrl(full) ? full : `https://doaj.org/article/${id}`,
          detail: detail(people(bibjson.author?.flatMap((author) => author.name ?? [])), bibjson.year, bibjson.journal?.title),
        };
      });
    },
  },
  {
    id: "open-library",
    name: "Open Library",
    category: "learning",
    paid: false,
    kinds: ["words"],
    async search(query, limit) {
      type Book = { key: string; title: string; author_name?: string[]; first_publish_year?: number };
      const data = await getJson<{ docs?: Book[] }>(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit}&fields=key,title,author_name,first_publish_year`,
        // Open Library asks regular users for an app name and a contact address
        { headers: contactEmail() ? { "User-Agent": `OpenVals (${contactEmail()})` } : {} },
      );
      return (data.docs ?? []).map((book) => ({
        title: book.title,
        url: `https://openlibrary.org${book.key}`,
        detail: detail(people(book.author_name), book.first_publish_year),
      }));
    },
  },
  {
    id: "openstax",
    name: "OpenStax",
    category: "learning",
    paid: true,
    kinds: ["words"],
    async search(query, limit) {
      type Book = { title: string; meta: { html_url: string } };
      const data = await getJson<{ items?: Book[] }>(
        `https://openstax.org/apps/cms/api/v2/pages/?type=books.Book&fields=title&locale=en&limit=${limit}&search=${encodeURIComponent(query)}`,
      );
      return (data.items ?? []).map((book) => ({ title: book.title, url: book.meta.html_url, detail: "Free textbook" }));
    },
  },
  {
    id: "quickref",
    name: "Cheat sheets",
    category: "learning",
    paid: false,
    kinds: ["words"],
    async search(query, limit) {
      return searchCheatSheets(query)
        .slice(0, limit)
        .map(({ id, title, category }) => ({ title: `${title} cheat sheet`, url: `${SHEETS_PATH}/${id}`, detail: category }));
    },
  },
  {
    id: "learn-anything",
    name: "Learn Anything",
    category: "learning",
    paid: false,
    kinds: ["words"],
    async search(query, limit) {
      return searchTopics(query)
        .slice(0, limit)
        .map(({ id, name, links }) => ({ title: `Learn ${name}`, url: `${TOPICS_PATH}/${id}`, detail: `${links.toLocaleString("en")} links` }));
    },
  },
  {
    // Our own list of the images, so nothing is requested from another site
    id: "servier-medical-art",
    name: "Medical images",
    category: "learning",
    paid: false,
    kinds: ["words"],
    async search(query) {
      const count = searchMedicalImages(query).length;
      if (count === 0) return [];
      return [
        {
          title: `Drawings of “${query}”`,
          url: `/tools/medical-images?q=${encodeURIComponent(query)}`,
          detail: `${count.toLocaleString("en")} ${count === 1 ? "image" : "images"}, free with credit`,
        },
      ];
    },
  },
  {
    id: "internet-archive",
    name: "Internet Archive",
    category: "web",
    paid: false,
    kinds: ["words"],
    async search(query, limit) {
      type Item = { identifier: string; title?: string | string[]; mediatype?: string; year?: string };
      const params = new URLSearchParams({
        q: `title:(${query.split(" ").join(" AND ")}) AND mediatype:(texts OR movies OR audio OR software)`,
        rows: String(limit),
        output: "json",
      });
      for (const field of ["identifier", "title", "mediatype", "year"]) params.append("fl[]", field);
      params.append("sort[]", "downloads desc");
      const data = await getJson<{ response?: { docs?: Item[] } }>(`https://archive.org/advancedsearch.php?${params}`);
      const kinds: Record<string, string> = { texts: "Text", movies: "Video", audio: "Audio", software: "Software" };
      return (data.response?.docs ?? []).map((item) => ({
        title: [item.title ?? item.identifier].flat()[0],
        url: `https://archive.org/details/${encodeURIComponent(item.identifier)}`,
        detail: detail(kinds[item.mediatype ?? ""], item.year),
      }));
    },
  },
  {
    id: "wayback-machine",
    name: "Internet Archive: saved copies",
    category: "web",
    paid: false,
    kinds: ["site"],
    async search(site) {
      type Saved = { archived_snapshots?: { closest?: { available?: boolean; timestamp: string; url: string } } };
      const data = await getJson<Saved>(`https://archive.org/wayback/available?url=${encodeURIComponent(site)}`);
      const saved = data.archived_snapshots?.closest;
      const every = { title: `All saved copies of ${site}`, url: `https://web.archive.org/web/*/${site}` };
      if (!saved?.available) return [];
      const [, year, month, day] = saved.timestamp.match(/^(\d{4})(\d{2})(\d{2})/) ?? [];
      const date = new Date(Date.UTC(+year, +month - 1, +day)).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });
      return [{ title: `Latest saved copy of ${site}`, url: saved.url.replace(/^http:/, "https:"), detail: date }, every];
    },
  },
  {
    // Breach list only (CC BY 4.0). Never looks up a person's email address.
    id: "haveibeenpwned",
    name: "Have I Been Pwned",
    category: "privacy",
    paid: true,
    kinds: ["words", "site"],
    async search(query, limit) {
      type Breach = { Name: string; Title: string; Domain: string; BreachDate: string; PwnCount: number };
      const breaches = await getJson<Breach[]>("https://haveibeenpwned.com/api/v3/breaches", { revalidate: 24 * HOUR });
      const wanted = query.toLowerCase().split("/")[0];
      return breaches
        .filter((breach) => wanted.length > 2 && `${breach.Title} ${breach.Domain}`.toLowerCase().includes(wanted))
        .slice(0, limit)
        .map((breach) => ({
          title: `${breach.Title} data breach`,
          url: `https://haveibeenpwned.com/Breach/${encodeURIComponent(breach.Name)}`,
          detail: detail(breach.BreachDate.slice(0, 4), `${breach.PwnCount.toLocaleString("en")} accounts`),
        }));
    },
  },
];

/** Searches the sources at the same time. One that fails or is slow doesn't stop the others. */
export async function searchSources(
  query: string,
  { category, limit = 5, paidOnly = false }: { category?: CategoryId; limit?: number; paidOnly?: boolean } = {},
): Promise<SourceResults[]> {
  const { kind, text } = readQuery(query);
  const clean = kind === "words" ? plain(text) : text;
  if (!clean) return [];
  const chosen = SOURCES.filter((source) => source.kinds.includes(kind) && (!category || source.category === category) && (!paidOnly || source.paid));
  return Promise.all(
    chosen.map(async ({ id, name, search }) => {
      try {
        return { id, name, ok: true, results: (await search(clean, limit)).slice(0, limit) };
      } catch (error) {
        console.error(`Tools search: ${id} failed:`, error);
        return { id, name, ok: false, results: [] };
      }
    }),
  );
}
