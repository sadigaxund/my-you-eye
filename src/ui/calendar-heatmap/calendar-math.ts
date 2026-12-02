// Pure calendar math for CalendarHeatmap. A "day" is an integer count of days since
// 1970-01-01 in the PROPLEPTIC UTC calendar: dates are plain calendar days with no time
// zone and no DST, so there is no timezone off-by-one. The only local-time read is
// `todayDay()` (the viewer's own calendar date), converted to a day number immediately.

const MS_PER_DAY = 86_400_000;

export type WeekStart = "monday" | "sunday";

export function dayOf(year: number, month: number, date: number): number {
  return Math.round(Date.UTC(year, month - 1, date) / MS_PER_DAY);
}

/** "YYYY-MM-DD" → day number, or NaN when malformed / not a real date (e.g. 2026-02-30). */
export function parseKey(key: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return NaN;
  const day = dayOf(+m[1], +m[2], +m[3]);
  return keyOf(day) === key ? day : NaN;
}

export function keyOf(day: number): string {
  const d = new Date(day * MS_PER_DAY);
  const pad = (n: number, w = 2): string => String(n).padStart(w, "0");
  return `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** Weekday of a day number: 0 = Sunday … 6 = Saturday. 1970-01-01 was a Thursday. */
export function weekday(day: number): number {
  return (((day + 4) % 7) + 7) % 7;
}

/** The viewer's local calendar date as a day number. */
export function todayDay(now: Date = new Date()): number {
  return dayOf(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** Day number of `Date` interpreted in the viewer's local calendar. */
export function localDay(d: Date): number {
  return dayOf(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

/** First day of each of the `weeks` columns, oldest first; the last column contains `end`. */
export function weekStarts(end: number, weeks: number, weekStart: WeekStart): number[] {
  const first = weekStart === "monday" ? 1 : 0;
  const lastStart = end - ((weekday(end) - first + 7) % 7);
  return Array.from({ length: weeks }, (_, i) => lastStart - (weeks - 1 - i) * 7);
}

/** Day-of-month of a day number (1-31). */
export function dateOfMonth(day: number): number {
  return new Date(day * MS_PER_DAY).getUTCDate();
}

export function monthOf(day: number): number {
  return new Date(day * MS_PER_DAY).getUTCMonth();
}

/** Column index → the month that STARTS in that column (the column contains the 1st), if any. */
export function monthStartsByColumn(starts: number[]): (number | null)[] {
  return starts.map((s) => {
    for (let i = 0; i < 7; i++) if (dateOfMonth(s + i) === 1) return monthOf(s + i);
    return null;
  });
}

/** Level 0 = no activity; 1..steps by share of `max` (ceil, so any activity is >= level 1). */
export function levelFor(value: number, max: number, steps: number): number {
  if (!(value > 0) || !(max > 0)) return 0;
  return Math.min(steps, Math.max(1, Math.ceil((value / max) * steps)));
}
