import { absoluteUrl, DEFAULT_OG_IMAGE } from "@/lib/seo";
import { loadBlogItems } from "../blogItems";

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
  const posts = await loadBlogItems();

  const items = posts.map((post) => {
    const url = absoluteUrl(`/blog/${post.slug}`);
    const image = post.imageUrl
      ? post.imageUrl.startsWith("http")
        ? post.imageUrl
        : absoluteUrl(post.imageUrl)
      : absoluteUrl(DEFAULT_OG_IMAGE);
    return {
      id: url,
      slug: post.slug,
      title: post.title,
      url,
      // Same text the post page uses for og:description when there is no excerpt
      summary: post.abstract
        ? shortSummary(post.abstract)
        : `${post.title} — OpenVals research and commentary on AI validation and assurance.`,
      image,
      date_published: new Date(post.publishedAt).toISOString(),
      ...(post.authors.length > 0 ? { authors: post.authors.map((name) => ({ name })) } : {}),
      ...(post.tags.length > 0 ? { tags: post.tags } : {}),
      ...(post.external ? { external_url: post.href } : {}),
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
