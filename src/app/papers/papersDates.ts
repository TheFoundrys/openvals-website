/* Date helpers for Daily Papers. Everything is UTC on YYYY-MM-DD strings and
   formatted by hand, so server and browser render identical text.

   Period keys (all sort correctly as strings):
     day   → "2026-11-09"
     week  → Monday of the ISO week, "2026-11-09"   (URL: 2026-W46)
     month → "2026-11"                              (URL: 2026-11)          */

export type Period = "day" | "week" | "month";

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const WEEK_RE = /^(\d{4})-W(\d{1,2})$/;
const MONTH_RE = /^(\d{4})-(\d{2})$/;

function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function toDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(day: string, n: number): string {
  const date = parseDay(day);
  date.setUTCDate(date.getUTCDate() + n);
  return toDay(date);
}

/** Monday of the ISO week containing `day` */
function weekStart(day: string): string {
  return addDays(day, -((parseDay(day).getUTCDay() + 6) % 7));
}

export function periodKey(day: string, period: Period): string {
  if (period === "day") return day;
  if (period === "week") return weekStart(day);
  return day.slice(0, 7);
}

/** First day covered by a period key */
export function keyStartDay(key: string, period: Period): string {
  return period === "month" ? `${key}-01` : key;
}

/** `day` shifted by `n` days */
export function addDaysToDay(day: string, n: number): string {
  return addDays(day, n);
}

/** Last day covered by a period key */
export function keyEndDay(key: string, period: Period): string {
  if (period === "day") return key;
  if (period === "week") return addDays(key, 6);
  const [y, m] = key.split("-").map(Number);
  return toDay(new Date(Date.UTC(y, m, 0)));
}

/** The period `n` steps before (negative) or after (positive) `key` */
export function shiftKey(key: string, period: Period, n: number): string {
  if (period === "day") return addDays(key, n);
  if (period === "week") return addDays(key, 7 * n);
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return toDay(d).slice(0, 7);
}

/* ── URL segments ───────────────────────────────────────────────────── */

export function isoWeekSegment(monday: string): string {
  // ISO week-year is the year of that week's Thursday
  const thursday = parseDay(addDays(monday, 3));
  const year = thursday.getUTCFullYear();
  const jan1 = Date.UTC(year, 0, 1);
  const week = Math.floor((thursday.getTime() - jan1) / 86_400_000 / 7) + 1;
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/** URL segment → period key, or null if malformed */
export function keyFromSegment(segment: string, period: Period): string | null {
  if (period === "day") {
    const m = segment.match(DAY_RE);
    if (!m) return null;
    return toDay(parseDay(segment)) === segment ? segment : null;
  }
  if (period === "week") {
    const m = segment.match(WEEK_RE);
    if (!m) return null;
    const year = Number(m[1]);
    const week = Number(m[2]);
    if (week < 1 || week > 53) return null;
    // Week 1 is the week containing Jan 4
    const monday = addDays(weekStart(`${year}-01-04`), (week - 1) * 7);
    return isoWeekSegment(monday) === `${year}-W${String(week).padStart(2, "0")}` ? monday : null;
  }
  const m = segment.match(MONTH_RE);
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12) return null;
  return segment;
}

export function periodHref(key: string, period: Period): string {
  if (period === "day") return `/papers/date/${key}`;
  if (period === "week") return `/papers/week/${isoWeekSegment(key)}`;
  return `/papers/month/${key}`;
}

/* ── Labels (Hugging Face style: "Nov 27", "Nov 22-28", "November") ─── */

export function formatShortDay(day: string): string {
  const d = parseDay(day);
  return `${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function formatLongDay(day: string): string {
  return `${formatShortDay(day)}, ${parseDay(day).getUTCFullYear()}`;
}

export function periodLabel(key: string, period: Period): string {
  if (period === "day") return formatShortDay(key);
  if (period === "month") return MONTHS_LONG[Number(key.slice(5, 7)) - 1];
  const start = parseDay(key);
  const end = parseDay(addDays(key, 6));
  return start.getUTCMonth() === end.getUTCMonth()
    ? `${MONTHS_SHORT[start.getUTCMonth()]} ${start.getUTCDate()}-${end.getUTCDate()}`
    : `${formatShortDay(key)}-${formatShortDay(addDays(key, 6))}`;
}

/** Long form for page titles and screen readers */
export function periodTitle(key: string, period: Period): string {
  const year = key.slice(0, 4);
  if (period === "day") return formatLongDay(key);
  if (period === "month") return `${MONTHS_LONG[Number(key.slice(5, 7)) - 1]} ${year}`;
  return `week of ${formatLongDay(key)}`;
}

/* ── arXiv announcement calendar ───────────────────────────────────────
   arXiv dates its listings by announcement, not submission
   (info.arxiv.org/help/availability.html, times US Eastern):
     Mon 14:00 – Tue 14:00  → announced Tue 20:00 → listing dated Wed
     Tue 14:00 – Wed 14:00  → Wed 20:00 → Thu
     Wed 14:00 – Thu 14:00  → Thu 20:00 → Fri
     Thu 14:00 – Fri 14:00  → Sun 20:00 → Mon
     Fri 14:00 – Mon 14:00  → Mon 20:00 → Tue
   No listings on Saturday or Sunday. On a holiday arXiv skips that day's
   announcement and its submissions roll into the next one.            */

/** Days arXiv defers the evening announcement (from availability.html) */
const ARXIV_HOLIDAYS = new Set([
  "2026-01-01", "2026-01-19", "2026-06-19", "2026-07-03", "2026-09-07",
  "2026-10-12", "2026-11-11", "2026-11-26", "2026-12-25",
]);

const isWeekday = (day: string) => {
  const w = parseDay(day).getUTCDay();
  return w >= 1 && w <= 5;
};
/** Weekdays whose 14:00 ET cutoff closes a batch */
const isCutoffDay = (day: string) => isWeekday(day) && !ARXIV_HOLIDAYS.has(day);

function prevWeekday(day: string): string {
  let d = addDays(day, -1);
  while (!isWeekday(d)) d = addDays(d, -1);
  return d;
}

function nextWeekday(day: string): string {
  let d = addDays(day, 1);
  while (!isWeekday(d)) d = addDays(d, 1);
  return d;
}

function prevCutoffDay(day: string): string {
  let d = addDays(day, -1);
  while (!isCutoffDay(d)) d = addDays(d, -1);
  return d;
}

/** Hours US Eastern is from UTC on `day` (-5 in winter, -4 in summer) */
function easternOffset(day: string): number {
  const name =
    new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", timeZoneName: "shortOffset" })
      .formatToParts(new Date(`${day}T12:00:00Z`))
      .find((p) => p.type === "timeZoneName")?.value ?? "GMT-5";
  return Number(name.replace("GMT", "")) || -5;
}

/** 14:00 US Eastern on `day`, as a UTC instant */
function cutoffInstant(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 14 - easternOffset(day)));
}

/** YYYY-MM-DD in US Eastern of instant `t`, shifted by `hours` */
function easternDay(t: Date, hours = 0): string {
  const utcDay = t.toISOString().slice(0, 10);
  return new Date(t.getTime() + (easternOffset(utcDay) + hours) * 3_600_000).toISOString().slice(0, 10);
}

/** Whether arXiv publishes a listing dated `day` */
export function isListingDay(day: string): boolean {
  return isWeekday(day) && isCutoffDay(prevWeekday(day));
}

/** Submissions in [from, to) make up the listing dated `day` */
export function listingWindow(day: string): { from: Date; to: Date } {
  const cutoff = prevWeekday(day);
  return { from: cutoffInstant(prevCutoffDay(cutoff)), to: cutoffInstant(cutoff) };
}

/** The listing a paper first appeared in, from its submission time */
export function listingDayOf(submitted: string | Date): string {
  const t = new Date(submitted);
  let c = easternDay(t);
  while (!isCutoffDay(c) || t >= cutoffInstant(c)) c = addDays(c, 1);
  return nextWeekday(c);
}

/** The newest listing already announced (they go out at 20:00 US Eastern) */
export function latestListingDay(now = new Date()): string {
  let d = easternDay(now, 4);
  while (!isListingDay(d)) d = addDays(d, -1);
  return d;
}

/**
 * The newest day Daily Papers has papers for. Its pages go by submission date
 * (UTC, as arXiv prints it), and arXiv releases a submission only when it
 * announces it, so this is the day the latest announced listing closed. The
 * rest of that day's papers arrive with the next announcement.
 */
export function latestPapersDay(now = new Date()): string {
  return toDay(new Date(listingWindow(latestListingDay(now)).to.getTime() - 60_000));
}

/** The listing `n` listings before (negative) or after (positive) `day` */
export function stepListingDay(day: string, n: number): string {
  let d = day;
  for (let i = 0; i < Math.abs(n); i++) {
    do d = addDays(d, Math.sign(n)); while (!isListingDay(d));
  }
  return d;
}
