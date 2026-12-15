import { shortSummary } from "@/lib/feedSummary";
import { absoluteUrl } from "@/lib/seo";
import { latestListingDay, listingDayOf } from "../papersDates";
import { loadRecentListings } from "../papersSource";

/**
 * GET /papers/feed.json — Daily Papers from arXiv's last LISTINGS listings,
 * newest first, as a JSON Feed 1.1. It is what a personalized Daily Papers
 * email reads: each item carries its arXiv subject classes and OpenVals
 * topics in `_openvals`, so the backend can pick, for each subscriber, the
 * papers matching the subjects and topics they chose (see
 * docs/papers-subscriptions-backend.md).
 */
export const revalidate = 900;

const LISTINGS = 5;

export async function GET() {
  const latest = latestListingDay();
  let papers;
  try {
    papers = await loadRecentListings(latest, LISTINGS);
  } catch (error) {
    console.error("Failed to build /papers/feed.json from arXiv", error);
    return Response.json({ error: "arXiv could not be reached" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const items = papers.map((paper) => {
    const url = absoluteUrl(`/papers/${paper.id}`);
    return {
      id: url,
      title: paper.title,
      url,
      external_url: paper.url,
      summary: paper.abstract ? shortSummary(paper.abstract) : paper.title,
      date_published: paper.publishedAt,
      ...(paper.authors.length > 0 ? { authors: paper.authors.map((name) => ({ name })) } : {}),
      tags: [...paper.tags, ...paper.topics],
      _openvals: {
        arxiv_id: paper.id,
        /** The arXiv listing the paper's submission time falls in (YYYY-MM-DD) */
        listing_day: paper.publishedAt ? listingDayOf(paper.publishedAt) : paper.day,
        /** arXiv subject classes, primary first */
        subjects: paper.tags,
        /** OpenVals topics */
        topics: paper.topics,
        pdf_url: paper.pdfUrl,
      },
    };
  });

  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: "OpenVals Daily Papers",
    description: "OpenVals-related papers from arXiv's daily listings: AI evaluation, safety, red teaming, hallucination and trust.",
    home_page_url: absoluteUrl("/papers"),
    feed_url: absoluteUrl("/papers/feed.json"),
    _openvals: { latest_listing_day: latest, listings: LISTINGS },
    items,
  };

  return new Response(JSON.stringify(feed, null, 2), {
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=3600",
    },
  });
}
