import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Code2, ExternalLink, FileText, Link2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLdScript from "@/components/JsonLd";
import { DetailSkeleton } from "@/components/PageSkeleton";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import { formatLongDay, keyFromSegment, latestPapersDay, periodHref } from "../papersDates";
import { isArxivId, loadPaper } from "../papersSource";
import { authorHref } from "../papersLinks";
import styles from "../papers.module.css";

export const revalidate = 3600;

type Params = { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string | string[] }> };

/** /papers/2612.02900 — one arXiv paper, all data from arXiv */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const paper = await loadPaper(id).catch(() => null);
  if (!paper) return {};
  const description = (paper.abstract ?? paper.title).slice(0, 300);
  return createPageMetadata({ title: paper.title, description, path: `/papers/${id}`, type: "article" });
}

export default async function PaperPage({ params, searchParams }: Params) {
  const { id } = await params;
  // The Daily Papers day this was opened from, for the back link
  const { from } = await searchParams;
  const day = typeof from === "string" ? keyFromSegment(from, "day") : null;
  const fromDay = day && day <= latestPapersDay() ? day : null;
  // Outside Suspense, so that a wrong address still answers 404
  if (!isArxivId(id)) notFound();

  return (
    <Suspense fallback={<DetailSkeleton label="paper" side />}>
      <Paper id={id} fromDay={fromDay} />
    </Suspense>
  );
}

/** Waits for arXiv, which can take a few seconds */
async function Paper({ id, fromDay }: { id: string; fromDay: string | null }) {
  const paper = await loadPaper(id);
  if (!paper) notFound();

  const submitted = paper.publishedAt.slice(0, 10);
  const revised = paper.updatedAt?.slice(0, 10) ?? null;

  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Daily Papers", path: "/papers" },
      { name: paper.title, path: `/papers/${id}` },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "ScholarlyArticle",
      headline: paper.title,
      name: paper.title,
      url: absoluteUrl(`/papers/${id}`),
      sameAs: paper.arxivUrl,
      ...(paper.abstract ? { abstract: paper.abstract } : {}),
      datePublished: submitted,
      ...(revised ? { dateModified: revised } : {}),
      author: paper.authors.map((name) => ({ "@type": "Person", name })),
      ...(paper.doi ? { identifier: `https://doi.org/${paper.doi}` } : {}),
    },
  ];

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <Header />
      <main className={styles.pageWrapper}>
        <div className={`${styles.container} ${styles.paperContainer}`}>
          <Link href={fromDay ? periodHref(fromDay, "day") : "/papers"} className={styles.paperBack}>
            <ArrowLeft size={14} aria-hidden="true" /> Daily Papers{fromDay ? ` · ${formatLongDay(fromDay)}` : ""}
          </Link>

          <h1 className={styles.paperTitle}>{paper.title}</h1>

          <p className={styles.paperMeta}>
            <span>Submitted on {formatLongDay(submitted)}</span>
            {revised && (
              <span>
                Last revised {formatLongDay(revised)}
                {paper.version ? ` (${paper.version})` : ""}
              </span>
            )}
            {paper.primaryCategory && <span className={styles.sourceChip}>{paper.primaryCategory}</span>}
          </p>

          {paper.authors.length > 0 && (
            <p className={styles.paperAuthors}>
              <span className={styles.paperAuthorsLabel}>Authors:</span>{" "}
              {paper.authors.map((a, i) => (
                <span key={`${a}-${i}`}>
                  {i > 0 && ", "}
                  <Link href={authorHref(a)} className={styles.paperAuthorLink}>
                    {a}
                  </Link>
                </span>
              ))}
            </p>
          )}

          <div className={styles.paperLayout}>
            <article className={styles.paperMain}>
              <div className={styles.paperActions}>
                <a href={paper.arxivUrl} target="_blank" rel="noopener noreferrer" className={styles.paperAction}>
                  <ExternalLink size={14} aria-hidden="true" /> View arXiv page
                </a>
                <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer" className={styles.paperAction}>
                  <FileText size={14} aria-hidden="true" /> View PDF
                </a>
                <a href={paper.htmlUrl} target="_blank" rel="noopener noreferrer" className={styles.paperAction}>
                  <Code2 size={14} aria-hidden="true" /> HTML
                </a>
                {paper.doi && (
                  <a
                    href={`https://doi.org/${paper.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.paperAction}
                  >
                    <Link2 size={14} aria-hidden="true" /> DOI
                  </a>
                )}
              </div>

              {paper.abstract && (
                <section>
                  <h2 className={styles.paperSectionTitle}>Abstract</h2>
                  <p className={styles.paperText}>{paper.abstract}</p>
                </section>
              )}

              {paper.comment && (
                <section>
                  <h2 className={styles.paperSectionTitle}>Comments</h2>
                  <p className={styles.paperText}>{paper.comment}</p>
                </section>
              )}

              {paper.journalRef && (
                <section>
                  <h2 className={styles.paperSectionTitle}>Journal reference</h2>
                  <p className={styles.paperText}>{paper.journalRef}</p>
                </section>
              )}
            </article>

            <aside className={styles.paperSide} aria-label="About this paper">
              {paper.topics.length > 0 && (
                <section className={styles.paperSideBox}>
                  <h2 className={styles.paperSectionTitle}>OpenVals topics</h2>
                  <div className={styles.paperKeywords}>
                    {paper.topics.map((t) => (
                      <span key={t} className={styles.topicChip}>
                        {t}
                      </span>
                    ))}
                  </div>
                </section>
              )}
              <section className={styles.paperSideBox}>
                <h2 className={styles.paperSectionTitle}>arXiv categories</h2>
                <div className={styles.paperKeywords}>
                  {paper.categories.map((c) => (
                    <span key={c} className={styles.cardTag}>
                      {c}
                    </span>
                  ))}
                </div>
              </section>
              <section className={styles.paperSideBox}>
                <h2 className={styles.paperSectionTitle}>Cite as</h2>
                <p className={styles.paperText}>
                  <a href={paper.arxivUrl} target="_blank" rel="noopener noreferrer" className={styles.bylineName}>
                    arXiv:{paper.id}
                  </a>
                </p>
              </section>
              <p className={styles.paperSource}>Data from arXiv · updated live</p>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
