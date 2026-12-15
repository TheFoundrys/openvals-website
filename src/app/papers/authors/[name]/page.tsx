import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import JsonLdScript from "@/components/JsonLd";
import SubscribeButton from "@/components/SubscribeDialog";
import { FOLLOW_AUTHORS_ENABLED } from "@/lib/blogSubscribe";
import { initials } from "@/lib/initials";
import { absoluteUrl, createPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structuredData";
import { PaperCard } from "../../PapersBrowser";
import { cleanAuthorName, loadAuthorPapers } from "../../papersSource";
import { authorHref } from "../../papersLinks";
import styles from "../../papers.module.css";

/** Papers on one page; ?page=2, … hold the rest */
const PAGE_SIZE = 48;

type Params = { params: Promise<{ name: string }>; searchParams: Promise<{ page?: string | string[] }> };

async function pageFromParams(searchParams: Params["searchParams"]): Promise<number> {
  const page = Number((await searchParams).page ?? 1);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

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

/** /papers/authors/Jekaterina%20Novikova — all of an author's arXiv papers, newest first */
export async function generateMetadata({ params }: Pick<Params, "params">): Promise<Metadata> {
  const name = await authorFromParams(params);
  if (!name) return {};
  return createPageMetadata({
    title: `${name} — papers on arXiv`,
    description: `arXiv papers by ${name}, on OpenVals Daily Papers. Follow to get an email when ${name} posts a new paper.`,
    path: authorHref(name),
  });
}

export default async function AuthorPage({ params, searchParams }: Params) {
  const name = await authorFromParams(params);
  const page = await pageFromParams(searchParams);
  if (!name) notFound();

  let result: Awaited<ReturnType<typeof loadAuthorPapers>> | null = null;
  try {
    result = await loadAuthorPapers(name, PAGE_SIZE, page);
  } catch (error) {
    console.error(`Failed to load arXiv papers by ${name}`, error);
  }
  const first = (page - 1) * PAGE_SIZE + 1;
  if (result && first > result.total) notFound();
  const last = result ? Math.min(page * PAGE_SIZE, result.total) : 0;
  const pageHref = (n: number) => `${authorHref(name)}${n > 1 ? `?page=${n}` : ""}`;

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

          <div className={styles.authorHead}>
            <span className={styles.authorAvatar} aria-hidden="true">
              {initials(name)}
            </span>
            <div className={styles.authorText}>
              <h1 className={styles.authorName}>{name}</h1>
              <p className={styles.authorCount}>
                {result
                  ? `${result.total.toLocaleString("en-US")} ${result.total === 1 ? "paper" : "papers"} on arXiv`
                  : "Papers on arXiv"}
              </p>
            </div>
            {FOLLOW_AUTHORS_ENABLED && (
              <SubscribeButton list="author" author={name} label="Follow" className={styles.followBtn} />
            )}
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

          {result && result.total > PAGE_SIZE && (
            <nav className={styles.pager} aria-label={`More papers by ${name}`}>
              {page > 1 ? (
                <Link href={pageHref(page - 1)} className={styles.emptyBtn}>
                  ← Previous
                </Link>
              ) : (
                <span />
              )}
              <span className={styles.pagerText}>
                Showing {first.toLocaleString("en-US")}–{last.toLocaleString("en-US")} of {result.total.toLocaleString("en-US")}
              </span>
              {last < result.total ? (
                <Link href={pageHref(page + 1)} className={styles.emptyBtn}>
                  Next page →
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}

          <p className={`${styles.paperSource} ${styles.authorNote}`}>
            Matched by name on arXiv, so different people with the same name appear together.{" "}
            <a href={`https://arxiv.org/search/?searchtype=author&query=${encodeURIComponent(name)}`} target="_blank" rel="noopener noreferrer">
              See them on arXiv
            </a>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
