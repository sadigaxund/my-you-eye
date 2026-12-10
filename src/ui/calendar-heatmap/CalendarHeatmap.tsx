import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent } from "react";
import { cn } from "../../lib/cn";
import { formatTickNumber } from "../patterns/chart-frame";
import { Tooltip, TooltipProvider } from "../tooltip";
import { keyOf, levelFor, localDay, monthStartsByColumn, parseKey, todayDay, weekStarts, weekday } from "./calendar-math";
import type { WeekStart } from "./calendar-math";
import { GAP_REM, useFitWeeks } from "./CalendarHeatmap.fluid";
import { RAMPS, showsWeekday } from "./CalendarHeatmap.ramp";
import type { WeekdayLabels } from "./CalendarHeatmap.ramp";

export type CalendarHeatmapEntries = Record<string, number> | ReadonlyArray<readonly [string, number]>;

export interface CalendarHeatmapProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Value per day, keyed "YYYY-MM-DD" — a record or `[date, value][]` (repeated dates add up). Days not listed are 0. */
  values: CalendarHeatmapEntries;
  /** Last day shown: "YYYY-MM-DD" or a `Date` (read in the viewer's local calendar). Default: today (local). Days after it stay blank. */
  end?: string | Date;
  /** Columns (Monday/Sunday-based weeks), the last one containing `end`. Default 53; clamped to 1-120. */
  weeks?: number;
  weekStart?: WeekStart;
  /** Colour steps INCLUDING the empty one (so 5 = empty + 4 steps of the primary colour at rising opacity). Default 5; clamped to 2-8. */
  levels?: number;
  /** Square cells that fill the container's width instead of fixed cells that scroll. `weeks` becomes the MAXIMUM: as many of the most recent weeks as fit at `minCell` are shown (53 on a wide column, ~26 on a phone). Default false. */
  fluid?: boolean;
  /** Fluid mode only: the smallest cell edge, in rem, before older weeks are dropped. Default 0.75 (the fixed cell size). */
  minCell?: number;
  /** Fluid mode only: the largest cell edge, in rem, so few weeks do not blow up into giant squares. Default 2; `Infinity` removes the cap. */
  maxCell?: number;
  /** Weekday names at the start of each row: "alternate" (default), "all", "none", or the weekdays to name (0 = Sunday). */
  weekdays?: WeekdayLabels;
  /** Value that maps to the strongest step. Default: the largest value shown. */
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
  /** The cells after `end` in the last column: "blank" (default) leaves them empty; "wrap" treats the grid as a cycle and
   *  fills them with the same weekdays from the FIRST column (`weeks - 1` weeks earlier; with 53 weeks, the same dates a
   *  year back), so the grid is a full rectangle. Wrapped cells repeat days already shown: same colour and tooltip,
   *  but hidden from assistive tech and skipped by the keyboard. */
  trailing?: "blank" | "wrap";
}

const clampInt = (n: number | undefined, lo: number, hi: number, dflt: number): number =>
  Math.min(hi, Math.max(lo, Number.isFinite(n) ? Math.round(n as number) : dflt));

function toDay(end: string | Date | undefined): number {
  if (end instanceof Date) return localDay(end);
  const parsed = end === undefined ? NaN : parseKey(end);
  return Number.isNaN(parsed) ? todayDay() : parsed;
}

const cellBase = "rounded-cell border";
const CELL_FIXED = "size-3 shrink-0";
const CELL_FLUID = "aspect-square w-full min-w-0";
const EMPTY = "border-border bg-secondary";

/**
 * Day-by-day activity calendar. Dates are plain calendar days (UTC-based day numbers, see
 * calendar-math.ts): no time-zone or DST drift; only the default `end` reads the viewer's local date.
 * Hover/focus tooltips use the library Tooltip (one Radix root per day; the popup only mounts while open). Layout is rem-based (cells scale with text) and scrolls horizontally in a plain `overflow-auto`
 * box, starting at the newest week. Accessibility: an ARIA grid with ONE tab stop (roving
 * tabindex, arrow keys / Home / End); every cell carries "date: value" as its label and shows the
 * same text in a tooltip on hover or focus. `fluid` swaps the fixed 12px cells for a CSS grid of square cells that fill the width; a ResizeObserver
 * (CalendarHeatmap.fluid.ts) picks how many recent weeks fit at `minCell`, capped by `weeks`, with cells capped at `maxCell`. Month labels sit over the column containing the 1st.
 */
const CalendarHeatmap = forwardRef<HTMLDivElement, CalendarHeatmapProps>(
  (
    { values, end, weeks: weeksProp = 53, weekStart = "monday", levels: levelsProp = 5, fluid = false, minCell = 0.75, maxCell = 2, weekdays = "alternate", max: maxProp, valueFormat = formatTickNumber, legend = false, locale, lessLabel = "Less", moreLabel = "More", label = "Activity calendar", trailing = "blank", className, ...props },
    ref,
  ) => {
    const maxWeeks = clampInt(weeksProp, 1, 120, 53);
    const steps = clampInt(levelsProp, 2, 8, 5) - 1;
    const ramp = RAMPS[steps];
    const endDay = toDay(end);
    const [active, setActive] = useState<{ col: number; row: number } | null>(null);
    const plotRef = useRef<HTMLDivElement>(null);
    const fit = useFitWeeks(plotRef, fluid, maxWeeks, minCell);
    const weeks = fluid && fit ? fit : maxWeeks;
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
    const cur = active ? { col: Math.min(active.col, weeks - 1), row: Math.min(active.row, active.col >= weeks - 1 ? lastRow : 6) } : { col: weeks - 1, row: lastRow };

    const shownMax = useMemo(() => {
      let m = 0;
      for (const s of starts) for (let r = 0; r < 7; r++) if (s + r <= endDay) m = Math.max(m, byDay.get(s + r) ?? 0);
      return m;
    }, [starts, endDay, byDay]);
    const scaleMax = maxProp !== undefined && maxProp > 0 ? maxProp : shownMax;

    const fmtDate = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "short", year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }), [locale]);
    const fmtMonth = useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }), [locale]);
    const fmtWeekday = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }), [locale]);
    const at = (day: number): Date => new Date(day * 86_400_000);
    const levelClass = (level: number): string => (level === 0 ? EMPTY : cn("border-transparent", ramp[level - 1]));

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

    const cols = { gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` };
    const keys = [...Array(steps + 1).keys()];
    return (
      <div ref={ref} className={cn("flex max-w-full min-w-0 flex-col gap-inline", fluid ? "w-full" : "w-fit", className)} {...props}>
        <TooltipProvider delayDuration={100}>
          <div className="flex min-w-0">
            {/* Weekday names live OUTSIDE the scroller so they stay put while the weeks scroll. */}
            {weekdays !== "none" && (
              <div aria-hidden className="flex shrink-0 flex-col gap-0.5 pe-1 text-xs leading-none text-muted">
                <div className="h-4" />
                <div className={fluid ? "grid flex-1 grid-rows-7 gap-0.5" : "contents"}>
                  {[0, 1, 2, 3, 4, 5, 6].map((row) => (
                    <div key={row} className={cn("flex w-8 items-center", !fluid && "h-3")}>{showsWeekday(weekdays, row, first) ? fmtWeekday.format(at(starts[0] + row)) : null}</div>
                  ))}
                </div>
              </div>
            )}
            <div
              ref={(el) => {
                scroller.current = el;
                plotRef.current = el;
              }}
              className={cn("min-w-0", fluid ? "flex-1" : "overflow-auto")}
            >
              <div role="grid" aria-label={label} onKeyDown={move} className={cn("relative flex flex-col gap-0.5", fluid ? "w-full" : "w-max pe-panel")} style={fluid && Number.isFinite(maxCell) ? { maxWidth: `${weeks * maxCell + (weeks - 1) * GAP_REM}rem` } : undefined}>
                <div aria-hidden className={cn("h-4 items-end gap-0.5", fluid ? "grid" : "flex")} style={fluid ? cols : undefined}>
                  {starts.map((s, col) => (
                    <div key={s} className={cn("relative h-4", fluid ? "min-w-0" : "w-3 shrink-0")}>
                      {months[col] !== null && <span className="absolute bottom-0 start-0 whitespace-nowrap text-xs leading-none text-muted">{fmtMonth.format(new Date(Date.UTC(2000, months[col] as number, 1)))}</span>}
                    </div>
                  ))}
                </div>
                {[0, 1, 2, 3, 4, 5, 6].map((row) => (
                  <div key={row} role="row" className={cn("gap-0.5", fluid ? "grid" : "flex items-center")} style={fluid ? cols : undefined}>
                    {starts.map((s, col) => {
                      const day = s + row;
                      if (day > endDay) {
                        if (trailing !== "wrap" || weeks < 2) return <div key={col} role="gridcell" aria-hidden className={fluid ? CELL_FLUID : CELL_FIXED} />;
                        // Wrap: repeat the same weekday from the first column, a full cycle back.
                        const twin = day - (weeks - 1) * 7;
                        return (
                          <Tooltip key={col} content={`${fmtDate.format(at(twin))}: ${valueFormat(byDay.get(twin) ?? 0)}`}>
                            <div role="gridcell" aria-hidden data-date={keyOf(twin)} data-wrapped="" className={cn(cellBase, fluid ? CELL_FLUID : CELL_FIXED, levelClass(levelFor(byDay.get(twin) ?? 0, scaleMax, steps)))} />
                          </Tooltip>
                        );
                      }
                      const text = `${fmtDate.format(at(day))}: ${valueFormat(byDay.get(day) ?? 0)}`;
                      return (
                        <Tooltip key={col} content={text}>
                          <div
                            role="gridcell"
                            ref={(el) => {
                              if (el) cells.current.set(`${col}-${row}`, el);
                              else cells.current.delete(`${col}-${row}`);
                            }}
                            tabIndex={cur.col === col && cur.row === row ? 0 : -1}
                            aria-label={text}
                            data-date={keyOf(day)}
                            onFocus={() => setActive({ col, row })}
                            className={cn("focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring", cellBase, fluid ? CELL_FLUID : CELL_FIXED, levelClass(levelFor(byDay.get(day) ?? 0, scaleMax, steps)))}
                          />
                        </Tooltip>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TooltipProvider>
        {legend && (
          <div className="flex items-center justify-end gap-tight text-xs text-muted">
            <span>{lessLabel}</span>
            {keys.map((level) => <span key={level} aria-hidden className={cn(cellBase, CELL_FIXED, levelClass(level))} />)}
            <span>{moreLabel}</span>
          </div>
        )}
      </div>
    );
  },
);
CalendarHeatmap.displayName = "CalendarHeatmap";

export { CalendarHeatmap };
