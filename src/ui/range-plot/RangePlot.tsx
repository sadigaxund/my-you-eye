import { forwardRef, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { formatTickNumber } from "../patterns/chart-frame";
import type { ChartToneToken } from "../patterns/chart-frame";
import { buildAxis, DOT_BG, RING_BORDER, thinTicks } from "./range-scale";
import type { RangeScale } from "./range-scale";
import { FIXED_VARS, widthVars } from "./RangePlot.styles";
import type { RangeWidth } from "./RangePlot.styles";
import { flushCls, RangePlotRowView } from "./RangePlot.Row";
import { viewOf } from "../../lib/view-of";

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
  /** One labelled range per row; an empty list shows a "no ranges" message. */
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
  /** `chart-1..8`, `primary` / `muted`, or `success` / `warning` / `danger`. Default "chart-1". */
  tone?: ChartToneToken;
  /** Faint vertical guide lines behind the rows (the tick labels stay). Default true. */
  guides?: boolean;
  /** Plot-row height: "sm" 1.25rem (stacked layout) / 1.75rem (wide), "md" the default, "lg" taller. */
  rowHeight?: "sm" | "md" | "lg";
  /** Value-column weight. Default "medium". */
  valueWeight?: "normal" | "medium" | "semibold";
  /** Value-column ink. Default "default" (fg). */
  valueTone?: "default" | "muted" | "primary";
  /** Ring around the filled (median) dot. `true` / `"tone"` = a soft 4px tint of the plot's tone; `"surface"` = a 2px ring in the card colour, so the dot separates from the rail and the range line. Default false. */
  halo?: boolean | "tone" | "surface";
  /** Dot diameter: `sm` 10px (default) or `md` 12px, both dots. */
  dotSize?: "sm" | "md";
  /** A 2px secondary line across the whole plot width, behind the range line. Default false. */
  rail?: boolean;
  /** Range line: `solid` (default) = the tone, `soft` = the tone at 45%. */
  range?: "solid" | "soft";
  /** Minimum distance (rem) from the filled dot to the ring, in the plot's own width: `max(calc(a% + 1rem), b%)`. Equal values then still show two dots. Default 0. */
  minGap?: number;
  /** `inset` (default) = 6px each side so a dot never touches the edge. `flush` = the rail and range run edge to edge. */
  edge?: "inset" | "flush";
  /** `stack` (default) = below 28rem of the plot's own width the label sits above the plot. `inline` = label | plot | value on one line at every width. */
  layout?: "stack" | "inline";
  /** `auto` (default) = columns sized from the widest label / value. `fixed` = `labelWidth` / `valueWidth`, independent of the data. */
  columns?: "auto" | "fixed";
  /** With `columns="fixed"`: any CSS length, or `{ base, sm }` (`sm` from a 24rem container up). Defaults to auto. */
  labelWidth?: RangeWidth;
  /** With `columns="fixed"`: width of the value column, a CSS length or `{ base, sm }`. */
  valueWidth?: RangeWidth;
  /** Gap between the label, plot and value columns: `default` 12px, `sm` 10px. */
  columnGap?: "default" | "sm";
  /** Text size of the label / value column: `xs` 12px, `sm` 13px, `md` 14px (default). */
  labelSize?: "xs" | "sm" | "md";
  /** Text size of the value column: "xs", "sm" or "md"; default follows `labelSize`. */
  valueSize?: "xs" | "sm" | "md";
  /** Label ink: `secondary` (default), `fg` or `muted`. */
  labelTone?: "secondary" | "fg" | "muted";
  /** Names of the two dots, shown as a key and used in the accessible text ("Median", "p95"). */
  fromLabel?: string;
  /** Name of the range's end dot, shown in the key and read out. */
  toLabel?: string;
  /** Text shown without rows; default "No ranges to show.". */
  emptyTitle?: string;
  /** Accessible name of the whole plot. */
  label?: string;
}

const DOT = "size-2.5 rounded-full";

/**
 * Dumbbell plot. Layout: one CSS grid (label | plot | value) with `grid-cols-subgrid` rows so every
 * row and the axis share column edges. Dots and line are rem-based boxes centred with
 * `top-1/2 -translate-y-1/2` / `-translate-x-1/2` inside a fixed-height row, so they stay on the
 * line at any root font size. Text slots: row labels `truncate` (+ title), values `whitespace-nowrap`.
 * The plot track keeps a floor width, so at very large text the label column yields first.
 */
const RangePlot = forwardRef<HTMLDivElement, RangePlotProps>(
  ({ rows, scale = "linear", domain, ticks, tickFormat = formatTickNumber, showAxis = true, tone = "chart-1", guides = true, rowHeight = "md", valueWeight = "medium", valueTone = "default", halo = false, dotSize = "sm", rail = false, range = "solid", minGap = 0, edge = "inset", layout = "stack", columns = "auto", columnGap = "default", labelWidth, valueWidth, labelSize = "md", valueSize = "md", labelTone = "secondary", fromLabel, toLabel, emptyTitle = "No ranges to show.", label, className, ...props }, ref) => {
    const axis = buildAxis(scale, rows.flatMap((r) => [r.from, r.to]), domain, ticks);
    const keyed = Boolean(fromLabel || toLabel);
    // Tick labels are thinned to what fits the measured track (large text / narrow screens).
    const trackRef = useRef<HTMLDivElement>(null);
    const [track, setTrack] = useState({ width: 0, font: 12 });
    useEffect(() => {
      const el = trackRef.current;
      if (!el) return;
      // A width of 0 means hidden (`display: none`): keep the last one, so ticks stay thinned when shown.
      const read = (): void => {
        if (el.clientWidth > 0) setTrack({ width: el.clientWidth, font: parseFloat(viewOf(el).getComputedStyle(el).fontSize) || 12 });
      };
      read();
      const ro = new (viewOf(el).ResizeObserver)(read);
      ro.observe(el);
      return () => ro.disconnect();
    }, [rows.length]);
    const inline = layout === "inline";
    const fixed = columns === "fixed";
    const rowOpts = { tone, inline, fixed, flush: edge === "flush", rowHeight, dotSize, halo, rail, soft: range === "soft", minGap, guides: showAxis && guides, labelSize, valueSize, labelTone, valueWeight, valueTone };
    const shownTicks = thinTicks(axis.ticks, axis.pos, tickFormat, track.width, track.font);
    if (rows.length === 0) {
      return (
        <div ref={ref} className={cn("text-sm text-muted", className)} {...props}>
          {emptyTitle}
        </div>
      );
    }
    return (
      <div ref={ref} className={cn("@container flex min-w-0 flex-col gap-inline", className)} {...props}>
        <div
          role="group"
          aria-label={label}
          style={fixed ? widthVars(labelWidth, valueWidth) : undefined}
          className={cn(
            "grid items-center",
            columnGap === "sm" ? "gap-x-2.5" : "gap-x-stack",
            inline ? "grid-cols-[minmax(0,auto)_minmax(4rem,1fr)_auto]" : "grid-cols-[minmax(0,1fr)_auto] gap-y-tight @md:grid-cols-[minmax(0,auto)_minmax(8rem,1fr)_auto]",
            fixed && (inline ? "grid-cols-[var(--rp-lw)_minmax(0,1fr)_var(--rp-vw)]" : "@md:grid-cols-[var(--rp-lw)_minmax(0,1fr)_var(--rp-vw)]"),
            fixed && FIXED_VARS,
          )}
        >
          {rows.map((row, i) => (
            <RangePlotRowView
              key={`${row.label}-${i}`}
              label={row.label}
              value={row.value}
              a={axis.pos(row.from)}
              b={axis.pos(row.to)}
              guideAt={showAxis ? shownTicks : []}
              axis={axis}
              aria={`${row.label}: ${fromLabel ?? "from"} ${tickFormat(row.from)}, ${toLabel ?? "to"} ${tickFormat(row.to)}`}
              {...rowOpts}
            />
          ))}
          {showAxis && axis.ticks.length > 0 && (
            <div aria-hidden className={inline ? "col-start-2" : "col-span-2 @md:col-span-1 @md:col-start-2"}>
              <div ref={trackRef} className={cn("relative h-4 text-xs", flushCls(edge === "flush"))}>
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
