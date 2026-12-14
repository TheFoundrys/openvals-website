import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPageMetadata } from "@/lib/seo";
import PapersView, { type SearchParams } from "../../PapersView";
import { keyFromSegment, periodHref, periodTitle } from "../../papersDates";

export const revalidate = 60;
/** A first visit fetches each day's arXiv listing (~4 MB each); later visits use the cached days */
export const maxDuration = 300;

type Params = { params: Promise<{ month: string }>; searchParams: Promise<SearchParams> };

/** /papers/month/2026-11 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { month } = await params;
  const key = keyFromSegment(month, "month");
  if (!key) return {};
  const label = periodTitle(key, "month");
  return createPageMetadata({
    title: `Daily Papers — ${label.charAt(0).toUpperCase()}${label.slice(1)}`,
    description: `arXiv Computer Science papers announced in ${label}: every new and cross-listed paper, with OpenVals topic filters for AI evaluation, safety and trust.`,
    path: periodHref(key, "month"),
  });
}

export default async function PapersPeriodPage({ params, searchParams }: Params) {
  const { month } = await params;
  const key = keyFromSegment(month, "month");
  if (!key) notFound();
  return <PapersView period="month" periodKeyValue={key} searchParams={await searchParams} />;
}
