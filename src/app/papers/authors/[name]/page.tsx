import { Suspense } from "react";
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
import { latestPapersDay } from "../../papersDates";
import { recentPapersBy } from "../../papersListing";
import { cleanAuthorName, loadAuthorPapers, type ResearchPaper } from "../../papersSource";
import { authorHref } from "../../papersLinks";
import styles from "../../papers.module.css";

/** arXiv may need a few tries, see loadAuthorPapers */
export const maxDuration = 120;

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

type AuthorResult = {
  /** Every paper on arXiv; null when arXiv refused */
  total: number | null;
  papers: ResearchPaper[];
};

async function loadAuthor(name: string, page: number): Promise<AuthorResult> {
  try {
    return await loadAuthorPapers(name, PAGE_SIZE, page);
  } catch (error) {
    console.error(`Failed to load arXiv papers by ${name}`, error);
    return { total: null, papers: page === 1 ? await recentPapersBy(name, latestPapersDay()) : [] };
  }
}

export default async function AuthorPage({ params, searchParams }: Params) {
  const name = await authorFromParams(params);
  const page = await pageFromParams(searchParams);
  if (!name) notFound();

  const loading = loadAuthor(name, page);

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
                <Suspense fallback="Papers on arXiv">
                  <AuthorCount loading={loading} />
                </Suspense>
              </p>
            </div>
            {FOLLOW_AUTHORS_ENABLED && (
              <SubscribeButton list="author" author={name} label="Follow" className={styles.followBtn} />
            )}
          </div>

          <Suspense key={page} fallback={<Loading />}>
            <AuthorPapers loading={loading} name={name} page={page} />
          </Suspense>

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

async function AuthorCount({ loading }: { loading: Promise<AuthorResult> }) {
  const { total } = await loading;
  return total === null ? "Papers on arXiv" : `${total.toLocaleString("en-US")} ${total === 1 ? "paper" : "papers"} on arXiv`;
}

function Loading() {
  return (
    <div className={styles.emptyState}>
      <p className={styles.emptyText} role="status">
        Getting papers from arXiv. This can take up to a minute.
      </p>
    </div>
  );
}

async function AuthorPapers({ loading, name, page }: { loading: Promise<AuthorResult>; name: string; page: number }) {
  const { total, papers } = await loading;
  const pageHref = (n: number) => `${authorHref(name)}${n > 1 ? `?page=${n}` : ""}`;

  if (total === null) {
    return (
      <>
        <div className={styles.emptyState}>
          <p className={styles.emptyText}>
            {papers.length > 0
              ? "arXiv is busy, so these are only this author’s papers from the last two weeks."
              : "arXiv is busy and didn’t send this author’s papers. Please try again in a few minutes."}
          </p>
          <div className={styles.emptyActions}>
            <a href={pageHref(page)} className={styles.emptyBtn}>
              Try again
            </a>
          </div>
        </div>
        <PaperGrid papers={papers} />
      </>
    );
  }

  const first = (page - 1) * PAGE_SIZE + 1;
  if (first > total) notFound();
  const last = Math.min(page * PAGE_SIZE, total);
  return (
    <>
      <PaperGrid papers={papers} />
      {total > PAGE_SIZE && (
        <nav className={styles.pager} aria-label={`More papers by ${name}`}>
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className={styles.emptyBtn}>
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className={styles.pagerText}>
            Showing {first.toLocaleString("en-US")}–{last.toLocaleString("en-US")} of {total.toLocaleString("en-US")}
          </span>
          {last < total ? (
            <Link href={pageHref(page + 1)} className={styles.emptyBtn}>
              Next page →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

function PaperGrid({ papers }: { papers: ResearchPaper[] }) {
  if (papers.length === 0) return null;
  return (
    <div className={styles.grid}>
      {papers.map((paper) => (
        <PaperCard key={paper.id} paper={paper} />
      ))}
    </div>
  );
}
