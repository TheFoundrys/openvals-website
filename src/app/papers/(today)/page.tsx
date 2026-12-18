import PapersView, { type SearchParams } from "../PapersView";

export const revalidate = 60;
/** The first visit to a day, week or month waits for arXiv's API (one request every 3 s) */
export const maxDuration = 300;

/** /papers — the newest day's arXiv papers, every field */
export default async function PapersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <PapersView period="day" periodKeyValue={null} searchParams={await searchParams} />;
}
