/**
 * OpenVals topics for Daily Papers. The same word lists build the arXiv query
 * (title search, see papersSource.ts) and label each paper with its topics,
 * so what arXiv returns and what the topic chips show always agree.
 *
 * A term matches a title word that starts with it ("benchmark" also matches
 * "benchmarks", "benchmarking"). Edit the lists to widen or narrow the feed.
 */

export const OPENVALS_TOPICS = [
  {
    label: "Evaluation",
    terms: ["benchmark", "evaluation", "evaluating", "evaluate", "leaderboard", "LLM-as-a-judge", "judge"],
  },
  {
    label: "Safety",
    terms: ["safety", "alignment", "misalignment", "harmful", "refusal", "reward hacking", "deception", "deceptive", "sycophancy", "scheming", "oversight"],
  },
  {
    label: "Red teaming",
    terms: ["red teaming", "red-teaming", "jailbreak", "prompt injection", "adversarial", "backdoor", "poisoning", "guardrail", "vulnerability", "attack"],
  },
  {
    label: "Hallucination",
    terms: ["hallucination", "hallucinate", "factuality", "faithfulness", "misinformation", "fact-checking"],
  },
  {
    label: "Reliability",
    terms: ["reliability", "reliable", "trustworthy", "trustworthiness", "calibration", "uncertainty", "robustness"],
  },
  {
    label: "Privacy & fairness",
    terms: ["privacy", "fairness", "bias", "unlearning", "memorization", "watermark"],
  },
  {
    label: "Governance",
    terms: ["governance", "regulation", "compliance", "audit", "auditing", "accountability"],
  },
] as const;

export type OpenValsTopic = (typeof OPENVALS_TOPICS)[number]["label"];

/** arXiv categories searched: AI, language, ML, security, computers & society */
export const ARXIV_CATEGORIES = ["cs.AI", "cs.CL", "cs.LG", "cs.CR", "cs.CY"] as const;

const escapeRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** "red teaming" also matches "red-teaming"; each term may take a suffix */
const termRx = (term: string) =>
  new RegExp(`\\b${escapeRx(term).replace(/[- ]/g, "[- ]?")}\\w*`, "i");

const TOPIC_RX = OPENVALS_TOPICS.map((t) => ({ label: t.label as OpenValsTopic, rx: t.terms.map(termRx) }));

/** OpenVals topics a title matches, in OPENVALS_TOPICS order */
export function openValsTopics(title: string): OpenValsTopic[] {
  return TOPIC_RX.filter((t) => t.rx.some((r) => r.test(title))).map((t) => t.label);
}

/** `ti:` clauses for every term, OR-ed, for arXiv's search_query */
export function arxivTitleQuery(): string {
  const terms = Array.from(new Set(OPENVALS_TOPICS.flatMap((t) => t.terms as readonly string[])));
  return terms.map((t) => (/[\s-]/.test(t) ? `ti:"${t.replace(/-/g, " ")}"` : `ti:${t}`)).join(" OR ");
}
