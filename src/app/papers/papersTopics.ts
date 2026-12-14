/**
 * OpenVals topics for Daily Papers. The same word lists build the arXiv query
 * (see papersSource.ts) and label each paper with its topics, so what arXiv
 * returns and what the topic chips show always agree.
 *
 * `terms` are searched in the title (arXiv's ti: field). Broad words such as
 * "evaluation" appear in nearly every abstract, so only the specific phrases
 * in `abstractTerms` are also searched in the abstract (abs:).
 *
 * A term matches a word that starts with it ("benchmark" also matches
 * "benchmarks", "benchmarking"). Edit the lists to widen or narrow the feed.
 *
 * The labels here and the codes in ARXIV_SUBJECTS are also the Daily Papers
 * form's choices, and the backend rejects any value it doesn't know (HTTP 400).
 * Adding, renaming or removing a topic or subject needs the same change in the
 * Playground API in the same release. Editing `terms` alone needs none.
 */

export const OPENVALS_TOPICS = [
  {
    label: "Evaluation",
    terms: ["benchmark", "evaluation", "evaluating", "evaluate", "leaderboard", "LLM-as-a-judge", "judge"],
    abstractTerms: ["LLM-as-a-judge", "benchmark contamination"],
  },
  {
    label: "Safety",
    terms: ["safety", "alignment", "misalignment", "harmful", "refusal", "reward hacking", "deception", "deceptive", "sycophancy", "scheming", "oversight"],
    abstractTerms: ["AI safety", "reward hacking", "sycophancy", "deceptive alignment", "scheming"],
  },
  {
    label: "Red teaming",
    terms: ["red teaming", "red-teaming", "jailbreak", "prompt injection", "adversarial", "backdoor", "poisoning", "guardrail", "vulnerability", "attack"],
    abstractTerms: ["red teaming", "jailbreak", "prompt injection", "backdoor attack", "data poisoning"],
  },
  {
    label: "Hallucination",
    terms: ["hallucination", "hallucinate", "factuality", "faithfulness", "misinformation", "fact-checking"],
    abstractTerms: ["hallucination", "factual consistency"],
  },
  {
    label: "Reliability",
    terms: ["reliability", "reliable", "trustworthy", "trustworthiness", "calibration", "uncertainty", "robustness"],
    abstractTerms: ["uncertainty quantification", "calibration error"],
  },
  {
    label: "Privacy & fairness",
    terms: ["privacy", "fairness", "bias", "unlearning", "memorization", "watermark"],
    abstractTerms: ["machine unlearning", "membership inference", "differential privacy"],
  },
  {
    label: "Governance",
    terms: ["governance", "regulation", "compliance", "audit", "auditing", "accountability"],
    abstractTerms: ["AI governance", "EU AI Act", "AI audit"],
  },
] as const;

export type OpenValsTopic = (typeof OPENVALS_TOPICS)[number]["label"];

/** arXiv subject classes searched, with arXiv's own names (arxiv.org/category_taxonomy) */
export const ARXIV_SUBJECTS = [
  { code: "cs.AI", name: "Artificial Intelligence" },
  { code: "cs.CL", name: "Computation and Language" },
  { code: "cs.LG", name: "Machine Learning" },
  { code: "cs.CR", name: "Cryptography and Security" },
  { code: "cs.CY", name: "Computers and Society" },
] as const;

export const ARXIV_CATEGORIES = ARXIV_SUBJECTS.map((s) => s.code);

const escapeRx = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** "red teaming" also matches "red-teaming"; each term may take a suffix */
const termRx = (term: string) =>
  new RegExp(`\\b${escapeRx(term).replace(/[- ]/g, "[- ]?")}\\w*`, "i");

const TOPIC_RX = OPENVALS_TOPICS.map((t) => ({
  label: t.label as OpenValsTopic,
  title: t.terms.map(termRx),
  abstract: t.abstractTerms.map(termRx),
}));

/** OpenVals topics a paper matches, in OPENVALS_TOPICS order */
export function openValsTopics(title: string, abstract = ""): OpenValsTopic[] {
  return TOPIC_RX.filter((t) => t.title.some((r) => r.test(title)) || t.abstract.some((r) => r.test(abstract))).map(
    (t) => t.label,
  );
}

const field = (prefix: "ti" | "abs", t: string) =>
  /[\s-]/.test(t) ? `${prefix}:"${t.replace(/-/g, " ")}"` : `${prefix}:${t}`;

/** `ti:` clauses for every term and `abs:` for abstract terms, OR-ed, for arXiv's search_query */
export function arxivTopicQuery(): string {
  const titles = Array.from(new Set(OPENVALS_TOPICS.flatMap((t) => t.terms as readonly string[])));
  const abstracts = Array.from(new Set(OPENVALS_TOPICS.flatMap((t) => t.abstractTerms as readonly string[])));
  return [...titles.map((t) => field("ti", t)), ...abstracts.map((t) => field("abs", t))].join(" OR ");
}
