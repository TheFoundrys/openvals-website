import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPageMetadata } from "@/lib/seo";
import PapersView from "../../PapersView";
import { keyFromSegment, periodHref, periodTitle } from "../../papersDates";

export const revalidate = 60;

type Params = { params: Promise<{ date: string }>; searchParams: Promise<{ page?: string }> };

/** /papers/date/2026-11-09 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { date } = await params;
  const key = keyFromSegment(date, "day");
  if (!key) return {};
  const label = periodTitle(key, "day");
  return createPageMetadata({
    title: `Daily Papers — ${label.charAt(0).toUpperCase()}${label.slice(1)}`,
    description: `arXiv papers on AI evaluation, safety, red teaming, hallucination and trust submitted on ${label}, picked for OpenVals.`,
    path: periodHref(key, "day"),
  });
}

export default async function PapersPeriodPage({ params, searchParams }: Params) {
  const { date } = await params;
  const key = keyFromSegment(date, "day");
  if (!key) notFound();
  const page = Number((await searchParams).page) || 1;
  return <PapersView period="day" periodKeyValue={key} page={page} />;
}
