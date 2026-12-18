import { NextResponse, type NextRequest } from "next/server";
import { prepareDays } from "@/app/papers/papersListing";
import { latestPapersDay } from "@/app/papers/papersDates";

export const maxDuration = 300;

/** Enough for the current day, week and month */
const DAYS = 35;
/** Stop starting new days here: one can take about a minute */
const BUDGET_MS = 200_000;

/**
 * GET /api/papers/warm — saves the recent days of Daily Papers so that no
 * visitor waits for arXiv. Vercel calls it on the schedule in vercel.json (UTC;
 * arXiv's new papers come out at 20:00 New York time), in production only.
 *
 * With CRON_SECRET set in Vercel, only Vercel's scheduler may call it. Without
 * it anyone may, which does no more than opening those pages would.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const ready = await prepareDays(latestPapersDay(), DAYS, Date.now() + BUDGET_MS);
  return NextResponse.json({ ready: ready.length, of: DAYS, days: ready }, { status: ready.length > 0 ? 200 : 502 });
}
