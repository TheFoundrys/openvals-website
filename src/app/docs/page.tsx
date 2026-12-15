"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp, List, Route, Search, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { LINES, MAP_HEIGHT, MAP_WIDTH, routePath, type Line, type Stop } from "./docsMap";
import styles from "./docs.module.css";

const lineColor = (line: Line) => ({ "--line": line.color, "--ink": line.ink }) as CSSProperties;

export default function DocsPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  /** The line picked in the key, and the one under the pointer */
  const [picked, setPicked] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  /** Small screens always get the list: the map needs the width */
  const [view, setView] = useState<"map" | "list">("map");

  const q = query.trim().toLowerCase();
  const matches = (line: Line, stop: Stop) =>
    (!picked || picked === line.id) &&
    (!q || `${stop.title} ${stop.description} ${line.name}`.toLowerCase().includes(q));
  const results = LINES.map((line) => ({ line, stops: line.stops.filter((s) => matches(line, s)) })).filter(
    (r) => r.stops.length > 0,
  );
  const total = results.reduce((n, r) => n + r.stops.length, 0);
  const isLit = (line: Line) => (hovered ? hovered === line.id : results.some((r) => r.line === line));

  const reset = () => {
    setQuery("");
    setPicked(null);
  };

  return (
    <>
      <Header />
      <main className={styles.page} data-view={view}>
        <div className={styles.shell}>
          <div className={styles.hero}>
            <div>
              <h1 className={styles.title}>Documentation</h1>
              <p className={styles.lead}>Every guide is a stop on the map. Follow a colour, or search for where you want to go.</p>
            </div>

            <form
              className={styles.search}
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (q && results[0]) router.push(results[0].stops[0].href);
              }}
            >
              <Search size={18} aria-hidden="true" />
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Search the docs"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search the docs"
              />
              {query && (
                <button type="button" className={styles.clear} onClick={() => setQuery("")} aria-label="Clear search">
                  <X size={16} aria-hidden="true" />
                </button>
              )}
              <button type="submit" className={styles.go} aria-label="Open the first result">
                <ArrowUp size={16} aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className={styles.controls}>
            <div className={styles.key} role="group" aria-label="Show one line">
              {LINES.map((line) => (
                <button
                  key={line.id}
                  type="button"
                  className={styles.keyItem}
                  style={lineColor(line)}
                  aria-pressed={picked === line.id}
                  onClick={() => setPicked(picked === line.id ? null : line.id)}
                  onMouseEnter={() => setHovered(line.id)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <span className={styles.keyLine} aria-hidden="true" />
                  {line.name}
                </button>
              ))}
            </div>
            <div className={styles.views} role="group" aria-label="View">
              <button type="button" aria-pressed={view === "map"} onClick={() => setView("map")}>
                <Route size={15} aria-hidden="true" /> Map
              </button>
              <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
                <List size={15} aria-hidden="true" /> List
              </button>
            </div>
          </div>

          <p className={styles.status} role="status">
            {q ? (total ? `${total} ${total === 1 ? "stop" : "stops"} for “${query.trim()}”` : `No stops for “${query.trim()}”.`) : ""}
            {total === 0 && (
              <button type="button" className={styles.reset} onClick={reset}>
                Show the whole map
              </button>
            )}
          </p>

          {/* ── Map (wide screens) ── */}
          <div className={styles.map} style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}>
            <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className={styles.tracks} aria-hidden="true">
              {LINES.map((line, i) => {
                const d = routePath(line.route);
                return (
                  <g key={line.id} className={styles.track} data-dim={!isLit(line) || undefined}>
                    {/* The gap that makes crossing lines pass over each other */}
                    <path d={d} className={styles.casing} />
                    <path
                      d={d}
                      pathLength={1}
                      className={styles.rail}
                      style={{ stroke: line.color, animationDelay: `${i * 90}ms` }}
                    />
                    <rect x={-20} y={-3} width={40} height={6} rx={3} className={styles.train}>
                      <animateMotion dur={`${line.trip}s`} begin={`-${i * 4 + 9}s`} repeatCount="indefinite" rotate="auto" path={d} />
                    </rect>
                  </g>
                );
              })}
            </svg>

            {LINES.map((line) => (
              <ul key={line.id} className={styles.stops} style={lineColor(line)} aria-label={line.name}>
                {line.stops.map((stop) => {
                  const [x, y] = stop.at;
                  return (
                    <li
                      key={stop.id}
                      className={styles.stop}
                      style={{ left: `${(x / MAP_WIDTH) * 100}%`, top: `${(y / MAP_HEIGHT) * 100}%` }}
                      data-label={stop.label}
                      data-edge={x < 130 ? "left" : x > MAP_WIDTH - 130 ? "right" : undefined}
                      data-first={stop.id === "welcome" || undefined}
                      data-dim={!matches(line, stop) || (hovered !== null && hovered !== line.id) || undefined}
                    >
                      <Link href={stop.href} className={styles.stopLink}>
                        <span className={styles.dot} aria-hidden="true" />
                        <span className={styles.card}>
                          <span className={styles.stopTitle}>{stop.title}</span>
                          <span className={styles.stopText}>{stop.description}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>

          {/* ── List (small screens, or by choice) ── */}
          <div className={styles.list}>
            {results.map(({ line, stops }) => (
              <section key={line.id} className={styles.route} style={lineColor(line)}>
                <h2 className={styles.routeName}>{line.name}</h2>
                <ul className={styles.routeStops}>
                  {stops.map((stop) => (
                    <li key={stop.id}>
                      <Link href={stop.href} className={styles.routeStop}>
                        <span className={styles.stopTitle}>{stop.title}</span>
                        <span className={styles.routeText}>{stop.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
