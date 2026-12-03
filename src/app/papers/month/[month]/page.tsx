import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPageMetadata } from "@/lib/seo";
import PapersView from "../../PapersView";
import { keyFromSegment, periodHref, periodTitle } from "../../papersDates";

export const revalidate = 60;

type Params = { params: Promise<{ month: string }>; searchParams: Promise<{ page?: string }> };

/** /papers/month/2026-11 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { month } = await params;
  const key = keyFromSegment(month, "month");
  if (!key) return {};
  const label = periodTitle(key, "month");
  return createPageMetadata({
    title: `Daily Papers — ${label.charAt(0).toUpperCase()}${label.slice(1)}`,
    description: `arXiv papers on AI evaluation, safety, red teaming, hallucination and trust submitted in ${label}, picked for OpenVals.`,
    path: periodHref(key, "month"),
  });
}

export default async function PapersPeriodPage({ params, searchParams }: Params) {
  const { month } = await params;
  const key = keyFromSegment(month, "month");
  if (!key) notFound();
  const page = Number((await searchParams).page) || 1;
  return <PapersView period="month" periodKeyValue={key} page={page} />;
}
