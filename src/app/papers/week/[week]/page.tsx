import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPageMetadata } from "@/lib/seo";
import PapersView from "../../PapersView";
import { keyFromSegment, periodHref, periodTitle } from "../../papersDates";

export const revalidate = 60;

type Params = { params: Promise<{ week: string }>; searchParams: Promise<{ page?: string }> };

/** /papers/week/2026-W46 */
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { week } = await params;
  const key = keyFromSegment(week, "week");
  if (!key) return {};
  const label = periodTitle(key, "week");
  return createPageMetadata({
    title: `Daily Papers — ${label.charAt(0).toUpperCase()}${label.slice(1)}`,
    description: `arXiv papers on AI evaluation, safety, red teaming, hallucination and trust submitted in the ${label}, picked for OpenVals.`,
    path: periodHref(key, "week"),
  });
}

export default async function PapersPeriodPage({ params, searchParams }: Params) {
  const { week } = await params;
  const key = keyFromSegment(week, "week");
  if (!key) notFound();
  const page = Number((await searchParams).page) || 1;
  return <PapersView period="week" periodKeyValue={key} page={page} />;
}
