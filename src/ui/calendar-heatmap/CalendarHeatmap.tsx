import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent } from "react";
import { cn } from "../../lib/cn";
import { chartBg, formatTickNumber } from "../patterns/chart-frame";
import type { ChartSequentialToken } from "../patterns/chart-frame";
import { keyOf, levelFor, localDay, monthStartsByColumn, parseKey, todayDay, weekStarts, weekday } from "./calendar-math";
import type { WeekStart } from "./calendar-math";

export type CalendarHeatmapEntries = Record<string, number> | ReadonlyArray<readonly [string, number]>;

export interface CalendarHeatmapProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Value per day, keyed "YYYY-MM-DD" — a record or `[date, value][]` (repeated dates add up). Days not listed are 0. */
  values: CalendarHeatmapEntries;
  /** Last day shown: "YYYY-MM-DD" or a `Date` (read in the viewer's local calendar). Default: today (local). Days after it stay blank. */
  end?: string | Date;
  /** Columns (Monday/Sunday-based weeks), the last one containing `end`. Default 53; clamped to 1-120. */
  weeks?: number;
  weekStart?: WeekStart;
  /** Colour steps INCLUDING the empty one (so 5 = empty + 4 ramp steps). Default 5; clamped to 2-5. */
  levels?: number;
  /** Value that maps to the darkest step. Default: the largest value shown. */
  max?: number;
  /** Formats the tooltip / accessible value. Default: locale number. */
  valueFormat?: (value: number) => string;
  /** Show the "Less ■■■■■ More" key. */
  legend?: boolean;
  /** BCP 47 tag for month / weekday / date names. Default: the runtime's locale. */
  locale?: string;
  lessLabel?: string;
  moreLabel?: string;
  /** Accessible name of the grid. */
  label?: string;
}

// Ramp steps by number of non-empty levels. seq-1 is skipped: it is too close to the empty
// cell to tell apart. Literal tokens so the Tailwind scanner sees every class.
const RAMPS: Record<number, ChartSequentialToken[]> = {
  1: ["chart-seq-4"],
  2: ["chart-seq-2", "chart-seq-5"],
  3: ["chart-seq-2", "chart-seq-3", "chart-seq-5"],
  4: ["chart-seq-2", "chart-seq-3", "chart-seq-4", "chart-seq-5"],
};

const clampInt = (n: number | undefined, lo: number, hi: number, dflt: number): number =>
  Math.min(hi, Math.max(lo, Number.isFinite(n) ? Math.round(n as number) : dflt));

function toDay(end: string | Date | undefined): number {
  if (end instanceof Date) return localDay(end);
  const parsed = end === undefined ? NaN : parseKey(end);
  return Number.isNaN(parsed) ? todayDay() : parsed;
}

const cellBase = "size-3 shrink-0 rounded-ui-sm border";
const EMPTY = "border-border bg-secondary";

/**
 * Day-by-day activity calendar. Dates are plain calendar days (UTC-based day numbers, see
 * calendar-math.ts): no time-zone or DST drift; only the default `end` reads the viewer's local date.
 * Layout is rem-based (cells scale with text) and scrolls horizontally in a plain `overflow-auto`
 * box, starting at the newest week. Accessibility: an ARIA grid with ONE tab stop (roving
 * tabindex, arrow keys / Home / End); every cell carries "date: value" as its label and shows the
 * same text in a tooltip on hover or focus. Month labels sit over the column containing the 1st.
 */
const CalendarHeatmap = forwardRef<HTMLDivElement, CalendarHeatmapProps>(
  (
    { values, end, weeks: weeksProp = 53, weekStart = "monday", levels: levelsProp = 5, max: maxProp, valueFormat = formatTickNumber, legend = false, locale, lessLabel = "Less", moreLabel = "More", label = "Activity calendar", className, ...props },
    ref,
  ) => {
    const weeks = clampInt(weeksProp, 1, 120, 53);
    const steps = clampInt(levelsProp, 2, 5, 5) - 1;
    const ramp = RAMPS[steps];
    const endDay = toDay(end);
    const [active, setActive] = useState<{ col: number; row: number } | null>(null);
    const [tip, setTip] = useState<{ col: number; row: number } | null>(null);
    const cells = useRef(new Map<string, HTMLElement>());
    const scroller = useRef<HTMLDivElement>(null);

    const byDay = useMemo(() => {
      const map = new Map<number, number>();
      const list: ReadonlyArray<readonly [string, number]> = Array.isArray(values) ? values : Object.entries(values);
      for (const [key, v] of list) {
        const day = parseKey(key);
        if (!Number.isNaN(day) && Number.isFinite(v)) map.set(day, (map.get(day) ?? 0) + v);
      }
      return map;
    }, [values]);

    const starts = useMemo(() => weekStarts(endDay, weeks, weekStart), [endDay, weeks, weekStart]);
    const months = useMemo(() => monthStartsByColumn(starts), [starts]);
    const first = weekStart === "monday" ? 1 : 0;
    const lastRow = (weekday(endDay) - first + 7) % 7;
    const cur = active ?? { col: weeks - 1, row: lastRow };

    const shownMax = useMemo(() => {
      let m = 0;
      for (const s of starts) for (let r = 0; r < 7; r++) if (s + r <= endDay) m = Math.max(m, byDay.get(s + r) ?? 0);
      return m;
    }, [starts, endDay, byDay]);
    const scaleMax = maxProp !== undefined && maxProp > 0 ? maxProp : shownMax;

    const fmtDate = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }), [locale]);
    const fmtMonth = useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }), [locale]);
    const fmtWeekday = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }), [locale]);
    const at = (day: number): Date => new Date(day * 86_400_000);
    const levelClass = (level: number): string => (level === 0 ? EMPTY : cn("border-transparent", chartBg(ramp[level - 1])));

    // Start at the newest week (a no-op when everything fits).
    useEffect(() => {
      const el = scroller.current;
      if (el) el.scrollLeft = el.scrollWidth;
    }, [weeks]);

    const lastRowOf = (col: number): number => (col === weeks - 1 ? lastRow : 6);
    function move(e: KeyboardEvent<HTMLDivElement>): void {
      let { col, row } = cur;
      if (e.key === "ArrowRight") col += 1;
      else if (e.key === "ArrowLeft") col -= 1;
      else if (e.key === "ArrowDown") row += 1;
      else if (e.key === "ArrowUp") row -= 1;
      else if (e.key === "Home") col = 0;
      else if (e.key === "End") col = weeks - 1;
      else return;
      e.preventDefault();
      col = Math.min(weeks - 1, Math.max(0, col));
      row = Math.min(lastRowOf(col), Math.max(0, row));
      setActive({ col, row });
      cells.current.get(`${col}-${row}`)?.focus();
    }

    const keys = [...Array(steps + 1).keys()];
    return (
      <div ref={ref} className={cn("flex min-w-0 flex-col gap-inline", className)} {...props}>
        <div ref={scroller} className="overflow-auto">
          <div role="grid" aria-label={label} onKeyDown={move} className="relative flex w-max flex-col gap-0.5 pe-panel">
            <div aria-hidden className="flex h-4 items-end gap-0.5">
              <div className="w-8 shrink-0" />
              {starts.map((s, col) => (
                <div key={s} className="relative h-4 w-3 shrink-0">
                  {months[col] !== null && <span className="absolute bottom-0 start-0 whitespace-nowrap text-xs text-muted">{fmtMonth.format(new Date(Date.UTC(2000, months[col] as number, 1)))}</span>}
                </div>
              ))}
            </div>
            {[0, 1, 2, 3, 4, 5, 6].map((row) => (
              <div key={row} role="row" className="flex items-center gap-0.5">
                <div role="rowheader" className="w-8 shrink-0 pe-1 text-xs text-muted">
                  {(row + first) % 2 === 1 ? fmtWeekday.format(at(starts[0] + row)) : <span className="sr-only">{fmtWeekday.format(at(starts[0] + row))}</span>}
                </div>
                {starts.map((s, col) => {
                  const day = s + row;
                  if (day > endDay) return <div key={col} role="gridcell" aria-hidden className="size-3 shrink-0" />;
                  const value = byDay.get(day) ?? 0;
                  const text = `${fmtDate.format(at(day))}: ${valueFormat(value)}`;
                  const isActive = cur.col === col && cur.row === row;
                  const flipX = col < 4 ? "left-0" : col > weeks - 5 ? "right-0" : "left-1/2 -translate-x-1/2";
                  return (
                    <div
                      key={col}
                      role="gridcell"
                      ref={(el) => {
                        if (el) cells.current.set(`${col}-${row}`, el);
                        else cells.current.delete(`${col}-${row}`);
                      }}
                      tabIndex={isActive ? 0 : -1}
                      aria-label={text}
                      data-date={keyOf(day)}
                      onFocus={() => { setActive({ col, row }); setTip({ col, row }); }}
                      onBlur={() => setTip(null)}
                      onPointerEnter={() => setTip({ col, row })}
                      onPointerLeave={() => setTip(null)}
                      className={cn("relative focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring", cellBase, levelClass(levelFor(value, scaleMax, steps)))}
                    >
                      {tip?.col === col && tip.row === row && (
                        <span aria-hidden className={cn("pointer-events-none absolute z-[var(--z-overlay)] whitespace-nowrap rounded-ui-sm border border-border bg-bg px-2.5 py-1 text-xs text-fg shadow-lg", row < 3 ? "top-full mt-1" : "bottom-full mb-1", flipX)}>
                          {text}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        {legend && (
          <div className="flex items-center justify-end gap-tight text-xs text-muted">
            <span>{lessLabel}</span>
            {keys.map((level) => <span key={level} aria-hidden className={cn(cellBase, levelClass(level))} />)}
            <span>{moreLabel}</span>
          </div>
        )}
      </div>
    );
  },
);
CalendarHeatmap.displayName = "CalendarHeatmap";

export { CalendarHeatmap };
