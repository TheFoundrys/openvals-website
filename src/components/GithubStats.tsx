"use client";

import { useEffect, useState } from "react";
import { GitFork, Star } from "lucide-react";
import type { RepoStats } from "@/lib/githubRepo";
import styles from "./GithubStats.module.css";

const REFRESH_MS = 60_000;

/** Stars and forks, refreshed every minute while the tab is in view */
export function useGithubStats(): RepoStats {
  const [stats, setStats] = useState<RepoStats>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/github");
        const next: RepoStats = res.ok ? await res.json() : null;
        // Keep the last known counts when a refresh fails
        if (active && next) setStats(next);
      } catch {
        // Offline: try again on the next tick
      }
    };
    void load();
    const timer = setInterval(load, REFRESH_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, []);

  return stats;
}

/** 1234 -> "1.2k" */
function compact(n: number): string {
  return n < 1000 ? String(n) : `${(Math.floor(n / 100) / 10).toFixed(1).replace(/\.0$/, "")}k`;
}

export function githubLabel(stats: RepoStats): string {
  if (!stats) return "OpenVals on GitHub";
  const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  return `OpenVals on GitHub: ${count(stats.stars, "star")}, ${count(stats.forks, "fork")}`;
}

/** The counts inside a GitHub button; the button's own label reads them out */
export default function GithubStats({ stats }: { stats: RepoStats }) {
  if (!stats) return null;
  return (
    <span className={styles.stats} aria-hidden="true">
      <span className={styles.stat}>
        <Star size={14} />
        {compact(stats.stars)}
      </span>
      <span className={styles.stat}>
        <GitFork size={14} />
        {compact(stats.forks)}
      </span>
    </span>
  );
}
