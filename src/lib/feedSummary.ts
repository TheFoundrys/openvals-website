const FEED_SUMMARY_MAX = 300;

/** First one or two sentences, capped for an email preview */
export function shortSummary(text: string): string {
  const sentences = text.replace(/…$/, "").match(/[^.!?]+[.!?]+["”’)]?/g);
  let out = sentences ? sentences.slice(0, 2).join("").trim() : text.trim();
  if (out.length > FEED_SUMMARY_MAX) {
    const cut = out.slice(0, FEED_SUMMARY_MAX);
    out = `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:\s]+$/, "")}…`;
  }
  return out;
}
