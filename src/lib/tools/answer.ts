import { readQuery } from "./query";

/* A short answer from WolframAlpha for the free Tools page.

   Their terms: never cache an answer, credit it as "Computed by Wolfram|Alpha"
   with a link to its result page, and show it apart from other results. The free
   plan is for non-commercial use, 2,000 calls a month, so this stays out of the
   paid API and is off unless WOLFRAM_APP_ID is set. */

export type Answer = { text: string; url: string };

const TIMEOUT_MS = 8000;

/** Searches that ask for a fact or a calculation. Others don't use up a call */
const QUESTION = [
  /^(what|how|when|who|where|which|is|are|does|convert|solve|calculate|compute|integrate|differentiate|derivative|integral|factor|simplify|plot)\b/i,
  /\b(population|distance|capital|height|weight|age|area|temperature|speed|gdp|currency|time|weather|calories|atomic|boiling|melting|sunrise|sunset|square root|percent)\b.*\b(of|in|to|from|for|between)\b/i,
  /\d\s*(?:[-+*/^=%×÷]|\b(?:in|to)\b)/i,
];

export function asksQuestion(input: string): boolean {
  const { kind, text } = readQuery(input);
  return kind === "words" && QUESTION.some((pattern) => pattern.test(text));
}

export async function loadAnswer(input: string): Promise<Answer | null> {
  const appId = process.env.WOLFRAM_APP_ID?.trim();
  if (!appId || !asksQuestion(input)) return null;
  const query = input.trim();
  try {
    const params = new URLSearchParams({ appid: appId, i: query, units: "metric" });
    const response = await fetch(`https://api.wolframalpha.com/v1/result?${params}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    // 501: it has no short answer
    if (response.status === 501) return null;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    // "80.47 km  (kilometers)" → "80.47 km"
    const text = (await response.text()).trim().replace(/\s{2,}\([^()]*\)$/, "").replace(/\s+/g, " ");
    return text ? { text, url: `https://www.wolframalpha.com/input?i=${encodeURIComponent(query)}` } : null;
  } catch (error) {
    // Only the message: the address of the request contains the key
    console.error("Tools search: WolframAlpha failed:", error instanceof Error ? error.message : "unknown error");
    return null;
  }
}
