import { NextResponse, type NextRequest } from "next/server";
import { bearer, isSecret } from "@/lib/secret";
import { client } from "@/sanity/lib/client";
import { postBySlugQuery } from "@/sanity/lib/queries";

export const dynamic = "force-dynamic";

const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** GET ?slug=…: a post's statistics, for the team only. Needs STATS_SECRET */
export async function GET(request: NextRequest) {
  if (!isSecret(bearer(request), process.env.STATS_SECRET)) return json({ error: "Unauthorized" }, 401);
  try {
    const post = await client.fetch(postBySlugQuery, { slug: request.nextUrl.searchParams.get("slug") ?? "" });
    const { pageViews, uniqueVisitors, ctaClicks, conversionRate, nextAction } = post?.analytics ?? {};
    return json({ pageViews, uniqueVisitors, ctaClicks, conversionRate, nextAction });
  } catch (error) {
    console.error("Blog statistics failed:", error);
    return json({ error: "Statistics are not available right now" }, 502);
  }
}
