import { NextResponse } from "next/server";
import { logPostToSheet } from "@/lib/blogSheet";
import { bearer, isSecret } from "@/lib/secret";

/** POST { slug }: the "Log to Google Sheet" button of the statistics panel. Needs STATS_SECRET */
export async function POST(request: Request) {
  if (!isSecret(bearer(request), process.env.STATS_SECRET)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { slug?: unknown } | null;
  if (typeof body?.slug !== "string") return NextResponse.json({ error: "Send a slug" }, { status: 400 });
  try {
    if (await logPostToSheet(body.slug)) return NextResponse.json({ success: true });
    return NextResponse.json({ error: "No statistics for this post, or no Google Sheet is set up" }, { status: 404 });
  } catch (error) {
    console.error("Google Sheets sync failed:", error);
    return NextResponse.json({ error: "The Google Sheet could not be updated" }, { status: 502 });
  }
}
