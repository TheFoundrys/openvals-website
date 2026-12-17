/**
 * arXiv's eight fields and the archives each one lists (arxiv.org, home page).
 * Daily Papers loads every archive's daily listing, so it covers all of arXiv,
 * not only Computer Science. Physics is thirteen archives; the other fields
 * are one archive each.
 *
 * A subject code starts with its archive: "cs.CL" → cs, "cond-mat.str-el" →
 * cond-mat, "hep-th" → hep-th.
 */

export const ARXIV_FIELDS = [
  { code: "cs", name: "Computer Science", archives: ["cs"] },
  { code: "math", name: "Mathematics", archives: ["math"] },
  {
    code: "physics",
    name: "Physics",
    archives: [
      "astro-ph",
      "cond-mat",
      "gr-qc",
      "hep-ex",
      "hep-lat",
      "hep-ph",
      "hep-th",
      "math-ph",
      "nlin",
      "nucl-ex",
      "nucl-th",
      "physics",
      "quant-ph",
    ],
  },
  { code: "stat", name: "Statistics", archives: ["stat"] },
  { code: "eess", name: "Electrical Engineering", archives: ["eess"] },
  { code: "q-bio", name: "Quantitative Biology", archives: ["q-bio"] },
  { code: "q-fin", name: "Quantitative Finance", archives: ["q-fin"] },
  { code: "econ", name: "Economics", archives: ["econ"] },
] as const;

export type FieldCode = (typeof ARXIV_FIELDS)[number]["code"];

/** Every archive, Computer Science first (its listing also tells whether a day is announced yet) */
export const ARXIV_ARCHIVES: string[] = ARXIV_FIELDS.flatMap((f) => [...f.archives]);

const FIELD_OF_ARCHIVE = new Map<string, FieldCode>(
  ARXIV_FIELDS.flatMap((f) => f.archives.map((a) => [a, f.code] as const)),
);

export const isFieldCode = (s: string): s is FieldCode => ARXIV_FIELDS.some((f) => f.code === s);

/** "cond-mat.str-el" → "physics"; null for a code arXiv doesn't list */
export function fieldOfSubject(code: string): FieldCode | null {
  return FIELD_OF_ARCHIVE.get(code.split(".")[0]) ?? null;
}
