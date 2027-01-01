import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Legend } from "../legend";
import type { LegendItem, LegendProps } from "../legend";
import { chartColorToken, chartToneBg, formatTickNumber } from "../patterns/chart-frame";
import type { ChartToneToken } from "../patterns/chart-frame";

export interface MeterItem {
  label: string;
  /** Size of this part, in the same unit as `max`. Negative / non-finite values count as 0. */
  value: number;
  /** Chart colour slot, `primary` / `muted`, or a status: `success` / `warning` / `danger`.
   *  Default: the item's index through the categorical palette. */
  tone?: ChartToneToken;
}

// Track = the remainder when `max` leaves room. xs is a flush square-ended line
// (can sit on a card's top edge); sm/md are rounded pills. Heights mirror Progress.
const meterVariants = cva("flex w-full gap-0.5 overflow-hidden", {
  variants: {
    size: { xs: "h-0.5", sm: "h-1", md: "h-2" },
    // round = pill ends (xs stays a flush line); square = hard corners at every size.
    shape: { round: "", square: "rounded-none" },
  },
  compoundVariants: [{ size: ["sm", "md"], shape: "round", class: "rounded-full" }],
  defaultVariants: { size: "md", shape: "round" },
});

export interface MeterProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children">,
    VariantProps<typeof meterVariants> {
  /** Segments of the bar, drawn in order. */
  items: MeterItem[];
  /** Custom bar height, any CSS length ("0.375rem", "var(--spacing-3)"); overrides `size`'s height. Keep it rem-based so it scales with text. */
  height?: string;
  /** Whole = `max`; what the parts don't use is drawn as the track. Default: the sum of the parts (no track). */
  max?: number;
  /**
   * `flat` (default) = flush rectangles, the unused part is its own track segment. `round` = every
   * segment a pill; `square` = hard-cornered segments. In `round` / `square` the track is the
   * container itself (no gap before it) and a segment is exactly `value / max` of the bar, so a
   * lone fill makes a pill progress bar. `shape` still rounds (or squares) the track.
   */
  segmentShape?: "flat" | "round" | "square";
  /** Render "■ label value" keys under the bar (plus the remainder when `max` leaves one). */
  legend?: boolean;
  /** Legend density: `compact` = 8px swatch, 6px swatch gap, 16px / 2px key gaps and a 6px bar-to-legend gap. */
  legendSize?: LegendProps["size"];
  /** Legend label ink: `default` or `muted`. */
  legendTone?: LegendProps["tone"];
  /** Legend value ink: `default` (fg, medium) or `muted` (muted, regular: "Kept 2.1 GB" as one muted run). */
  legendValueTone?: LegendProps["valueTone"];
  /** Lay the legend out in this many equal columns, names cut and values at the column's end
   *  (Legend's `columns`). No width cap of its own: limit it from outside. */
  legendColumns?: number;
  /** Formats legend values and the accessible text. Default: locale number. */
  valueFormat?: (value: number) => string;
  /** Legend / accessible name of the remainder. Default "Free". */
  remainderLabel?: string;
  /** Read out when every part is zero; default "No data". */
  emptyTitle?: string;
  /** Accessible name of the meter (what is being measured). */
  label?: string;
}

const clean = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 0);

/**
 * Proportional stacked bar: segments are sized by value (flex-grow from a zero basis, so the
 * 2px gaps never skew the proportions). Accessibility: ONE `role="meter"` whose `aria-valuenow`
 * is the sum of the parts and whose `aria-valuetext` lists every part ("Kept 19, Automatic 3,
 * Free 78") — a single announced widget instead of N unlabeled divs; segments are aria-hidden.
 * Text slots: legend labels wrap anywhere, or truncate with `legendColumns` (see Legend); segment `title` shows "label: value".
 */
const Meter = forwardRef<HTMLDivElement, MeterProps>(
  ({ items, max, legend = false, segmentShape = "flat", legendSize, legendTone, legendValueTone, legendColumns, valueFormat = formatTickNumber, remainderLabel = "Free", emptyTitle = "No data", label, size, shape, height, className, ...props }, ref) => {
    const parts = items.map((item, i) => ({ ...item, value: clean(item.value), tone: item.tone ?? chartColorToken(i) }));
    const sum = parts.reduce((total, p) => total + p.value, 0);
    const whole = max !== undefined ? Math.max(clean(max), sum) : sum;
    const rest = whole - sum;
    const empty = whole === 0;
    const shown = parts.filter((p) => p.value > 0);

    const flat = segmentShape === "flat";
    const text = empty
      ? emptyTitle
      : [...parts.map((p) => `${p.label} ${valueFormat(p.value)}`), ...(rest > 0 ? [`${remainderLabel} ${valueFormat(rest)}`] : [])].join(", ");

    const keys: LegendItem[] = [
      ...parts.map((p) => ({ label: p.label, token: p.tone, value: valueFormat(p.value) })),
      ...(rest > 0 && max !== undefined ? [{ label: remainderLabel, value: valueFormat(rest) }] : []),
    ];

    return (
      <div className={cn("flex flex-col", legendSize === "compact" ? "gap-1.5" : "gap-inline", className)} {...props}>
        <div
          ref={ref}
          role="meter"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={whole}
          aria-valuenow={sum}
          aria-valuetext={text}
          className={cn(meterVariants({ size, shape }), !flat && "bg-secondary")}
          style={height ? { height } : undefined}
        >
          {shown.map((p, i) => (
            <div
              key={`${p.label}-${i}`}
              aria-hidden
              title={`${p.label}: ${valueFormat(p.value)}`}
              className={cn("h-full min-w-px", flat ? "basis-0" : "grow-0", segmentShape === "round" && "rounded-full", chartToneBg(p.tone))}
              style={flat ? { flexGrow: p.value } : { flexBasis: `${(p.value / whole) * 100}%` }}
            />
          ))}
          {flat && rest > 0 && <div aria-hidden className="h-full basis-0 bg-secondary" style={{ flexGrow: rest }} />}
          {flat && empty && <div aria-hidden className="h-full flex-1 bg-secondary" />}
        </div>
        {legend && keys.length > 0 && <Legend items={keys} size={legendSize} tone={legendTone} valueTone={legendValueTone} columns={legendColumns} />}
      </div>
    );
  },
);
Meter.displayName = "Meter";

export { Meter, meterVariants };
