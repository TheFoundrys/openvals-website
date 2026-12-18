import { Suspense, type ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLdScript from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import SubscribeButton from "@/components/SubscribeDialog";
import PapersBrowser, { PapersHeader, PapersLoading, PapersSkeleton } from "./PapersBrowser";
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

/** Everything around the papers: site header and footer, and the newsletter strip */
function Shell({ children }: { children: ReactNode }) {
  return (
    <>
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
        <div className={styles.container}>{children}</div>
      </main>
      <Footer />
    </>
  );
}

/** Shown the moment Daily Papers is clicked, before the server has answered */
export function PapersViewLoading() {
  return (
    <Shell>
      <PapersLoading />
    </Shell>
  );
}

type ViewProps = {
  period: Period;
  periodKeyValue: string | null;
  searchParams?: SearchParams;
};

/**
 * Daily Papers for one day, ISO week or month: every arXiv paper, in every
 * field, under the day it was submitted (see papersListing.ts).
 * `periodKeyValue` is the period key (see papersDates.ts); null means arXiv's
 * newest listing. Field, subject, topic, search and page
 * come from the query string and are applied to the whole period.
 *
 * The title, tabs and date are sent at once; the papers follow when they are
 * ready, which takes up to a minute for a day nobody has opened before
 * (/api/papers/warm prepares the recent ones).
 */
export default function PapersView({ period, periodKeyValue, searchParams = {} }: ViewProps) {
  const { filters, page } = readParams(searchParams);
  const latest = latestPapersDay();
  const today = periodKey(latest, period);
  const currentKey = periodKeyValue ?? today;

  /* Previous / Next step one day, week or month; Next stops at the newest day
     with papers. Filters carry over. */
  const olderHref = withQuery(periodHref(shiftKey(currentKey, period, -1), period), filters);
  const nextKey = shiftKey(currentKey, period, 1);

  /* Switching tabs keeps you on the same stretch of time */
  const anchorDay = period === "day" ? currentKey : keyStartDay(currentKey, period);
  const tabHref = (p: Period) => withQuery(periodHref(periodKey(anchorDay, p), p), filters);
  const base = periodHref(currentKey, period);

  return (
    <Shell>
      <PapersHeader
        filters={filters}
        searchAction={base}
        clearSearchHref={withQuery(base, { ...filters, q: "" })}
        period={period}
        currentKey={currentKey}
        olderHref={olderHref}
        newerHref={nextKey <= today ? withQuery(periodHref(nextKey, period), filters) : null}
        tabHrefs={{ day: tabHref("day"), week: tabHref("week"), month: tabHref("month") }}
      />
      {/* A new key shows the grey cards for another day; filtering the same day keeps its papers until the new ones are in */}
      <Suspense key={`${period}:${currentKey}`} fallback={<PapersSkeleton />}>
        <Papers
          period={period}
          currentKey={currentKey}
          latest={latest}
          filters={filters}
          page={page}
          path={periodKeyValue ? base : "/papers"}
          olderHref={olderHref}
          notReleased={currentKey > today}
        />
      </Suspense>
    </Shell>
  );
}

/** Waits for the period's papers */
async function Papers({
  period,
  currentKey,
  latest,
  filters,
  page,
  path,
  olderHref,
  notReleased,
}: {
  period: Period;
  currentKey: string;
  latest: string;
  filters: ListingFilters;
  page: number;
  path: string;
  olderHref: string;
  notReleased: boolean;
}) {
  const result = await loadListingPeriod(period, currentKey, latest, filters, page);
  const { status, papers, total } = result;
  const base = periodHref(currentKey, period);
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
    // Picking a field drops a subject from another field
    fields: result.fields.map((f) => ({ ...f, href: href({ field: filters.field === f.code ? null : f.code, subject: null }) })),
    allFieldsHref: href({ field: null, subject: null }),
    subjects: result.subjects.map((s) => ({ ...s, href: href({ subject: s.code }) })),
    allSubjectsHref: href({ subject: null }),
    topics: result.topics.map((t) => ({ ...t, href: href({ topic: filters.topic === t.label ? null : t.label }) })),
    allTopicsHref: href({ topic: null }),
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
      <PapersBrowser
        papers={papers}
        status={status}
        period={period}
        currentKey={currentKey}
        olderHref={olderHref}
        pager={pager}
        notReleased={notReleased}
        filterBar={filterBar}
      />
    </>
  );
}
