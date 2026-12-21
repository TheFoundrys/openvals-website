/**
 * Reads "1-3, 5" as page indexes [0, 1, 2, 4], in the order written. "8-" runs
 * to the last page and "3-1" goes backwards. Empty means every page.
 * Returns null if it can't be read or asks for a page that isn't there.
 */
export function readPages(input: string, count: number): number[] | null {
  if (!input.trim()) return Array.from({ length: count }, (_, i) => i);
  const pages: number[] = [];
  for (const part of input.split(",")) {
    const match = /^\s*(\d+)\s*(?:([-–])\s*(\d*)\s*)?$/.exec(part);
    if (!match) return null;
    const first = Number(match[1]);
    const last = match[2] ? Number(match[3] || count) : first;
    if (first < 1 || last < 1 || first > count || last > count) return null;
    const step = first <= last ? 1 : -1;
    for (let page = first; page !== last + step; page += step) pages.push(page - 1);
  }
  return pages;
}
