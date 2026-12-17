import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLdScript from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import SubscribeButton from "@/components/SubscribeDialog";
import PapersBrowser from "./PapersBrowser";
import { loadListingPeriod, LISTING_PAGE_SIZE, type ListingFilters } from "./papersListing";
import { OPENVALS_TOPICS, type OpenValsTopic } from "./papersTopics";
import { isFieldCode } from "./papersFields";
import {
  keyStartDay,
  latestPapersDay,
  periodHref,
  periodKey,
  periodTitle,
  shiftKey,
  type Period,
} from "./papersDates";
import styles from "./papers.module.css";

export type SearchParams = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** ?field=physics&subject=cs.CR&topic=Safety&q=…&page=2 → validated filters and page */
function readParams(sp: SearchParams): { filters: ListingFilters; page: number } {
  const field = one(sp.field);
  const subject = one(sp.subject);
  const topic = one(sp.topic);
  return {
    filters: {
      field: isFieldCode(field) ? field : null,
      // Any arXiv subject code: cs.CR, cond-mat.str-el, hep-th, q-bio.NC
      subject: /^[a-z-]{2,10}(\.[A-Za-z-]{2,10})?$/.test(subject) ? subject : null,
      topic: OPENVALS_TOPICS.some((t) => t.label === topic) ? (topic as OpenValsTopic) : null,
      q: one(sp.q).trim().slice(0, 250),
    },
    page: Math.max(1, Math.floor(Number(one(sp.page))) || 1),
  };
}

/** A period URL with the filters (and page) kept in its query string */
function withQuery(path: string, filters: ListingFilters, page = 1): string {
  const qs = new URLSearchParams();
  if (filters.field) qs.set("field", filters.field);
  if (filters.subject) qs.set("subject", filters.subject);
  if (filters.topic) qs.set("topic", filters.topic);
  if (filters.q) qs.set("q", filters.q);
  if (page > 1) qs.set("page", String(page));
  const str = qs.toString();
  return str ? `${path}?${str}` : path;
}

/**
 * Daily Papers for one day, ISO week or month: every arXiv paper, in every
 * field, under the day it was submitted (see papersListing.ts).
 * `periodKeyValue` is the period key (see papersDates.ts); null means arXiv's
 * newest listing. Field, subject, topic, search and page
 * come from the query string and are applied to the whole period.
 */
export default async function PapersView({
  period,
  periodKeyValue,
  searchParams = {},
}: {
  period: Period;
  periodKeyValue: string | null;
  searchParams?: SearchParams;
}) {
  const { filters, page } = readParams(searchParams);
  const latest = latestPapersDay();
  const today = periodKey(latest, period);
  const currentKey = periodKeyValue ?? today;
  const result = await loadListingPeriod(period, currentKey, latest, filters, page);
  const { status, papers, total } = result;

  /* Previous / Next step one day, week or month; Next stops at the newest day
     with papers. Filters carry over. */
  const olderKey = shiftKey(currentKey, period, -1);
  const nextKey = shiftKey(currentKey, period, 1);
  const newerKey = nextKey <= today ? nextKey : undefined;
  const notReleased = currentKey > today;

  /* Switching tabs keeps you on the same stretch of time */
  const anchorDay = period === "day" ? currentKey : keyStartDay(currentKey, period);
  const tabHrefs: Record<Period, string> = {
    day: withQuery(periodHref(periodKey(anchorDay, "day"), "day"), filters),
    week: withQuery(periodHref(periodKey(anchorDay, "week"), "week"), filters),
    month: withQuery(periodHref(periodKey(anchorDay, "month"), "month"), filters),
  };

  const base = periodHref(currentKey, period);
  const path = periodKeyValue ? base : "/papers";
  const href = (f: Partial<ListingFilters>, n = 1) => withQuery(base, { ...filters, ...f }, n);

  /* Pages of LISTING_PAGE_SIZE (?page=2, …) */
  const first = (page - 1) * LISTING_PAGE_SIZE + 1;
  const pager =
    total > LISTING_PAGE_SIZE
      ? {
          from: first,
          to: Math.min(first + papers.length - 1, total),
          total,
          prevHref: page > 1 ? href({}, page - 1) : null,
          nextHref: page * LISTING_PAGE_SIZE < total ? href({}, page + 1) : null,
        }
      : null;

  const filterBar = {
    filters,
    listed: result.listed,
    total,
    searchAction: base,
    // Picking a field drops a subject from another field
    fields: result.fields.map((f) => ({ ...f, href: href({ field: filters.field === f.code ? null : f.code, subject: null }) })),
    allFieldsHref: href({ field: null, subject: null }),
    subjects: result.subjects.map((s) => ({ ...s, href: href({ subject: s.code }) })),
    allSubjectsHref: href({ subject: null }),
    topics: result.topics.map((t) => ({ ...t, href: href({ topic: filters.topic === t.label ? null : t.label }) })),
    allTopicsHref: href({ topic: null }),
    clearSearchHref: href({ q: "" }),
    clearAllHref: base,
    undated: result.undated,
    missingDays: result.missingDays,
  };

  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Daily Papers", path: "/papers" },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `Daily Papers — ${periodTitle(currentKey, period)}`,
      url: absoluteUrl(path),
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: total,
        itemListElement: papers.slice(0, 50).map((paper, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(`/papers/${paper.id}`),
          name: paper.title,
        })),
      },
    },
  ];

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <Header />
      <main className={styles.pageWrapper}>
        {/* Newsletter strip under the nav, as on huggingface.co/papers */}
        <div className={styles.subscribeBar}>
          <span className={styles.subscribeBadge}>NEW</span>
          <span className={styles.subscribeText}>
            <span className={styles.subscribeTextLong}>Get new papers in your email inbox</span>
            <span className={styles.subscribeTextShort}>New papers by email</span>
          </span>
          <SubscribeButton className={styles.subscribeBtn} list="papers" />
        </div>
        <div className={styles.container}>
          <PapersBrowser
            papers={papers}
            status={status}
            period={period}
            currentKey={currentKey}
            olderHref={withQuery(periodHref(olderKey, period), filters)}
            newerHref={newerKey ? withQuery(periodHref(newerKey, period), filters) : null}
            tabHrefs={tabHrefs}
            pager={pager}
            notReleased={notReleased}
            filterBar={filterBar}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
