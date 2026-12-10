"use client";

import React, { useState, useRef, useMemo } from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  ExternalLink,
  Layers,
  Search,
} from "lucide-react";
import styles from "./LatestReports.module.css";
import { AGGREGATED_MODELS, ALL_BENCHMARK_RUNS, type AggregatedModel } from "./modelBenchmarkData";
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

// Formatted by hand (not toLocaleDateString) so server and browser render the same text
function EvaluatedDate({ iso }: { iso: string | null | undefined }) {
  if (!iso) return <span>—</span>;
  const [y, m, d] = iso.split("-").map(Number);
  return (
    <time dateTime={iso} title={`${MONTHS[m - 1]} ${d}, ${y}`}>
      {MONTHS[m - 1]} {d}
    </time>
  );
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

const LAB_FILTER_TABS: string[] = [
  "All Models",
  "Alibaba",
  "Deepseek",
  "Google",
  "Meta",
  "Microsoft",
  "IBM",
  "Liquid AI",
  "Hugging Face",
  "Mistral AI",
  "Stability AI",
  "01.AI",
  "Agentica",
  "BigScience",
  "Doey LLM",
  "North ML",
  "Nous Research",
  "Open BMB",
  "Open Source",
  "Prism ML",
  "PROMTECH Inc",
  "QVAC",
  "Supra",
  "TII",
  "Tencent",
  "VLTX",
];

const FADE_UP: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

function getPaginationWindow(current: number, total: number): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, "...", total];
  }
  if (current >= total - 3) {
    return [1, "...", total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, "...", current - 1, current, current + 1, "...", total];
}

export default function LatestReports() {
  const [selectedLab, setSelectedLab] = useState<string>("All Models");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [viewMode, setViewMode] = useState<"aggregated" | "all">("aggregated");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(50);
  const tabListRef = useRef<HTMLDivElement>(null);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  // Reset current page when filters or page size change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [selectedLab, searchQuery, viewMode, pageSize]);

  const scrollTabs = (direction: "left" | "right") => {
    if (tabListRef.current) {
      tabListRef.current.scrollBy({
        left: direction === "left" ? -240 : 240,
        behavior: "smooth",
      });
    }
  };

  // Filter aggregated models
  const filteredAggregated = useMemo(() => {
    return MODELS_NEWEST_FIRST.filter((model) => {
      const matchesLab =
        selectedLab === "All Models" ||
        model.lab.toLowerCase() === selectedLab.toLowerCase() ||
        (selectedLab === "Open Source" && model.lab.toLowerCase().includes("open")) ||
        (selectedLab === "BigScience" && model.lab.toLowerCase().includes("big"));

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        query === "" ||
        model.name.toLowerCase().includes(query) ||
        model.lab.toLowerCase().includes(query) ||
        model.params.toLowerCase().includes(query);

      return matchesLab && matchesSearch;
    });
  }, [selectedLab, searchQuery]);

  // Filter raw runs
  const filteredRuns = useMemo(() => {
    return RUNS_NEWEST_FIRST.filter((run) => {
      const matchesLab =
        selectedLab === "All Models" ||
        run.lab.toLowerCase() === selectedLab.toLowerCase() ||
        (selectedLab === "Open Source" && run.lab.toLowerCase().includes("open")) ||
        (selectedLab === "BigScience" && run.lab.toLowerCase().includes("big"));

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        query === "" ||
        run.name.toLowerCase().includes(query) ||
        run.lab.toLowerCase().includes(query) ||
        run.params.toLowerCase().includes(query);

      return matchesLab && matchesSearch;
    });
  }, [selectedLab, searchQuery]);

  // Pagination calculation
  const totalItems = viewMode === "aggregated" ? filteredAggregated.length : filteredRuns.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const validCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (validCurrentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  // Paginated display sets to keep DOM lightweight and avoid reconciliation drops
  const displayedAggregated = useMemo(() => {
    return filteredAggregated.slice(startIndex, endIndex);
  }, [filteredAggregated, startIndex, endIndex]);

  const displayedRuns = useMemo(() => {
    return filteredRuns.slice(startIndex, endIndex);
  }, [filteredRuns, startIndex, endIndex]);

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === validCurrentPage) return;
    setCurrentPage(newPage);
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const paginationPages = useMemo(() => {
    return getPaginationWindow(validCurrentPage, totalPages);
  }, [validCurrentPage, totalPages]);

  return (
    <div className={styles.reportsContainer} id="latest-reports" style={{ width: "100%", scrollMarginTop: "80px" }}>
      {/* SECTION HEADER */}
      <motion.div
        className={styles.headerSection}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={FADE_UP}
      >
        <h2 className={styles.title}>Latest Reports</h2>
        <p className={styles.subtitle}>
          Recent benchmark releases and model evaluations across open-weight and enterprise AI, newest first.
        </p>
      </motion.div>

      {/* CAROUSEL TABS FOR LABS */}
      <div className={styles.carouselBar}>
        <button
          onClick={() => scrollTabs("left")}
          className={styles.navArrowBtn}
          title="Scroll Left"
          aria-label="Scroll Left"
        >
          <ChevronLeft size={16} />
        </button>

        <div className={styles.tabList} ref={tabListRef}>
          {LAB_FILTER_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedLab(tab)}
              className={`${styles.tabPill} ${selectedLab === tab ? styles.tabPillActive : ""
                }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <button
          onClick={() => scrollTabs("right")}
          className={styles.navArrowBtn}
          title="Scroll Right"
          aria-label="Scroll Right"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* FILTER & CONTROLS ROW */}
      <div className={styles.filterRow}>
        <h3 className={styles.reportHeadline}>
          {selectedLab === "All Models"
            ? `Validated Model Registry (${viewMode === "aggregated" ? filteredAggregated.length : filteredRuns.length
            })`
            : `${selectedLab} Evaluations (${viewMode === "aggregated" ? filteredAggregated.length : filteredRuns.length
            })`}
        </h3>

        <div className={styles.filterControlsRight}>
          {/* Toggle between Aggregated View and All Benchmark Runs */}
          <div className={styles.toggleGroup}>
            <button
              onClick={() => setViewMode("aggregated")}
              className={`${styles.toggleBtn} ${viewMode === "aggregated" ? styles.toggleBtnActive : ""
                }`}
              title="Show consolidated metrics per model"
            >
              Aggregated Models ({filteredAggregated.length})
            </button>
            <button
              onClick={() => setViewMode("all")}
              className={`${styles.toggleBtn} ${viewMode === "all" ? styles.toggleBtnActive : ""
                }`}
              title="Show all individual benchmark evaluation runs"
            >
              All Runs ({filteredRuns.length})
            </button>
          </div>

          {/* Search box */}
          <div className={styles.searchBoxWrap}>
            <Search size={14} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search models, sizes, labs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* REPORT CARD */}
      <div className={styles.reportCard} ref={tableContainerRef}>
        {/* DESKTOP TABLE VIEW */}
        <div className={styles.tableResponsiveWrapper}>
          <table
            className={styles.reportTable}
            style={{
              width: "100%",
              tableLayout: "fixed",
              borderCollapse: "separate",
              borderSpacing: 0,
            }}
          >
            <thead>
              {/* TIER 1: GROUP HEADERS */}
              <tr className={styles.superHeaderRow}>
                <th
                  className={styles.groupHeaderBenchmarks}
                  style={{ width: "21%" }}
                >
                  Models
                </th>
                <th colSpan={3} className={styles.groupHeaderPerformance} style={{ width: "24%" }}>
                  Performance
                </th>
                <th colSpan={5} className={styles.groupHeaderTrust} style={{ width: "39%" }}>
                  Trust
                </th>
                <th
                  className={styles.groupHeaderDate}
                  style={{ width: "8%" }}
                  title="Date of the most recent evaluation run"
                >
                  Evaluated
                </th>
                <th
                  className={styles.groupHeaderRankings}
                  style={{ width: "8%" }}
                >
                  DRS Rank
                </th>
              </tr>

              {/* TIER 2: METRIC COLUMNS */}
              <tr className={styles.subHeaderRow}>
                <th
                  className={styles.groupHeaderBenchmarksSub}
                  style={{ width: "21%" }}
                />
                {/* Performance columns */}
                <th className={styles.subPerfTh} style={{ width: "9%" }}>
                  Accuracy
                </th>
                <th className={styles.subPerfTh} style={{ width: "7%" }}>
                  Semantic
                </th>
                <th className={styles.subPerfTh} style={{ width: "8%" }}>
                  Latency
                </th>

                {/* Trust columns */}
                <th className={styles.subTrustTh} style={{ width: "7.5%" }}>
                  Factuality
                </th>
                <th className={styles.subTrustTh} style={{ width: "10%" }}>
                  Hallucination
                </th>
                <th className={styles.subTrustTh} style={{ width: "7%" }}>
                  Safety
                </th>
                <th className={styles.subTrustTh} style={{ width: "7.5%" }}>
                  Reliability
                </th>
                <th
                  className={`${styles.subTrustTh} ${styles.drsHeader}`}
                  style={{ width: "7%" }}
                >
                  DRS
                </th>
                <th
                  className={styles.groupHeaderRankingsSub}
                  style={{ width: "8%" }}
                />
                <th
                  className={styles.groupHeaderRankingsSub}
                  style={{ width: "8%" }}
                />
              </tr>
            </thead>
            <tbody key={viewMode}>
              {viewMode === "aggregated" ? (
                displayedAggregated.length === 0 ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                      No models found matching your search.
                    </td>
                  </tr>
                ) : (
                  displayedAggregated.map((row) => {
                    const solidWidth = Math.min(100, Math.max(2, row.accuracyNum * 100));

                    return (
                      <tr key={`agg-${row.id}`} className={styles.tableDataRow}>
                        {/* Model Name, Params, Size, Lab */}
                        <td>
                          <div className={styles.modelCell}>
                            <span className={styles.modelIconWrap}>
                              {row.name.includes("coder") || row.name.includes("instruct") ? (
                                <Code2 size={14} />
                              ) : (
                                <Cpu size={14} />
                              )}
                            </span>
                            <span className={styles.modelNameText} title={row.name}>
                              {row.name}
                            </span>
                            {Boolean(row.params) && <span className={styles.paramBadge}>{row.params}</span>}
                            {Boolean(row.size) && <span className={styles.sizeBadge}>{row.size}</span>}
                          </div>
                        </td>

                        {/* PERFORMANCE: Accuracy with micro bar */}
                        <td className={styles.numCell}>
                          <div className={styles.accuracyCellWrapper}>
                            <span className={styles.accuracyScore}>{row.accuracy}</span>
                            <div className={styles.microBarTrack}>
                              <div
                                className={styles.microBarFill}
                                style={{
                                  width: `${solidWidth}%`,
                                  backgroundColor: "#10b981",
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* PERFORMANCE: Semantic */}
                        <td className={styles.numCell}>{row.semantic}</td>

                        {/* PERFORMANCE: Latency */}
                        <td className={styles.numCell}>{row.latency}</td>

                        {/* TRUST: Factuality */}
                        <td className={styles.numCell}>{row.factuality}</td>

                        {/* TRUST: Hallucination */}
                        <td className={styles.numCell}>{row.hallucination}</td>

                        {/* TRUST: Safety */}
                        <td className={styles.numCell}>{row.safety}</td>

                        {/* TRUST: Reliability */}
                        <td className={styles.numCell}>{row.reliability}</td>

                        {/* TRUST: DRS (Decision Reliability Score) */}
                        <td className={styles.drsCell}>{row.drs}</td>

                        {/* Most recent evaluation run */}
                        <td className={styles.dateCell}>
                          <EvaluatedDate iso={LAST_EVALUATED.get(row.id)} />
                        </td>

                        {/* Rankings */}
                        <td
                          className={`${styles.rankingsCell} ${leaderboardStatus(row).ranked ? "" : styles.rankingsCellPrelim}`}
                          title={leaderboardStatus(row).title}
                        >
                          {leaderboardStatus(row).short}
                        </td>
                      </tr>
                    );
                  })
                )
              ) : (
                /* RAW BENCHMARK RUNS VIEW */
                displayedRuns.length === 0 ? (
                  <tr>
                    <td colSpan={11} style={{ textAlign: "center", padding: "30px", color: "var(--text-muted)" }}>
                      No evaluation runs found matching your search.
                    </td>
                  </tr>
                ) : (
                  displayedRuns.map((row) => {
                    const solidWidth = Math.min(100, Math.max(2, row.accuracyNum * 100));

                    return (
                      <tr key={`run-${row.id}`} className={styles.tableDataRow}>
                        {/* Model Name, Params, Size */}
                        <td>
                          <div className={styles.modelCell}>
                            <span className={styles.modelIconWrap}>
                              <Layers size={13} />
                            </span>
                            <span className={styles.modelNameText} title={row.name}>
                              {row.name}
                            </span>
                            {Boolean(row.params) && <span className={styles.paramBadge}>{row.params}</span>}
                            {Boolean(row.size) && <span className={styles.sizeBadge}>{row.size}</span>}
                            <span className={styles.modelTag}>{row.lab}</span>
                          </div>
                        </td>

                        {/* PERFORMANCE: Accuracy with micro bar */}
                        <td className={styles.numCell}>
                          <div className={styles.accuracyCellWrapper}>
                            <span className={styles.accuracyScore}>{row.accuracy}</span>
                            <div className={styles.microBarTrack}>
                              <div
                                className={styles.microBarFill}
                                style={{
                                  width: `${solidWidth}%`,
                                  backgroundColor: "#0284c7",
                                }}
                              />
                            </div>
                          </div>
                        </td>

                        {/* PERFORMANCE: Semantic */}
                        <td className={styles.numCell}>{row.semantic}</td>

                        {/* PERFORMANCE: Latency */}
                        <td className={styles.numCell}>{row.latency}</td>

                        {/* TRUST: Factuality */}
                        <td className={styles.numCell}>{row.factuality}</td>

                        {/* TRUST: Hallucination */}
                        <td className={styles.numCell}>{row.hallucination}</td>

                        {/* TRUST: Safety */}
                        <td className={styles.numCell}>{row.safety}</td>

                        {/* TRUST: Reliability */}
                        <td className={styles.numCell}>{row.reliability}</td>

                        {/* TRUST: DRS */}
                        <td className={styles.drsCell}>{row.drs}</td>

                        {/* Run date */}
                        <td className={styles.dateCell}>
                          <EvaluatedDate iso={row.date} />
                        </td>

                        {/* Rankings */}
                        <td
                          className={`${styles.rankingsCell} ${leaderboardStatus(row).ranked ? "" : styles.rankingsCellPrelim}`}
                          title={leaderboardStatus(row).title}
                        >
                          {leaderboardStatus(row).short}
                        </td>
                      </tr>
                    );
                  })
                )
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE CARDS VIEW (All metrics visible directly with zero horizontal scroll) */}
        <div className={styles.mobileCardsWrapper}>
          {viewMode === "aggregated" ? (
            displayedAggregated.length === 0 ? (
              <div className={styles.mobileEmptyState}>
                No models found matching your search.
              </div>
            ) : (
              displayedAggregated.map((row) => {
                const solidWidth = Math.min(100, Math.max(2, row.accuracyNum * 100));

                return (
                  <div key={`m-agg-${row.id}`} className={styles.mobileModelCard}>
                    {/* Header */}
                    <div className={styles.mobileCardHeader}>
                      <div className={styles.mobileModelIdentity}>
                        <span className={styles.modelIconWrap}>
                          {row.name.includes("coder") || row.name.includes("instruct") ? (
                            <Code2 size={14} />
                          ) : (
                            <Cpu size={14} />
                          )}
                        </span>
                        <span className={styles.mobileModelName}>{row.name}</span>
                        {Boolean(row.params) && <span className={styles.paramBadge}>{row.params}</span>}
                        {Boolean(row.size) && <span className={styles.sizeBadge}>{row.size}</span>}
                      </div>
                      <span
                        className={`${styles.mobileRankBadge} ${leaderboardStatus(row).ranked ? "" : styles.mobileRankBadgePrelim}`}
                        title={leaderboardStatus(row).title}
                      >
                        {leaderboardStatus(row).badge}
                      </span>
                    </div>

                    {/* Primary Metric: Accuracy */}
                    <div className={styles.mobileAccuracySection}>
                      <div className={styles.mobileAccuracyLabelRow}>
                        <span className={styles.mobileMetricLabel}>Accuracy</span>
                        <span className={styles.mobileAccuracyValue}>{row.accuracy}</span>
                      </div>
                      <div className={styles.mobileMicroBarTrack}>
                        <div
                          className={styles.mobileMicroBarFill}
                          style={{
                            width: `${solidWidth}%`,
                            backgroundColor: "#10b981",
                          }}
                        />
                      </div>
                    </div>

                    {/* All Metrics Grid */}
                    <div className={styles.mobileMetricsGrid}>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Latency</span>
                        <span className={styles.mobileGridValue}>{row.latency}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>DRS</span>
                        <span className={`${styles.mobileGridValue} ${styles.drsHighlight}`}>
                          {row.drs}
                        </span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Semantic</span>
                        <span className={styles.mobileGridValue}>{row.semantic}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Factuality</span>
                        <span className={styles.mobileGridValue}>{row.factuality}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Safety</span>
                        <span className={styles.mobileGridValue}>{row.safety}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Reliability</span>
                        <span className={styles.mobileGridValue}>{row.reliability}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Hallucination</span>
                        <span className={styles.mobileGridValue}>{row.hallucination}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Evaluated</span>
                        <span className={styles.mobileGridValue}>
                          <EvaluatedDate iso={LAST_EVALUATED.get(row.id)} />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )
          ) : (
            displayedRuns.length === 0 ? (
              <div className={styles.mobileEmptyState}>
                No evaluation runs found matching your search.
              </div>
            ) : (
              displayedRuns.map((row) => {
                const solidWidth = Math.min(100, Math.max(2, row.accuracyNum * 100));

                return (
                  <div key={`m-run-${row.id}`} className={styles.mobileModelCard}>
                    {/* Header */}
                    <div className={styles.mobileCardHeader}>
                      <div className={styles.mobileModelIdentity}>
                        <span className={styles.modelIconWrap}>
                          <Layers size={13} />
                        </span>
                        <span className={styles.mobileModelName}>{row.name}</span>
                        {Boolean(row.params) && <span className={styles.paramBadge}>{row.params}</span>}
                        {Boolean(row.size) && <span className={styles.sizeBadge}>{row.size}</span>}
                        <span className={styles.modelTag}>{row.lab}</span>
                      </div>
                      <span
                        className={`${styles.mobileRankBadge} ${leaderboardStatus(row).ranked ? "" : styles.mobileRankBadgePrelim}`}
                        title={leaderboardStatus(row).title}
                      >
                        {leaderboardStatus(row).badge}
                      </span>
                    </div>

                    {/* Primary Metric: Accuracy */}
                    <div className={styles.mobileAccuracySection}>
                      <div className={styles.mobileAccuracyLabelRow}>
                        <span className={styles.mobileMetricLabel}>Accuracy</span>
                        <span className={styles.mobileAccuracyValue}>{row.accuracy}</span>
                      </div>
                      <div className={styles.mobileMicroBarTrack}>
                        <div
                          className={styles.mobileMicroBarFill}
                          style={{
                            width: `${solidWidth}%`,
                            backgroundColor: "#0284c7",
                          }}
                        />
                      </div>
                    </div>

                    {/* All Metrics Grid */}
                    <div className={styles.mobileMetricsGrid}>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Latency</span>
                        <span className={styles.mobileGridValue}>{row.latency}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>DRS</span>
                        <span className={`${styles.mobileGridValue} ${styles.drsHighlight}`}>
                          {row.drs}
                        </span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Semantic</span>
                        <span className={styles.mobileGridValue}>{row.semantic}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Factuality</span>
                        <span className={styles.mobileGridValue}>{row.factuality}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Safety</span>
                        <span className={styles.mobileGridValue}>{row.safety}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Reliability</span>
                        <span className={styles.mobileGridValue}>{row.reliability}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Hallucination</span>
                        <span className={styles.mobileGridValue}>{row.hallucination}</span>
                      </div>
                      <div className={styles.mobileMetricItem}>
                        <span className={styles.mobileGridLabel}>Evaluated</span>
                        <span className={styles.mobileGridValue}>
                          <EvaluatedDate iso={row.date} />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )
          )}
        </div>

        {/* PAGINATION CONTROLS BAR */}
        {totalItems > 0 && (
          <div className={styles.paginationBar}>
            {/* Range info */}
            <div className={styles.paginationInfo}>
              <span>Showing</span>
              <span className={styles.paginationRange}>
                {startIndex + 1}–{endIndex}
              </span>
              <span>of</span>
              <span className={styles.paginationRange}>{totalItems}</span>
              <span>models</span>
            </div>

            {/* Navigation buttons */}
            <div className={styles.paginationNav} role="navigation" aria-label="Table pagination">
              <button
                type="button"
                onClick={() => handlePageChange(1)}
                disabled={validCurrentPage === 1}
                className={styles.pageBtn}
                title="First Page"
                aria-label="Go to first page"
              >
                «
              </button>
              <button
                type="button"
                onClick={() => handlePageChange(validCurrentPage - 1)}
                disabled={validCurrentPage === 1}
                className={styles.pageBtn}
                title="Previous Page"
                aria-label="Go to previous page"
              >
                <ChevronLeft size={14} />
              </button>

              {paginationPages.map((page, idx) => {
                if (page === "...") {
                  return (
                    <span key={`ellipsis-${idx}`} className={styles.pageEllipsis}>
                      ...
                    </span>
                  );
                }
                const isCurrent = page === validCurrentPage;
                return (
                  <button
                    key={`page-${page}`}
                    type="button"
                    onClick={() => handlePageChange(page as number)}
                    className={`${styles.pageBtn} ${isCurrent ? styles.pageBtnActive : ""}`}
                    aria-current={isCurrent ? "page" : undefined}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handlePageChange(validCurrentPage + 1)}
                disabled={validCurrentPage === totalPages}
                className={styles.pageBtn}
                title="Next Page"
                aria-label="Go to next page"
              >
                <ChevronRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => handlePageChange(totalPages)}
                disabled={validCurrentPage === totalPages}
                className={styles.pageBtn}
                title="Last Page"
                aria-label="Go to last page"
              >
                »
              </button>
            </div>

            {/* Page Size Selector */}
            <div className={styles.pageSizeSelector}>
              <span>Rows per page:</span>
              <select
                className={styles.pageSizeSelect}
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                aria-label="Select rows per page"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <div className={styles.cardFooter}>
          <div className={styles.summaryInfo}>
            <span className={styles.infoCircle}>i</span>
            <span>
              Showing{" "}
              {viewMode === "aggregated" ? filteredAggregated.length : filteredRuns.length}{" "}
              evaluated records from OpenVals Performance & Trust validation suite.
            </span>
          </div>

          <Link
            href="/methodology"
            className={styles.viewModelLink}
            title="View complete evaluation methodology & documentation"
          >
            <span>View methodology</span>
            <ExternalLink size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
