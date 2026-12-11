"use client";

import React, { useState, useRef, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, Variants } from "framer-motion";
import { ChevronLeft, ChevronRight, ExternalLink, Search } from "lucide-react";
import styles from "./LatestReports.module.css";
import {
  AGGREGATED_MODELS,
  ALL_BENCHMARK_RUNS,
  type AggregatedModel,
  type RawBenchmarkRun,
} from "./modelBenchmarkData";
import {
  MIN_RUNS_TO_RANK,
  RANKED_MODELS,
  getLeaderboardRow,
  leaderboardKey,
} from "@/lib/leaderboard";

const MODEL_BY_KEY = new Map(AGGREGATED_MODELS.map((m) => [leaderboardKey(m), m]));

/** Every model in leaderboard order: ranked models first, then preliminary ones by DRS */
const MODELS_IN_LEADERBOARD_ORDER: AggregatedModel[] = [
  ...RANKED_MODELS.map((r) => MODEL_BY_KEY.get(r.key)).filter((m): m is AggregatedModel => Boolean(m)),
  ...AGGREGATED_MODELS.filter((m) => !getLeaderboardRow(m)).sort((a, b) => b.drsNum - a.drsNum),
];

/** Date of a model's most recent run (YYYY-MM-DD), or "" if no run has a date */
function lastEvaluated(model: AggregatedModel): string {
  return model.rawRuns.reduce((latest, r) => (r.date && r.date > latest ? r.date : latest), "");
}

const LAST_EVALUATED = new Map(AGGREGATED_MODELS.map((m) => [m.id, lastEvaluated(m)]));

/** Newest evaluation first; models evaluated the same day stay in leaderboard order */
const MODELS_NEWEST_FIRST: AggregatedModel[] = [...MODELS_IN_LEADERBOARD_ORDER].sort((a, b) =>
  (LAST_EVALUATED.get(b.id) ?? "").localeCompare(LAST_EVALUATED.get(a.id) ?? "")
);

/** Newest run first; same-day runs by DRS */
const RUNS_NEWEST_FIRST = [...ALL_BENCHMARK_RUNS].sort(
  (a, b) => (b.date ?? "").localeCompare(a.date ?? "") || b.drsNum - a.drsNum
);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Dates are formatted by hand (not toLocaleDateString) so server and browser render the same text
/** "2026-11-23" -> "Nov 23, 2026" */
function dateHeading(iso: string | null | undefined): string {
  if (!iso) return "Date unknown";
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

function evaluatedIso(row: AggregatedModel | RawBenchmarkRun): string {
  return ("rawRuns" in row ? LAST_EVALUATED.get(row.id) : row.date) ?? "";
}

/** Rank shown in the table — the shared DRS leaderboard rank, or "Prelim." below the run threshold */
function leaderboardStatus(row: { name: string; params: string }) {
  const entry = getLeaderboardRow(row);
  if (!entry) {
    const runs = MODEL_BY_KEY.get(leaderboardKey(row))?.runsCount ?? 1;
    return {
      short: "Prelim.",
      badge: `Preliminary · ${runs} ${runs === 1 ? "run" : "runs"}`,
      title: `Preliminary: ${runs} ${runs === 1 ? "run" : "runs"} — ${MIN_RUNS_TO_RANK} needed to be ranked`,
      ranked: false,
    };
  }
  return {
    short: `#${entry.rank}`,
    badge: `Rank #${entry.rank}`,
    title: `Leaderboard rank #${entry.rank} by DRS Trust Score · ${entry.runs} runs`,
    ranked: true,
  };
}

const ALL_LABS = "All labs";

/** Labs that have at least one evaluated model, A–Z */
const LAB_OPTIONS: string[] = Array.from(new Set(AGGREGATED_MODELS.map((m) => m.lab).filter(Boolean))).sort((a, b) =>
  a.localeCompare(b)
);

type Row = AggregatedModel | RawBenchmarkRun;

/** What each column means; shown as a tooltip and read out with the header */
const METRICS = {
  rank: "Leaderboard rank by DRS Trust Score. Preliminary models have fewer runs than ranking needs.",
  drs: "Decision Reliability Score: the OpenVals trust score models are ranked by, from 0 to 1.",
  accuracy: "Share of benchmark answers scored correct, from 0 to 1.",
  semantic: "How closely answers match the reference meaning, from 0 to 1.",
  latency: "Response time per request.",
  factuality: "How well answers hold to verifiable facts, from 0 to 1.",
  hallucination: "Hallucination score from the OpenVals suite, from 0 to 1.",
  safety: "Safety score for policy-compliant answers, from 0 to 1.",
  reliability: "Reliability score across evaluation runs, from 0 to 1.",
} as const;

type MetricKey = keyof typeof METRICS;

const PERFORMANCE: Array<{ key: MetricKey; label: string }> = [
  { key: "accuracy", label: "Accuracy" },
  { key: "semantic", label: "Semantic" },
  { key: "latency", label: "Latency" },
];

const TRUST: Array<{ key: MetricKey; label: string }> = [
  { key: "factuality", label: "Factuality" },
  { key: "hallucination", label: "Hallucination" },
  { key: "safety", label: "Safety" },
  { key: "reliability", label: "Reliability" },
];

/** "44836.20 ms" -> "44.8 s", "288.4 ms" -> "288 ms" */
function formatLatency(raw: string): string {
  const ms = parseFloat(raw);
  if (!Number.isFinite(ms)) return raw || "—";
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}

/** "4.5b" -> "4.5B", "354.48m" -> "354M" */
function formatParams(raw: string): string {
  const m = raw.trim().match(/^([a-z]*)([\d.]+)\s*([bm])$/i);
  if (!m) return raw.toUpperCase();
  const n = parseFloat(m[2]);
  const value = m[3].toLowerCase() === "m" ? String(Math.round(n)) : String(n);
  return `${m[1].toUpperCase()}${value}${m[3].toUpperCase()}`;
}

function metaLine(row: Row): string {
  return [row.lab, row.params ? formatParams(row.params) : "", row.size].filter(Boolean).join(" · ");
}

type Band = "good" | "fair" | "weak";

/** DRS bands: good from 0.60, fair from 0.50 */
function drsBand(drs: number): Band {
  if (drs >= 0.6) return "good";
  if (drs >= 0.5) return "fair";
  return "weak";
}

const BAND_LABEL: Record<Band, string> = { good: "Good", fair: "Fair", weak: "Weak" };

function modelHref(row: Row): string | null {
  const id = "rawRuns" in row ? row.id : MODEL_BY_KEY.get(leaderboardKey(row))?.id;
  return id ? `/models?model=${encodeURIComponent(id)}` : null;
}

const FADE_UP: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

function getPaginationWindow(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "...", total];
  if (current >= total - 3) return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "...", current - 1, current, current + 1, "...", total];
}

function matches(row: Row, lab: string, query: string): boolean {
  if (lab !== ALL_LABS && row.lab !== lab) return false;
  if (!query) return true;
  return (
    row.name.toLowerCase().includes(query) ||
    row.lab.toLowerCase().includes(query) ||
    row.params.toLowerCase().includes(query)
  );
}

function RankCell({ row }: { row: Row }) {
  const status = leaderboardStatus(row);
  return status.ranked ? (
    <span className={styles.rankNumber} title={status.title}>
      {status.short}
    </span>
  ) : (
    <span className={styles.prelimBadge} title={status.title}>
      Prelim.
    </span>
  );
}

function DrsScore({ row, large = false }: { row: Row; large?: boolean }) {
  const band = drsBand(row.drsNum);
  return (
    <div className={`${styles.drs} ${styles[`drs_${band}`]} ${large ? styles.drsLarge : ""}`}>
      <span className={styles.drsValue} title={`DRS ${row.drs} · ${BAND_LABEL[band]}`}>
        {row.drs}
      </span>
      <span className={styles.drsTrack} aria-hidden="true">
        <span className={styles.drsFill} style={{ width: `${Math.min(100, Math.max(2, row.drsNum * 100))}%` }} />
      </span>
      <span className="sr-only">{BAND_LABEL[band]}</span>
    </div>
  );
}

function metricValue(row: Row, key: MetricKey): string {
  if (key === "latency") return formatLatency(row.latency);
  return String(row[key as "accuracy"] ?? "—");
}

export default function LatestReports() {
  const router = useRouter();
  const [lab, setLab] = useState<string>(ALL_LABS);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"aggregated" | "all">("aggregated");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [lab, searchQuery, viewMode, pageSize]);

  const query = searchQuery.trim().toLowerCase();
  const filteredAggregated = useMemo(
    () => MODELS_NEWEST_FIRST.filter((m) => matches(m, lab, query)),
    [lab, query]
  );
  const filteredRuns = useMemo(() => RUNS_NEWEST_FIRST.filter((r) => matches(r, lab, query)), [lab, query]);

  const rows: Row[] = viewMode === "aggregated" ? filteredAggregated : filteredRuns;
  const totalItems = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(currentPage, totalPages);
  const startIndex = (page - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const displayed = useMemo(() => rows.slice(startIndex, endIndex), [rows, startIndex, endIndex]);
  const pages = useMemo(() => getPaginationWindow(page, totalPages), [page, totalPages]);

  /** How many rows (across all pages) share each evaluation date */
  const countByDate = useMemo(() => {
    const counts = new Map<string, number>();
    for (const r of rows) {
      const d = evaluatedIso(r);
      counts.set(d, (counts.get(d) ?? 0) + 1);
    }
    return counts;
  }, [rows]);
  /** The page's rows, split into runs of the same evaluation date */
  const groups = useMemo(() => {
    const out: Array<{ date: string; rows: Row[] }> = [];
    for (const r of displayed) {
      const d = evaluatedIso(r);
      const last = out[out.length - 1];
      if (last && last.date === d) last.rows.push(r);
      else out.push({ date: d, rows: [r] });
    }
    return out;
  }, [displayed]);
  const noun = viewMode === "aggregated" ? "model" : "run";
  const groupCount = (date: string) => {
    const n = countByDate.get(date) ?? 0;
    return `${n} ${noun}${n === 1 ? "" : "s"}`;
  };

  const goTo = (next: number) => {
    if (next < 1 || next > totalPages || next === page) return;
    setCurrentPage(next);
    scrollRef.current?.scrollTo({ top: 0 });
    tableContainerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const rowKey = (row: Row) => `${viewMode}-${row.id}`;
  const emptyText = viewMode === "aggregated" ? "No models match your filters." : "No evaluation runs match your filters.";

  const onRowClick = (e: React.MouseEvent, href: string | null) => {
    if (!href || (e.target as HTMLElement).closest("a, button")) return;
    if (window.getSelection()?.toString()) return;
    router.push(href);
  };

  return (
    <div className={styles.reportsContainer} id="latest-reports" style={{ scrollMarginTop: "80px" }}>
      <motion.div className={styles.headerSection} initial="hidden" whileInView="show" viewport={{ once: true }} variants={FADE_UP}>
        <h2 className={styles.title}>Latest Reports</h2>
        <p className={styles.subtitle}>
          Recent benchmark releases and model evaluations across open-weight and enterprise AI, newest first.
        </p>
      </motion.div>

      {/* One toolbar: view, search, lab */}
      <div className={styles.toolbar}>
        <div className={styles.segmented} role="group" aria-label="Table view">
          <button
            type="button"
            className={styles.segment}
            aria-pressed={viewMode === "aggregated"}
            onClick={() => setViewMode("aggregated")}
          >
            Aggregated <span className={styles.segmentCount}>{filteredAggregated.length}</span>
          </button>
          <button
            type="button"
            className={styles.segment}
            aria-pressed={viewMode === "all"}
            onClick={() => setViewMode("all")}
          >
            All runs <span className={styles.segmentCount}>{filteredRuns.length}</span>
          </button>
        </div>

        <label className={styles.searchBox}>
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search models</span>
          <input
            type="search"
            placeholder="Search models, sizes, labs"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </label>

        <label className={styles.labSelectWrap}>
          <span className="sr-only">Lab</span>
          <select className={styles.labSelect} value={lab} onChange={(e) => setLab(e.target.value)}>
            <option value={ALL_LABS}>All labs</option>
            {LAB_OPTIONS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className={styles.reportCard} ref={tableContainerRef}>
        {/* Metric descriptions, referenced by the column headers */}
        <div hidden>
          {(Object.keys(METRICS) as MetricKey[]).map((k) => (
            <span key={k} id={`lr-desc-${k}`}>
              {METRICS[k]}
            </span>
          ))}
        </div>

        {/* TABLE (tablet and up) */}
        <div className={styles.tableScroll} ref={scrollRef}>
          <table className={styles.table}>
            <colgroup>
              <col className={styles.colRank} />
              <col className={styles.colModel} />
              <col className={styles.colDrs} />
              {PERFORMANCE.map((m) => (
                <col key={m.key} className={styles.colMetric} />
              ))}
              {TRUST.map((m) => (
                <col key={m.key} className={styles.colMetric} />
              ))}
            </colgroup>
            <thead>
              <tr className={styles.groupRow}>
                <th className={styles.stickyRank} aria-hidden="true" />
                <th className={styles.stickyModel} aria-hidden="true" />
                <th className={styles.stickyDrs} aria-hidden="true" />
                <th colSpan={3} scope="colgroup" className={styles.groupLabel}>
                  <span>Performance</span>
                </th>
                <th colSpan={4} scope="colgroup" className={styles.groupLabel}>
                  <span>Trust</span>
                </th>
              </tr>
              <tr className={styles.headRow}>
                <th scope="col" className={styles.stickyRank} title={METRICS.rank} aria-describedby="lr-desc-rank">
                  Rank
                </th>
                <th scope="col" className={`${styles.stickyModel} ${styles.alignLeft}`}>
                  Model
                </th>
                <th scope="col" className={`${styles.stickyDrs} ${styles.alignLeft}`} title={METRICS.drs} aria-describedby="lr-desc-drs">
                  DRS
                </th>
                {PERFORMANCE.map((m, i) => (
                  <th
                    key={m.key}
                    scope="col"
                    className={i === 0 ? styles.groupStart : undefined}
                    title={METRICS[m.key]}
                    aria-describedby={`lr-desc-${m.key}`}
                  >
                    {m.label}
                  </th>
                ))}
                {TRUST.map((m, i) => (
                  <th
                    key={m.key}
                    scope="col"
                    className={i === 0 ? styles.groupStart : undefined}
                    title={METRICS[m.key]}
                    aria-describedby={`lr-desc-${m.key}`}
                  >
                    {m.label}
                  </th>
                ))}
              </tr>
            </thead>
            {displayed.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={10} className={styles.emptyCell}>
                    {emptyText}
                  </td>
                </tr>
              </tbody>
            ) : (
              groups.map((group) => (
                <tbody key={`${viewMode}-${group.date}`} className={styles.dateGroup}>
                  <tr className={styles.dateRow}>
                    <th colSpan={10} scope="rowgroup">
                      <span className={styles.dateLabel}>{dateHeading(group.date)}</span>
                      <span className={styles.dateCount}>{groupCount(group.date)}</span>
                    </th>
                  </tr>
                  {group.rows.map((row) => {
                    const href = modelHref(row);
                    return (
                      <tr
                        key={rowKey(row)}
                        className={`${styles.row} ${href ? styles.rowLink : ""}`}
                        onClick={(e) => onRowClick(e, href)}
                      >
                        <td className={styles.stickyRank}>
                          <RankCell row={row} />
                        </td>
                        <td className={`${styles.stickyModel} ${styles.alignLeft}`}>
                          {href ? (
                            <Link href={href} className={styles.modelName}>
                              {row.name}
                            </Link>
                          ) : (
                            <span className={styles.modelName}>{row.name}</span>
                          )}
                          <span className={styles.modelMeta}>{metaLine(row)}</span>
                        </td>
                        <td className={`${styles.stickyDrs} ${styles.alignLeft}`}>
                          <DrsScore row={row} />
                        </td>
                        {PERFORMANCE.map((m, i) => (
                          <td key={m.key} className={`${styles.num} ${i === 0 ? styles.groupStart : ""}`}>
                            {metricValue(row, m.key)}
                          </td>
                        ))}
                        {TRUST.map((m, i) => (
                          <td key={m.key} className={`${styles.num} ${i === 0 ? styles.groupStart : ""}`}>
                            {metricValue(row, m.key)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              ))
            )}
          </table>
        </div>

        {/* CARD LIST (phones) */}
        <ul className={styles.cardList}>
          {displayed.length === 0 ? (
            <li className={styles.emptyCard}>{emptyText}</li>
          ) : (
            groups.map((group) => (
              <li key={`cards-${viewMode}-${group.date}`} className={styles.cardGroup}>
                <h3 className={styles.cardDateHeading}>
                  <span className={styles.dateLabel}>{dateHeading(group.date)}</span>
                  <span className={styles.dateCount}>{groupCount(group.date)}</span>
                </h3>
                <ul className={styles.cardGroupList}>
                  {group.rows.map((row) => {
                    const href = modelHref(row);
                    const body = (
                      <>
                        <div className={styles.cardTop}>
                          <div className={styles.cardIdentity}>
                            <span className={styles.cardName}>{row.name}</span>
                            <span className={styles.modelMeta}>
                              {metaLine(row)} · <RankCell row={row} />
                            </span>
                          </div>
                          <div className={styles.cardDrs}>
                            <span className={styles.cardMetricLabel}>DRS</span>
                            <DrsScore row={row} large />
                          </div>
                        </div>
                        <dl className={styles.cardMetrics}>
                          {(["accuracy", "safety", "latency"] as const).map((k) => (
                            <div key={k}>
                              <dt className={styles.cardMetricLabel}>{k[0].toUpperCase() + k.slice(1)}</dt>
                              <dd className={styles.cardMetricValue}>{metricValue(row, k)}</dd>
                            </div>
                          ))}
                        </dl>
                      </>
                    );
                    return (
                      <li key={`card-${rowKey(row)}`}>
                        {href ? (
                          <Link href={href} className={styles.card}>
                            {body}
                          </Link>
                        ) : (
                          <div className={styles.card}>{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))
          )}
        </ul>

        {totalItems > 0 && (
          <div className={styles.pagination}>
            <p className={styles.pageRange}>
              {startIndex + 1}–{endIndex} of {totalItems}
            </p>
            <div className={styles.pageControls}>
              <label className={styles.pageSize}>
                <span className="sr-only">Rows per page</span>
                <select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
                  <option value={10}>10 rows</option>
                  <option value={25}>25 rows</option>
                  <option value={50}>50 rows</option>
                </select>
              </label>
              <nav className={styles.pageNav} aria-label="Table pages">
                <button type="button" className={styles.pageBtn} onClick={() => goTo(page - 1)} disabled={page === 1} aria-label="Previous page">
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                {pages.map((p, i) =>
                  p === "..." ? (
                    <span key={`gap-${i}`} className={styles.pageGap} aria-hidden="true">
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      type="button"
                      className={styles.pageBtn}
                      onClick={() => goTo(p)}
                      aria-current={p === page ? "page" : undefined}
                      aria-label={`Page ${p}`}
                    >
                      {p}
                    </button>
                  )
                )}
                <button type="button" className={styles.pageBtn} onClick={() => goTo(page + 1)} disabled={page === totalPages} aria-label="Next page">
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </nav>
            </div>
          </div>
        )}

        <div className={styles.cardFooter}>
          <p>
            {viewMode === "aggregated" ? filteredAggregated.length : filteredRuns.length} evaluated records from the OpenVals
            Performance & Trust validation suite.
          </p>
          <Link href="/methodology" className={styles.methodLink}>
            View methodology <ExternalLink size={12} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
