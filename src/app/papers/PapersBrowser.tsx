"use client";

import Link from "next/link";
// import { useRouter } from "next/navigation"; // used by the subject filter (commented out)
import { ChevronLeft, ChevronRight, Search, Triangle, X } from "lucide-react";
import type { ResearchPaper } from "./papersSource";
import type { ListingFilters } from "./papersListing";
import type { OpenValsTopic } from "./papersTopics";
import { formatLongDay, formatShortDay, periodLabel, periodTitle, type Period } from "./papersDates";
import styles from "./papers.module.css";

const TABS: { value: Period; label: string }[] = [
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
];

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "… Engineering (WIECON-ECE)" → "WIECON-ECE"; names without a trailing acronym stay as they are */
function shortVenue(name: string): string {
  const m = name.match(/\(([A-Z][A-Za-z0-9&\- ]{1,24})\)\s*$/);
  return m ? m[1] : name;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

const fmt = (n: number) => n.toLocaleString("en-US");

/** Filters, counts and their links, all computed on the server over the whole period */
export type FilterBar = {
  filters: ListingFilters;
  /** Every paper in the period's arXiv listings */
  listed: number;
  /** Papers matching the filters */
  total: number;
  searchAction: string;
  subjects: { code: string; name: string; count: number; href: string }[];
  allSubjectsHref: string;
  topics: { label: OpenValsTopic; count: number; href: string }[];
  allTopicsHref: string;
  clearSearchHref: string;
  clearAllHref: string;
  /** Days arXiv couldn't send this time; the other days are shown */
  missingDays: string[];
};

type Props = {
  /** This page of papers, already filtered */
  papers: ResearchPaper[];
  status: "ok" | "error";
  period: Period;
  currentKey: string | null;
  olderHref: string | null;
  newerHref: string | null;
  tabHrefs: Record<Period, string>;
  pager: { from: number; to: number; total: number; prevHref: string | null; nextHref: string | null } | null;
  /** The day is a weekend or arXiv holiday: arXiv published no listing */
  noListing?: boolean;
  filterBar: FilterBar;
};

export default function PapersBrowser({
  papers,
  status,
  period,
  currentKey,
  olderHref,
  newerHref,
  tabHrefs,
  pager,
  noListing = false,
  filterBar,
}: Props) {
  // const router = useRouter(); // used by the subject filter (commented out)
  const { filters } = filterBar;
  const filtered = Boolean(filters.subject || filters.topic || filters.q);
  const when = currentKey ? periodTitle(currentKey, period) : "";

  return (
    <>
      {/* ── HEADER ROW: title · search · tabs + date ── */}
      <div className={styles.headerRow}>
        <div className={styles.titleBlock}>
          <h1 className={styles.pageTitle}>Daily Papers</h1>
          <p className={styles.byline}>
            Every Computer Science paper in
            <a href="https://arxiv.org/list/cs/new" target="_blank" rel="noopener noreferrer" className={styles.bylineName}>
              arXiv’s daily listing
            </a>
          </p>
        </div>

        <div className={styles.searchCell}>
          {/* Searches the whole day, week or month on the server (?q=…) */}
          <form action={filterBar.searchAction} method="get" className={styles.searchBox} role="search">
            <Search size={16} className={styles.searchIcon} aria-hidden="true" />
            <input
              key={filters.q}
              type="search"
              name="q"
              defaultValue={filters.q}
              placeholder="Search any paper"
              maxLength={250}
              className={styles.searchInput}
              aria-label="Search papers by title, author, abstract, subject or arXiv id"
            />
            {filters.subject && <input type="hidden" name="subject" value={filters.subject} />}
            {filters.topic && <input type="hidden" name="topic" value={filters.topic} />}
            {filters.q && (
              <Link href={filterBar.clearSearchHref} className={styles.searchClear} aria-label="Clear search">
                <X size={14} aria-hidden="true" />
              </Link>
            )}
          </form>
        </div>

        <div className={styles.navCell}>
          <ul className={styles.tabs} aria-label="Group papers by">
            {TABS.map((tab) => (
              <li key={tab.value}>
                <Link
                  href={tabHrefs[tab.value]}
                  className={`${styles.tab} ${period === tab.value ? styles.tabActive : ""}`}
                  aria-current={period === tab.value ? "page" : undefined}
                >
                  {tab.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className={styles.dateNav}>
            {olderHref ? (
              <Link href={olderHref} className={styles.dateNavBtn} aria-label="Previous">
                <ChevronLeft size={14} strokeWidth={2.5} aria-hidden="true" />
              </Link>
            ) : (
              <span className={`${styles.dateNavBtn} ${styles.dateNavBtnOff}`} aria-hidden="true">
                <ChevronLeft size={14} strokeWidth={2.5} />
              </span>
            )}
            <div className={styles.dateLabel} title={currentKey ? periodTitle(currentKey, period) : undefined}>
              {currentKey ? periodLabel(currentKey, period) : "—"}
            </div>
            {newerHref ? (
              <Link href={newerHref} className={styles.dateNavBtn} aria-label="Next">
                <ChevronRight size={14} strokeWidth={2.5} aria-hidden="true" />
              </Link>
            ) : (
              <span className={`${styles.dateNavBtn} ${styles.dateNavBtnOff}`} aria-hidden="true">
                <ChevronRight size={14} strokeWidth={2.5} />
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── LISTING SUMMARY (+ subject and topic filters, commented out below) ── */}
      {filterBar.listed > 0 && (
        <div className={styles.filters}>
          <p className={styles.listingSummary}>
            {filtered
              ? `${fmt(filterBar.total)} of ${fmt(filterBar.listed)} papers`
              : `${fmt(filterBar.listed)} papers`}{" "}
            in arXiv’s Computer Science {period === "day" ? "listing" : "listings"} for {when}
            {filtered && (
              <>
                {" · "}
                <Link href={filterBar.clearAllHref} className={styles.bylineName}>
                  Clear filters
                </Link>
              </>
            )}
            {filterBar.missingDays.length > 0 && (
              <>
                {" · "}
                <span className={styles.listingWarning}>
                  arXiv didn’t send {filterBar.missingDays.map(formatShortDay).join(", ")} in time; reload to try again
                </span>
              </>
            )}
          </p>

          {/* Subject and topic filters are switched off for now: every paper in the
              listing is shown. Uncomment to bring them back (the server still
              understands ?subject= and ?topic= links).
          <div className={styles.topicBar}>
            <label className={styles.filterLabel} htmlFor="papers-subject">
              Subject
            </label>
            <select
              id="papers-subject"
              className={styles.subjectSelect}
              value={filters.subject ?? ""}
              onChange={(e) => {
                const code = e.target.value;
                router.push(code ? (filterBar.subjects.find((s) => s.code === code)?.href ?? filterBar.allSubjectsHref) : filterBar.allSubjectsHref);
              }}
            >
              <option value="">All Computer Science</option>
              {filterBar.subjects.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name} ({s.code}) · {fmt(s.count)}
                </option>
              ))}
            </select>
          </div>

          {filterBar.topics.length > 0 && (
            <div className={styles.topicBar} role="group" aria-label="Filter by OpenVals topic">
              <span className={styles.filterLabel}>Topic</span>
              <Link
                href={filterBar.allTopicsHref}
                className={`${styles.topicChip} ${filters.topic === null ? styles.topicChipActive : ""}`}
                aria-current={filters.topic === null ? "true" : undefined}
              >
                All
              </Link>
              {filterBar.topics.map((t) => (
                <Link
                  key={t.label}
                  href={t.href}
                  className={`${styles.topicChip} ${filters.topic === t.label ? styles.topicChipActive : ""}`}
                  aria-current={filters.topic === t.label ? "true" : undefined}
                >
                  {t.label} <span className={styles.topicCount}>{fmt(t.count)}</span>
                </Link>
              ))}
            </div>
          )}
          */}
        </div>
      )}

      {/* ── CARD GRID: 1 / 2 / 3 columns ── */}
      {papers.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyText}>
            {status === "error"
              ? "Papers couldn’t be loaded from arXiv right now. Please try again later."
              : noListing && currentKey
                ? `arXiv publishes no listing on ${when} (no announcements on weekends or arXiv holidays).`
                : filtered
                  ? "No papers match these filters."
                  : currentKey
                    ? `No papers in arXiv’s listings for ${when}.`
                    : "No papers yet."}
          </p>
          {(filtered || olderHref) && (
            <div className={styles.emptyActions}>
              {filtered ? (
                <Link href={filterBar.clearAllHref} className={styles.emptyBtn}>
                  Clear filters
                </Link>
              ) : (
                olderHref && (
                  <Link href={olderHref} className={styles.emptyBtn}>
                    Previous papers
                  </Link>
                )
              )}
            </div>
          )}
        </div>
      ) : (
        <div className={styles.grid}>
          {papers.map((paper) => (
            <PaperCard key={paper.id} paper={paper} />
          ))}
        </div>
      )}

      {pager && (
        <nav className={styles.pager} aria-label="More papers">
          {pager.prevHref ? (
            <Link href={pager.prevHref} className={styles.emptyBtn}>
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className={styles.pagerText}>
            Showing {fmt(pager.from)}–{fmt(pager.to)} of {fmt(pager.total)}
          </span>
          {pager.nextHref ? (
            <Link href={pager.nextHref} className={styles.emptyBtn}>
              Next page →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

export function PaperCard({ paper }: { paper: ResearchPaper }) {
  // Each paper has its own OpenVals page, like huggingface.co/papers/<id>
  const href = `/papers/${paper.id}`;
  const [, month, day] = paper.day.split("-").map(Number);
  const author = paper.authors[0];

  return (
    <article className={styles.card}>
      <Link href={href} className={styles.thumb} tabIndex={-1} aria-hidden="true">
        {paper.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={paper.thumbnail} alt="" loading="lazy" decoding="async" className={styles.thumbImg} />
        ) : (
          // arXiv has no thumbnails: draw a first-page preview from its data
          <span className={styles.thumbFallback}>
            <span className={styles.thumbPaperTitle}>{paper.title}</span>
            {paper.authors.length > 0 && (
              <span className={styles.thumbPaperAuthors}>
                {paper.authors.slice(0, 6).join(", ")}
                {paper.authors.length > 6 ? ", et al." : ""}
              </span>
            )}
            {paper.abstract && (
              <span className={styles.thumbPaperAbstract}>
                <b>Abstract.</b> {paper.abstract}
              </span>
            )}
          </span>
        )}
      </Link>

      {author && (
        <div className={styles.byPill}>
          by
          <span className={styles.byPillAvatar} aria-hidden="true">
            {initials(author)}
          </span>
          {paper.authors.length > 1 ? `${author} +${paper.authors.length - 1}` : author}
        </div>
      )}

      <div className={styles.cardBody}>
        <div className={styles.cardInner}>
          {paper.upvotes !== null ? (
            // Upvote count, only when the source provides one
            <div className={styles.dateTile} title={`${paper.upvotes} upvotes`}>
              <Triangle size={12} className={styles.upvoteIcon} aria-hidden="true" />
              <span className={styles.dateTileDay}>{paper.upvotes}</span>
            </div>
          ) : (
            <time dateTime={paper.publishedAt} className={styles.dateTile} title={formatLongDay(paper.day)}>
              <span className={styles.dateTileMonth}>{MONTHS_SHORT[month - 1]}</span>
              <span className={styles.dateTileDay}>{day}</span>
            </time>
          )}

          <div className={styles.cardText}>
            <h2 className={styles.cardTitle}>
              <Link href={href} className={styles.cardTitleLink}>
                {paper.title}
              </Link>
            </h2>
            <div className={styles.cardMeta}>
              {paper.source ? (
                <span className={styles.sourceChip} title={paper.source}>
                  <span className={styles.sourceChipMark} aria-hidden="true">
                    {shortVenue(paper.source).slice(0, 1).toUpperCase()}
                  </span>
                  <span className={styles.sourceChipText}>{shortVenue(paper.source)}</span>
                </span>
              ) : (
                <span />
              )}
              <div className={styles.cardTags}>
                {paper.topics.slice(0, 1).map((tag) => (
                  <span key={tag} className={styles.cardTag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
