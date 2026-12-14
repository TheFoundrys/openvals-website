import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLdScript from "@/components/JsonLd";
import SubscribeButton from "@/components/SubscribeDialog";
import { FOLLOW_AUTHORS_ENABLED } from "@/lib/blogSubscribe";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import { PaperCard } from "../../PapersBrowser";
import { cleanAuthorName, loadAuthorPapers } from "../../papersSource";
import { authorHref } from "../../papersLinks";
import styles from "../../papers.module.css";

export const revalidate = 3600;

type Params = { params: Promise<{ name: string }> };

async function authorFromParams(params: Params["params"]): Promise<string> {
  const { name } = await params;
  let decoded = name;
  try {
    decoded = decodeURIComponent(name);
  } catch {
    /* keep it as it is */
  }
  return cleanAuthorName(decoded);
}

/** /papers/authors/Jekaterina%20Novikova — an author's newest arXiv papers */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const name = await authorFromParams(params);
  if (!name) return {};
  return createPageMetadata({
    title: `${name} — papers on arXiv`,
    description: `The newest arXiv papers by ${name}, on OpenVals Daily Papers. Follow to get an email when ${name} posts a new paper.`,
    path: authorHref(name),
  });
}

export default async function AuthorPage({ params }: Params) {
  const name = await authorFromParams(params);
  if (!name) notFound();

  let result: Awaited<ReturnType<typeof loadAuthorPapers>> | null = null;
  try {
    result = await loadAuthorPapers(name);
  } catch (error) {
    console.error(`Failed to load arXiv papers by ${name}`, error);
  }
  if (result && result.total === 0) notFound();

  const jsonLd = [
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Daily Papers", path: "/papers" },
      { name, path: authorHref(name) },
    ]),
    { "@context": "https://schema.org", "@type": "Person", name, url: absoluteUrl(authorHref(name)) },
  ];

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <Header />
      <main className={styles.pageWrapper}>
        <div className={styles.container}>
          <Link href="/papers" className={styles.paperBack}>
            <ArrowLeft size={14} aria-hidden="true" /> Daily Papers
          </Link>

          <h1 className={styles.paperTitle}>{name}</h1>
          <p className={styles.paperMeta}>
            <span>
              {result
                ? `${result.total.toLocaleString("en-US")} ${result.total === 1 ? "paper" : "papers"} on arXiv${result.total > result.papers.length ? `, newest ${result.papers.length} below` : ""}`
                : "Papers on arXiv"}
            </span>
          </p>

          <div className={styles.paperActions}>
            {FOLLOW_AUTHORS_ENABLED && (
              <SubscribeButton list="author" author={name} label={`Follow ${name}`} className={styles.paperAction} showIcon />
            )}
            <a
              href={`https://arxiv.org/search/?searchtype=author&query=${encodeURIComponent(name)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.paperAction}
            >
              <ExternalLink size={14} aria-hidden="true" /> All papers on arXiv
            </a>
          </div>

          {result ? (
            <div className={styles.grid}>
              {result.papers.map((paper) => (
                <PaperCard key={paper.id} paper={paper} />
              ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <p className={styles.emptyText}>Papers couldn’t be loaded from arXiv right now. Please try again later.</p>
            </div>
          )}

          <p className={styles.paperSource}>
            Matched by name on arXiv: different people with the same name appear together.
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
