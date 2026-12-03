import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLdScript from "@/components/JsonLd";
import { absoluteUrl } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import SubscribeButton from "@/components/SubscribeDialog";
import PapersBrowser from "./PapersBrowser";
import { loadDailyPapers, PAGE_SIZE } from "./papersSource";
import { keyStartDay, periodHref, periodKey, periodTitle, shiftKey, todayKey, type Period } from "./papersDates";
import styles from "./papers.module.css";

/**
 * Daily Papers for one day, ISO week or month: that period's arXiv papers,
 * most upvoted first (see papersSource.ts). `periodKeyValue` is the period key
 * (see papersDates.ts); null means the newest day, as on huggingface.co/papers.
 */
export default async function PapersView({
  period,
  periodKeyValue,
  page = 1,
}: {
  period: Period;
  periodKeyValue: string | null;
  page?: number;
}) {
  const { status, papers, total } = await loadDailyPapers(period, periodKeyValue, page);
  const today = todayKey(period);
  const currentKey = periodKeyValue ?? (papers[0] ? periodKey(papers[0].day, period) : today);

  /* Previous / Next step one day, week or month, like Hugging Face; Next
     stops at the current period. */
  const olderKey = shiftKey(currentKey, period, -1);
  const nextKey = shiftKey(currentKey, period, 1);
  const newerKey = nextKey <= today ? nextKey : undefined;

  /* Switching tabs keeps you on the same stretch of time */
  const inPeriod = papers.filter((p) => periodKey(p.day, period) === currentKey);
  const anchorDay = period === "day" ? currentKey : keyStartDay(currentKey, period);
  const tabHrefs: Record<Period, string> = {
    day: periodHref(periodKey(anchorDay, "day"), "day"),
    week: periodHref(periodKey(anchorDay, "week"), "week"),
    month: periodHref(periodKey(anchorDay, "month"), "month"),
  };

  const path = periodKeyValue ? periodHref(currentKey, period) : "/papers";

  /* Big weeks and months come in pages of PAGE_SIZE (?page=2, …) */
  const pageHref = (n: number) => `${periodHref(currentKey, period)}${n > 1 ? `?page=${n}` : ""}`;
  const first = (page - 1) * PAGE_SIZE + 1;
  const pager =
    total > PAGE_SIZE
      ? {
          from: first,
          to: Math.min(first + papers.length - 1, total),
          total,
          prevHref: page > 1 ? pageHref(page - 1) : null,
          nextHref: page * PAGE_SIZE < total ? pageHref(page + 1) : null,
        }
      : null;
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
        numberOfItems: inPeriod.length,
        itemListElement: inPeriod.map((paper, index) => ({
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
          <SubscribeButton className={styles.subscribeBtn} />
        </div>
        <div className={styles.container}>
          <PapersBrowser
            papers={papers}
            status={status}
            period={period}
            currentKey={currentKey}
            olderHref={periodHref(olderKey, period)}
            newerHref={newerKey ? periodHref(newerKey, period) : null}
            tabHrefs={tabHrefs}
            pager={pager}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
