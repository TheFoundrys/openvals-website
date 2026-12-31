"use client";

import { useEffect, useState } from "react";

interface BlogAnalytics {
  pageViews?: number;
  uniqueVisitors?: number;
  ctaClicks?: number;
  conversionRate?: number;
  nextAction?: string;
}

/**
 * The team's statistics for one post, opened with ?stats=<STATS_SECRET>. The
 * server checks the secret and only then sends the numbers, so neither is ever
 * in the page itself.
 */
export default function BlogPerformanceDashboard({ slug }: { slug: string }) {
  const [isSyncing, setIsSyncing] = useState(false);
  const [secret, setSecret] = useState("");
  const [analytics, setAnalytics] = useState<BlogAnalytics | null>(null);

  useEffect(() => {
    const given = new URLSearchParams(window.location.search).get("stats");
    if (!given) return;
    fetch(`/api/blog/stats?slug=${encodeURIComponent(slug)}`, { headers: { Authorization: `Bearer ${given}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: BlogAnalytics | null) => {
        setSecret(given);
        setAnalytics(data);
      })
      .catch(() => {});
  }, [slug]);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/blog/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
        body: JSON.stringify({ slug }),
      });
      const data = await res.json();
      if (data.success) {
        alert('Successfully logged to Google Sheet!');
      } else {
        alert('Sync failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      alert('Sync error: ' + err);
    } finally {
      setIsSyncing(false);
    }
  };

  if (!analytics) return null;

  return (
    <div id="performance-dashboard" style={{ marginTop: "80px", padding: "32px", background: "rgba(0,0,0,0.03)", borderRadius: "24px", border: "1px solid var(--border)" }}>
      <h2 style={{ font: "var(--font-heading-medium)", marginBottom: "20px", color: "var(--accent)" }}>Post Performance (Internal)</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "20px" }}>
        <div>
          <div style={{ fontSize: "var(--font-size-body-small)", color: "var(--text-muted)", textTransform: "uppercase" }}>Views</div>
          <div style={{ fontSize: "var(--font-size-heading-medium)", fontWeight: 500 }}>{analytics.pageViews || 0}</div>
        </div>
        <div>
          <div style={{ fontSize: "var(--font-size-body-small)", color: "var(--text-muted)", textTransform: "uppercase" }}>Visitors</div>
          <div style={{ fontSize: "var(--font-size-heading-medium)", fontWeight: 500 }}>{analytics.uniqueVisitors || 0}</div>
        </div>
        <div>
          <div style={{ fontSize: "var(--font-size-body-small)", color: "var(--text-muted)", textTransform: "uppercase" }}>CTA Clicks</div>
          <div style={{ fontSize: "var(--font-size-heading-medium)", fontWeight: 500 }}>{analytics.ctaClicks || 0}</div>
        </div>
        <div>
          <div style={{ fontSize: "var(--font-size-body-small)", color: "var(--text-muted)", textTransform: "uppercase" }}>Conv. Rate</div>
          <div style={{ fontSize: "var(--font-size-heading-medium)", fontWeight: 500 }}>{analytics.conversionRate || 0}%</div>
        </div>
      </div>
      <div style={{ marginTop: "24px", borderTop: "1px solid rgba(0,0,0,0.1)", paddingTop: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: "var(--font-size-body-small)", color: "var(--text-muted)", textTransform: "uppercase" }}>Next Action</div>
          <div style={{ fontSize: "var(--font-size-body-large)", fontWeight: 500 }}>{analytics.nextAction || "None"}</div>
        </div>
        <button 
          onClick={handleSync}
          disabled={isSyncing}
          style={{ 
            background: "var(--accent-fill)", 
            color: "#fff", 
            border: "none", 
            padding: "8px 16px", 
            borderRadius: "8px", 
            cursor: isSyncing ? "not-allowed" : "pointer", 
            fontWeight: 500, 
            fontSize: "var(--font-size-body-medium)",
            opacity: isSyncing ? 0.7 : 1
          }}
        >
          {isSyncing ? 'Syncing...' : 'Log to Google Sheet'}
        </button>
      </div>
    </div>
  );
}
