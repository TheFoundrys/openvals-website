import { shortSummary } from "@/lib/feedSummary";
import { absoluteUrl } from "@/lib/seo";
import { authorHref } from "../../../papersLinks";
import { cleanAuthorName, loadAuthorPapers } from "../../../papersSource";

/**
 * GET /papers/authors/<name>/feed.json: an author's 25 newest arXiv papers
 * as a JSON Feed 1.1. "Follow an author" emails read it: an item whose id the
 * backend hasn't sent to a follower yet is a new paper (see
 * docs/papers-subscriptions-backend.md).
 */
export const revalidate = 3600;

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name: raw } = await params;
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    /* keep it as it is */
  }
  const name = cleanAuthorName(decoded);
  if (!name) return Response.json({ error: "Author name required" }, { status: 400 });

  let result;
  try {
    result = await loadAuthorPapers(name, 25);
  } catch (error) {
    console.error(`Failed to build the arXiv feed for ${name}`, error);
    return Response.json({ error: "arXiv could not be reached" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: `${name} — new papers on arXiv`,
    home_page_url: absoluteUrl(authorHref(name)),
    feed_url: absoluteUrl(`${authorHref(name)}/feed.json`),
    _openvals: { author: name, total_on_arxiv: result.total },
    items: result.papers.map((paper) => {
      const url = absoluteUrl(`/papers/${paper.id}`);
      return {
        id: url,
        title: paper.title,
        url,
        external_url: paper.url,
        summary: paper.abstract ? shortSummary(paper.abstract) : paper.title,
        date_published: paper.publishedAt,
        authors: paper.authors.map((a) => ({ name: a })),
        tags: [...paper.tags, ...paper.topics],
        _openvals: { arxiv_id: paper.id, subjects: paper.tags, topics: paper.topics, pdf_url: paper.pdfUrl },
      };
    }),
  };

  return new Response(JSON.stringify(feed, null, 2), {
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
