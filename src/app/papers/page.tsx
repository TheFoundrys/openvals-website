import PapersView, { type SearchParams } from "./PapersView";

export const revalidate = 60;
/** The first visit to a day fetches arXiv's listing, which takes arXiv ~30 s to build */
export const maxDuration = 300;

/** /papers — arXiv's newest Computer Science listing */
export default async function PapersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <PapersView period="day" periodKeyValue={null} searchParams={await searchParams} />;
}
