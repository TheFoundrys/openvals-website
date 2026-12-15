import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPageMetadata } from "@/lib/seo";
import PapersView, { type SearchParams } from "../../PapersView";
import { keyFromSegment, periodHref, periodTitle } from "../../papersDates";

export const revalidate = 60;
/** The first visit to a day, week or month waits for arXiv's API (one request every 3 s) */
export const maxDuration = 300;

type Params = { params: Promise<{ date: string }>; searchParams: Promise<SearchParams> };

/** /papers/date/2026-11-09 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { date } = await params;
  const key = keyFromSegment(date, "day");
  if (!key) return {};
  const label = periodTitle(key, "day");
  return createPageMetadata({
    title: `Daily Papers — ${label.charAt(0).toUpperCase()}${label.slice(1)}`,
    description: `arXiv papers in every field submitted on ${label}: browse by field, or search titles, authors and abstracts.`,
    path: periodHref(key, "day"),
  });
}

export default async function PapersPeriodPage({ params, searchParams }: Params) {
  const { date } = await params;
  const key = keyFromSegment(date, "day");
  if (!key) notFound();
  return <PapersView period="day" periodKeyValue={key} searchParams={await searchParams} />;
}
