import { absoluteUrl, DEFAULT_OG_IMAGE } from "@/lib/seo";
import { loadPapers } from "@/app/papers/loadPapers";

/**
 * GET /blog/feed.json — every blog post, newest first, in the shape the
 * OpenValidations blog-subscription backend reads (set its BLOG_FEED_URL to
 * this URL). It is also a valid JSON Feed 1.1, so feed readers can use it.
 *
 * `url` is always https://openvalidations.com/blog/<slug>; posts published on
 * LinkedIn or X redirect from that page to the original.
 */
export const revalidate = 60;

const FEED_SUMMARY_MAX = 300;

/** First one or two sentences, capped for an email preview */
function shortSummary(text: string): string {
  const sentences = text.replace(/…$/, "").match(/[^.!?]+[.!?]+["”’)]?/g);
  let out = sentences ? sentences.slice(0, 2).join("").trim() : text.trim();
  if (out.length > FEED_SUMMARY_MAX) {
    const cut = out.slice(0, FEED_SUMMARY_MAX);
    out = `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:\s]+$/, "")}…`;
  }
  return out;
}

export async function GET() {
  const papers = await loadPapers();

  const items = papers.map((paper) => {
    const url = absoluteUrl(`/blog/${paper.slug}`);
    const image = paper.imageUrl
      ? paper.imageUrl.startsWith("http")
        ? paper.imageUrl
        : absoluteUrl(paper.imageUrl)
      : absoluteUrl(DEFAULT_OG_IMAGE);
    return {
      id: url,
      slug: paper.slug,
      title: paper.title,
      url,
      // Same text the post page uses for og:description when there is no excerpt
      summary: paper.abstract
        ? shortSummary(paper.abstract)
        : `${paper.title} — OpenVals research and commentary on AI validation and assurance.`,
      image,
      date_published: new Date(paper.publishedAt).toISOString(),
      ...(paper.authors.length > 0 ? { authors: paper.authors.map((name) => ({ name })) } : {}),
      ...(paper.tags.length > 0 ? { tags: paper.tags } : {}),
      ...(paper.external ? { external_url: paper.href } : {}),
    };
  });

  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: "OpenVals Research & Blog",
    home_page_url: absoluteUrl("/blog"),
    feed_url: absoluteUrl("/blog/feed.json"),
    items,
  };

  return new Response(JSON.stringify(feed, null, 2), {
    headers: {
      "Content-Type": "application/feed+json; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
