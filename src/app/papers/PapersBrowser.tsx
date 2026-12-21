"use client";

import Link from "next/link";
// import { useRouter } from "next/navigation"; // used by the subject filter (commented out)
import { ChevronLeft, ChevronRight, Search, Triangle, X } from "lucide-react";
import { initials } from "@/lib/initials";
import { authorHref } from "./papersLinks";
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

const fmt = (n: number) => n.toLocaleString("en-US");

/** Filters, counts and their links, all computed on the server over the whole period */
export type FilterBar = {
  filters: ListingFilters;
  /** Every paper in the period's arXiv listings */
  listed: number;
  /** Papers matching the filters */
  total: number;
  /** arXiv fields with counts; picking the active one again clears it */
  fields: { code: string; name: string; count: number; href: string }[];
  allFieldsHref: string;
  subjects: { code: string; name: string; count: number; href: string }[];
  allSubjectsHref: string;
  topics: { label: OpenValsTopic; count: number; href: string }[];
  allTopicsHref: string;
  clearAllHref: string;
  /** arXiv's API failed: its announcement listing, without submission dates */
  undated: boolean;
  /** Days arXiv couldn't send this time; the other days are shown */
  missingDays: string[];
};

type HeaderProps = {
  filters: ListingFilters;
  searchAction: string;
  clearSearchHref: string;
  period: Period;
  currentKey: string;
  olderHref: string;
  newerHref: string | null;
  tabHrefs: Record<Period, string>;
};

type Props = {
  /** This page of papers, already filtered */
  papers: ResearchPaper[];
  status: "ok" | "error";
  period: Period;
  currentKey: string;
  olderHref: string;
  pager: { from: number; to: number; total: number; prevHref: string | null; nextHref: string | null } | null;
  /** arXiv hasn't released any paper submitted in this period yet */
  notReleased?: boolean;
  filterBar: FilterBar;
};

function TitleBlock() {
  return (
    <div className={styles.titleBlock}>
      <h1 className={styles.pageTitle}>Daily Papers</h1>
      <p className={styles.byline}>
        Every new paper, in all eight fields of
        <a href="https://arxiv.org/" target="_blank" rel="noopener noreferrer" className={styles.bylineName}>
          arXiv’s daily listings
        </a>
      </p>
    </div>
  );
}

/** Title, search, tabs and date. Needs no papers, so it shows while they load */
export function PapersHeader({
  filters,
  searchAction,
  clearSearchHref,
  period,
  currentKey,
  olderHref,
  newerHref,
  tabHrefs,
}: HeaderProps) {
  return (
    <div className={styles.headerRow}>
      <TitleBlock />

      <div className={styles.searchCell}>
        {/* Searches the whole day, week or month on the server (?q=…) */}
        <form action={searchAction} method="get" className={styles.searchBox} role="search">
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
          {filters.field && <input type="hidden" name="field" value={filters.field} />}
          {filters.subject && <input type="hidden" name="subject" value={filters.subject} />}
          {filters.topic && <input type="hidden" name="topic" value={filters.topic} />}
          {filters.q && (
            <Link href={clearSearchHref} className={styles.searchClear} aria-label="Clear search">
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
          <Link href={olderHref} className={styles.dateNavBtn} aria-label="Previous">
            <ChevronLeft size={14} strokeWidth={2.5} aria-hidden="true" />
          </Link>
          <div className={styles.dateLabel} title={periodTitle(currentKey, period)}>
            {periodLabel(currentKey, period)}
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
  );
}

/** Grey cards in place of the papers; after a few seconds it says why it takes long */
export function PapersSkeleton() {
  return (
    <div>
      <p className={styles.loadingNote} role="status">
        <span className={styles.srOnly}>Loading papers.</span>
        <span className={styles.loadingLate}>
          Getting these papers from arXiv for the first time. This can take a minute or two.
        </span>
      </p>
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={`${styles.card} ${styles.skeleton}`}>
            <div className={styles.thumb}>
              <div className={styles.skeletonPage}>
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.cardInner}>
                <span className={styles.dateTile} />
                <div className={`${styles.cardText} ${styles.skeletonText}`}>
                  <span />
                  <span />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The whole page before the server has answered */
export function PapersLoading() {
  return (
    <>
      <div className={styles.headerRow}>
        <TitleBlock />
      </div>
      <PapersSkeleton />
    </>
  );
}

/** The papers of one page, with their summary, field filter and pager */
export default function PapersBrowser({
  papers,
  status,
  period,
  currentKey,
  olderHref,
  pager,
  notReleased = false,
  filterBar,
}: Props) {
  // const router = useRouter(); // used by the subject filter (commented out)
  const { filters } = filterBar;
  const filtered = Boolean(filters.field || filters.subject || filters.topic || filters.q);
  const fieldName = filterBar.fields.find((f) => f.code === filters.field)?.name;
  const when = periodTitle(currentKey, period);

  return (
    <>
      {/* ── LISTING SUMMARY (+ subject and topic filters, commented out below) ── */}
      {filterBar.listed > 0 && (
        <div className={styles.filters}>
          <p className={styles.listingSummary}>
            {filtered
              ? `${fmt(filterBar.total)} of ${fmt(filterBar.listed)} papers`
              : `${fmt(filterBar.listed)} papers`}{" "}
            {fieldName ? `in ${fieldName} ` : ""}submitted to arXiv {period === "day" ? "on" : "in"} {period === "week" ? "the " : ""}{when}
            {filterBar.undated && (
              <>
                {" · "}
                <span className={styles.listingWarning}>
                  arXiv isn’t sending submission dates right now, so this is its announcement list and can include older
                  papers; reload later
                </span>
              </>
            )}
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

          {/* Field: all of arXiv, or one of its eight fields */}
          {filterBar.fields.length > 1 && (
            <div className={styles.topicBar} role="group" aria-label="Filter by arXiv field">
              <span className={styles.filterLabel}>Field</span>
              <Link
                href={filterBar.allFieldsHref}
                className={`${styles.topicChip} ${filters.field === null ? styles.topicChipActive : ""}`}
                aria-current={filters.field === null ? "true" : undefined}
              >
                All
              </Link>
              {filterBar.fields.map((f) => (
                <Link
                  key={f.code}
                  href={f.href}
                  className={`${styles.topicChip} ${filters.field === f.code ? styles.topicChipActive : ""}`}
                  aria-current={filters.field === f.code ? "true" : undefined}
                >
                  {f.name} <span className={styles.topicCount}>{fmt(f.count)}</span>
                </Link>
              ))}
            </div>
          )}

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
              <option value="">All subjects</option>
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
              : notReleased
                ? `arXiv hasn’t released papers submitted on ${when} yet. It usually takes a day or two.`
                : filtered
                  ? "No papers match these filters."
                  : `No papers submitted to arXiv for ${when}.`}
          </p>
          <div className={styles.emptyActions}>
            {filtered ? (
              <Link href={filterBar.clearAllHref} className={styles.emptyBtn}>
                Clear filters
              </Link>
            ) : (
              <Link href={olderHref} className={styles.emptyBtn}>
                Previous papers
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className={styles.grid}>
          {papers.map((paper) => (
            <PaperCard key={paper.id} paper={paper} listed />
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

/** `listed`: the card is on a Daily Papers list, which its paper page links back to */
export function PaperCard({ paper, listed = false }: { paper: ResearchPaper; listed?: boolean }) {
  // Each paper has its own OpenVals page, like huggingface.co/papers/<id>.
  // ?from= is the listing it was opened from, for that page's back link
  const href = listed ? `/papers/${paper.id}?from=${paper.day}` : `/papers/${paper.id}`;
  const submitted = paper.publishedAt?.slice(0, 10) ?? null;
  const [, month, day] = (submitted ?? paper.day).split("-").map(Number);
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
          <Link href={authorHref(author)} className={styles.byPillLink} title={`All papers by ${author}`}>
            <span className={styles.byPillAvatar} aria-hidden="true">
              {initials(author)}
            </span>
            {author}
          </Link>
          {paper.authors.length > 1 && (
            // The paper page lists every author, each with a link
            <Link href={href} className={styles.byPillLink} aria-label={`${paper.authors.length - 1} more authors`}>
              +{paper.authors.length - 1}
            </Link>
          )}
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
            // The submission date, as on arXiv; no tile rather than a wrong date
            submitted && (
              <time dateTime={submitted} className={styles.dateTile} title={`Submitted ${formatLongDay(submitted)}`}>
                <span className={styles.dateTileMonth}>{MONTHS_SHORT[month - 1]}</span>
                <span className={styles.dateTileDay}>{day}</span>
              </time>
            )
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
