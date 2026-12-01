import { client } from "@/sanity/lib/client";
import { papersQuery } from "@/sanity/lib/queries";
import { buildPapers, type Paper, type SanityPaperPost } from "./papersData";

/** Every blog post (local + Sanity), newest first. Shared by /papers and /blog/feed.json. */
export async function loadPapers(): Promise<Paper[]> {
  let sanityPosts: SanityPaperPost[] = [];
  try {
    sanityPosts = (await client.fetch<SanityPaperPost[]>(papersQuery)) ?? [];
  } catch (error) {
    // Local posts still load if Sanity is unreachable
    console.error("Failed to fetch posts from Sanity", error);
  }
  return buildPapers(sanityPosts);
}
