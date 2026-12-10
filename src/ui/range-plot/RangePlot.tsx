import { forwardRef, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { formatTickNumber } from "../patterns/chart-frame";
import type { ChartToneToken } from "../patterns/chart-frame";
import { buildAxis, DOT_BG, HALO_RING, RING_BORDER, thinTicks } from "./range-scale";
import type { RangeScale } from "./range-scale";

export interface RangePlotRow {
  label: string;
  /** Filled dot (e.g. the median). */
  from: number;
  /** Ring (e.g. p95). */
  to: number;
  /** Text at the row's end. Missing renders a dash. */
  value?: ReactNode;
}

export interface RangePlotProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  rows: RangePlotRow[];
  /** Axis scale. Log needs values > 0; others are not drawn. Default "linear". */
  scale?: RangeScale;
  /** Axis range. Default: fitted to the data (whole decades on log, nice numbers on linear). */
  domain?: [number, number];
  /** Explicit tick values. Default: nice linear ticks / powers of ten (1-2-5 under 3 decades). */
  ticks?: number[];
  /** Tick text. Default: locale number. */
  tickFormat?: (value: number) => string;
  /** Draw the ticks and faint guide lines. Default true. */
  showAxis?: boolean;
  /** `chart-1..8`, or `primary` / `muted`. Default "chart-1". */
  tone?: ChartToneToken;
  /** Faint vertical guide lines behind the rows (the tick labels stay). Default true. */
  guides?: boolean;
  /** Plot-row height: "sm" 1.25rem (stacked layout) / 1.75rem (wide), "md" the default, "lg" taller. */
  rowHeight?: "sm" | "md" | "lg";
  /** Value-column weight. Default "medium". */
  valueWeight?: "normal" | "medium" | "semibold";
  /** Value-column ink. Default "default" (fg). */
  valueTone?: "default" | "muted" | "primary";
  /** A soft ring around the filled (median) dot, in the plot's tone. Default false. */
  halo?: boolean;
  /** Names of the two dots, shown as a key and used in the accessible text ("Median", "p95"). */
  fromLabel?: string;
  toLabel?: string;
  /** Accessible name of the whole plot. */
  label?: string;
}

const DASH = "–";
const DOT = "size-2.5 rounded-full";
const ROW_H = { sm: "h-4 @md:h-5", md: "h-5 @md:h-7", lg: "h-7 @md:h-9" } as const;
const VALUE_W = { normal: "font-normal", medium: "font-medium", semibold: "font-semibold" } as const;
const VALUE_C = { default: "text-fg", muted: "text-muted", primary: "text-primary" } as const;

/**
 * Dumbbell plot. Layout: one CSS grid (label | plot | value) with `grid-cols-subgrid` rows so every
 * row and the axis share column edges. Dots and line are rem-based boxes centred with
 * `top-1/2 -translate-y-1/2` / `-translate-x-1/2` inside a fixed-height row, so they stay on the
 * line at any root font size. Text slots: row labels `truncate` (+ title), values `whitespace-nowrap`.
 * The plot track keeps a floor width, so at very large text the label column yields first.
 */
const RangePlot = forwardRef<HTMLDivElement, RangePlotProps>(
  ({ rows, scale = "linear", domain, ticks, tickFormat = formatTickNumber, showAxis = true, tone = "chart-1", guides = true, rowHeight = "md", valueWeight = "medium", valueTone = "default", halo = false, fromLabel, toLabel, label, className, ...props }, ref) => {
    const axis = buildAxis(scale, rows.flatMap((r) => [r.from, r.to]), domain, ticks);
    const keyed = Boolean(fromLabel || toLabel);
    // Tick labels are thinned to what fits the measured track (large text / narrow screens).
    const trackRef = useRef<HTMLDivElement>(null);
    const [track, setTrack] = useState({ width: 0, font: 12 });
    useEffect(() => {
      const el = trackRef.current;
      if (!el) return;
      const read = (): void => setTrack({ width: el.clientWidth, font: parseFloat(getComputedStyle(el).fontSize) || 12 });
      read();
      const ro = new ResizeObserver(read);
      ro.observe(el);
      return () => ro.disconnect();
    }, [rows.length]);
    const shownTicks = thinTicks(axis.ticks, axis.pos, tickFormat, track.width, track.font);
    if (rows.length === 0) {
      return (
        <div ref={ref} className={cn("text-sm text-muted", className)} {...props}>
          No ranges to show.
        </div>
      );
    }
    return (
      <div ref={ref} className={cn("@container flex min-w-0 flex-col gap-inline", className)} {...props}>
        <div role="group" aria-label={label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-stack gap-y-tight @md:grid-cols-[minmax(0,auto)_minmax(8rem,1fr)_auto]">
          {rows.map((row, i) => {
            const a = axis.pos(row.from);
            const b = axis.pos(row.to);
            const lo = a !== null && b !== null ? Math.min(a, b) : null;
            const hi = a !== null && b !== null ? Math.max(a, b) : null;
            const text = `${row.label}: ${fromLabel ?? "from"} ${tickFormat(row.from)}, ${toLabel ?? "to"} ${tickFormat(row.to)}`;
            return (
              <div key={`${row.label}-${i}`} role="group" aria-label={text} className="col-span-2 grid grid-cols-subgrid items-center gap-y-0.5 @md:col-span-3">
                <span className="col-start-1 row-start-1 min-w-0 truncate text-sm text-secondary-fg" title={row.label}>{row.label}</span>
                <div aria-hidden className={cn("relative col-span-2 row-start-2 mx-1.5 @md:col-span-1 @md:col-start-2 @md:row-start-1", ROW_H[rowHeight])}>
                  {showAxis && guides && shownTicks.map((t) => (
                    <span key={t} className="absolute inset-y-0 w-px -translate-x-1/2 bg-border-subtle" style={{ left: `${(axis.pos(t) ?? 0) * 100}%` }} />
                  ))}
                  {lo !== null && hi !== null && (
                    <span className={cn("absolute top-1/2 h-0.5 -translate-y-1/2", DOT_BG[tone])} style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }} />
                  )}
                  {b !== null && (
                    <span className={cn("absolute top-1/2 -translate-x-1/2 -translate-y-1/2 border-2 bg-surface", DOT, RING_BORDER[tone])} style={{ left: `${b * 100}%` }} />
                  )}
                  {a !== null && (
                    <span className={cn("absolute top-1/2 -translate-x-1/2 -translate-y-1/2", DOT, DOT_BG[tone], halo && HALO_RING[tone])} style={{ left: `${a * 100}%` }} />
                  )}
                </div>
                <span className={cn("col-start-2 row-start-1 ps-1 text-end @md:col-start-3 text-sm tabular-nums whitespace-nowrap", VALUE_W[valueWeight], VALUE_C[valueTone])}>{row.value ?? DASH}</span>
              </div>
            );
          })}
          {showAxis && axis.ticks.length > 0 && (
            <div aria-hidden className="col-span-2 @md:col-span-1 @md:col-start-2">
              <div ref={trackRef} className="relative mx-1.5 h-4 text-xs">
                {shownTicks.map((t) => (
                  <span key={t} className="absolute top-0 -translate-x-1/2 whitespace-nowrap tabular-nums text-muted" style={{ left: `${(axis.pos(t) ?? 0) * 100}%` }}>
                    {tickFormat(t)}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
        {keyed && (
          <div className="flex flex-wrap items-center gap-stack text-xs text-secondary-fg">
            <span className="flex items-center gap-tight"><span aria-hidden className={cn(DOT, "shrink-0", DOT_BG[tone])} />{fromLabel}</span>
            <span className="flex items-center gap-tight"><span aria-hidden className={cn(DOT, "shrink-0 border-2 bg-surface", RING_BORDER[tone])} />{toLabel}</span>
          </div>
        )}
      </div>
    );
  },
);
RangePlot.displayName = "RangePlot";

export { RangePlot };
