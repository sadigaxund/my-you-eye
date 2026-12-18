import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { DOT_BG, DOT_BG_SOFT, HALO_RING, RING_BORDER } from "./range-scale";
import type { Axis } from "./range-scale";
import type { ChartToneToken } from "../patterns/chart-frame";
import { DOT_SIZE, LABEL_TONE, ROW_H, ROW_H_INLINE, TEXT_SIZE, VALUE_C, VALUE_W } from "./RangePlot.styles";

const DASH = "–";

export interface RangePlotRowViewProps {
  label: string;
  value?: ReactNode;
  a: number | null;
  b: number | null;
  /** Tick positions for the guide lines (already thinned). */
  guideAt: number[];
  axis: Axis;
  tone: ChartToneToken;
  aria: string;
  inline: boolean;
  /** Fixed value column: the value truncates (full text in `title`) instead of widening it. */
  fixed: boolean;
  flush: boolean;
  rowHeight: "sm" | "md" | "lg";
  dotSize: "sm" | "md";
  halo: boolean | "tone" | "surface";
  rail: boolean;
  soft: boolean;
  minGap: number;
  guides: boolean;
  labelSize: "xs" | "sm" | "md";
  valueSize: "xs" | "sm" | "md";
  labelTone: "secondary" | "fg" | "muted";
  valueWeight: "normal" | "medium" | "semibold";
  valueTone: "default" | "muted" | "primary";
}

/** One dumbbell row: label | plot | value on a subgrid, so every row shares the plot's column edges. */
export function RangePlotRowView(p: RangePlotRowViewProps): ReactNode {
  const { a, b, tone, inline, minGap } = p;
  const lo = a !== null && b !== null ? Math.min(a, b) : null;
  const hi = a !== null && b !== null ? Math.max(a, b) : null;
  // minGap: the ring never sits closer than `minGap` rem to the filled dot, on the side it already lies on.
  const forward = a === null || b === null || b >= a;
  const ringLeft = a !== null && b !== null && minGap > 0
    ? forward ? `max(calc(${a * 100}% + ${minGap}rem), ${b * 100}%)` : `min(calc(${a * 100}% - ${minGap}rem), ${b * 100}%)`
    : b !== null ? `${b * 100}%` : undefined;
  const dot = cn("rounded-full", DOT_SIZE[p.dotSize]);
  return (
    <div role="group" aria-label={p.aria} className={cn("grid grid-cols-subgrid items-center", inline ? "col-span-3 py-2" : "col-span-2 gap-y-0.5 @md:col-span-3")}>
      <span className={cn("col-start-1 row-start-1 min-w-0 truncate", TEXT_SIZE[p.labelSize], LABEL_TONE[p.labelTone])} title={p.label}>{p.label}</span>
      <div
        aria-hidden
        className={cn("relative", flushCls(p.flush), inline ? cn("col-start-2 row-start-1", ROW_H_INLINE[p.rowHeight]) : cn("col-span-2 row-start-2 @md:col-span-1 @md:col-start-2 @md:row-start-1", ROW_H[p.rowHeight]))}
      >
        {p.rail && <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-secondary" />}
        {p.guides && p.guideAt.map((t) => (
          <span key={t} className="absolute inset-y-0 w-px -translate-x-1/2 bg-border-subtle" style={{ left: `${(p.axis.pos(t) ?? 0) * 100}%` }} />
        ))}
        {lo !== null && hi !== null && (
          <span className={cn("absolute top-1/2 h-0.5 -translate-y-1/2", p.soft ? DOT_BG_SOFT[tone] : DOT_BG[tone])} style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }} />
        )}
        {b !== null && (
          <span className={cn("absolute top-1/2 -translate-x-1/2 -translate-y-1/2 box-border border-2 bg-surface", dot, RING_BORDER[tone])} style={{ left: ringLeft }} />
        )}
        {a !== null && (
          <span
            className={cn("absolute top-1/2 -translate-x-1/2 -translate-y-1/2", dot, DOT_BG[tone], p.halo === "surface" ? "ring-2 ring-surface" : p.halo && HALO_RING[tone])}
            style={{ left: `${a * 100}%` }}
          />
        )}
      </div>
      <span
        title={p.fixed && typeof p.value === "string" ? p.value : undefined}
        className={cn(
          "ps-1 text-end tabular-nums whitespace-nowrap",
          inline ? "col-start-3 row-start-1" : "col-start-2 row-start-1 @md:col-start-3",
          p.fixed && "min-w-0 truncate",
          TEXT_SIZE[p.valueSize], VALUE_W[p.valueWeight], VALUE_C[p.valueTone],
        )}
      >
        {p.value ?? DASH}
      </span>
    </div>
  );
}

export const flushCls = (flush: boolean): string => (flush ? "" : "mx-1.5");
