import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPageMetadata } from "@/lib/seo";
import PapersView, { type SearchParams } from "../../PapersView";
import { keyFromSegment, periodHref, periodTitle } from "../../papersDates";

export const revalidate = 60;
/** A first visit fetches each day's arXiv listing (~4 MB each); later visits use the cached days */
export const maxDuration = 300;

type Params = { params: Promise<{ week: string }>; searchParams: Promise<SearchParams> };

/** /papers/week/2026-W46 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { week } = await params;
  const key = keyFromSegment(week, "week");
  if (!key) return {};
  const label = periodTitle(key, "week");
  return createPageMetadata({
    title: `Daily Papers — ${label.charAt(0).toUpperCase()}${label.slice(1)}`,
    description: `arXiv Computer Science papers announced in the ${label}: every new and cross-listed paper, with OpenVals topic filters for AI evaluation, safety and trust.`,
    path: periodHref(key, "week"),
  });
}

export default async function PapersPeriodPage({ params, searchParams }: Params) {
  const { week } = await params;
  const key = keyFromSegment(week, "week");
  if (!key) notFound();
  return <PapersView period="week" periodKeyValue={key} searchParams={await searchParams} />;
}
