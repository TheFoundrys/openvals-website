/** Links and display text for models, shared by every page that shows one */

/** A model's own page. `id` is the AGGREGATED_MODELS id */
export const modelHref = (id: string) => `/models/${encodeURIComponent(id)}`;

/** The Models page, showing one provider only */
export const providerHref = (provider: string) => `/models?provider=${encodeURIComponent(provider)}`;

/** One name per lab: the tracker spells some of them several ways */
export function cleanProviderName(rawLab: string): string {
  if (!rawLab) return "Open Source";
  const l = rawLab.trim();
  if (l.includes("Alibaba") || l.toLowerCase().includes("qwen")) return "Alibaba";
  if (l.includes("Technology Innovation Institute") || l === "TII") return "TII";
  if (l.startsWith("Stability")) return "Stability AI";
  if (l.includes("Google Gemma") || l === "Google") return "Google";
  if (l.toLowerCase().includes("bigscience") || l.toLowerCase().includes("big science")) return "Big Science";
  if (l.toLowerCase().includes("open-source") || l.toLowerCase().includes("open source")) return "Open Source";
  return l;
}

/** "44836.20 ms" -> "44.8 s", "288.4 ms" -> "288 ms" */
export function formatLatency(raw: string): string {
  const ms = parseFloat(raw);
  if (!Number.isFinite(ms)) return raw || "—";
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}

/** "4.5b" -> "4.5B", "354.48m" -> "354M" */
export function formatParams(raw: string): string {
  const m = raw.trim().match(/^([a-z]*)([\d.]+)\s*([bm])$/i);
  if (!m) return raw.toUpperCase();
  const n = parseFloat(m[2]);
  const value = m[3].toLowerCase() === "m" ? String(Math.round(n)) : String(n);
  return `${m[1].toUpperCase()}${value}${m[3].toUpperCase()}`;
}
