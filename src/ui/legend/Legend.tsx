import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { chartToneBg } from "../patterns/chart-frame/chart-tokens";
import type { ChartToneToken } from "../patterns/chart-frame/chart-tokens";

export interface LegendItem {
  label: string;
  /** Swatch colour. Omit for an empty-track swatch (secondary fill + border), e.g. a "Free" remainder. */
  token?: ChartToneToken;
  /** Optional value shown after the label in tabular, medium-weight text ("Kept 19"). */
  value?: string;
}

export interface LegendProps extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
  /** Legend entries; their labels must be unique. */
  items: LegendItem[];
  /** Swatch shape — "rect" for bar/area fills, "line" for line series, "dot"
   * for point/scatter series. Purely visual; never changes what the swatch
   * colors. Default "rect". */
  swatch?: "rect" | "line" | "dot";
  /** Direction of the entries; default "horizontal", overridden by `columns`. */
  orientation?: "horizontal" | "vertical";
  /** Optional cap on each entry's label width (any CSS length, e.g. "8rem"). A longer label
   *  truncates with an ellipsis and shows the full text on hover (`title`). Default: no cap. */
  itemMaxWidth?: string;
  /**
   * `default` = today's roomy legend. `compact` = a dense key for a small card: 8px swatch, 6px
   * swatch-to-text gap, 16px between keys and 2px between wrapped lines.
   */
  size?: "default" | "compact";
  /** Ink of the label. `default` = secondary-fg; `muted` = the muted token. */
  tone?: "default" | "muted";
  /** Ink of `item.value`. `default` = fg, medium, tabular; `muted` = muted, regular weight (reads as one run with the label). */
  valueTone?: "default" | "muted";
  /**
   * Lay the entries out in this many equal columns (24px apart, rows 6px apart) instead of
   * wrapping where the text ends: the label is cut with an ellipsis, the value sits at the
   * column's end and never wraps, so nothing moves when a number gets longer. Overrides
   * `orientation`. Has no width cap of its own: limit it from outside (`className="max-w-md"`).
   */
  columns?: number;
}

// Text never wears the series color (dataviz skill, marks-and-anatomy.md):
// the swatch carries identity, the label stays in text-secondary ink.
const Legend = forwardRef<HTMLUListElement, LegendProps>(
  ({ items, swatch = "rect", orientation = "horizontal", itemMaxWidth, size = "default", tone = "default", valueTone = "default", columns, className, style, ...props }, ref) => {
    const cols = columns !== undefined && columns >= 1 ? Math.floor(columns) : 0;
    const valueInk = valueTone === "muted" ? "font-normal text-muted" : "font-medium text-fg";
    return (
      <ul
        ref={ref}
        className={cn(
          "text-xs",
          cols
            ? "grid w-full items-center gap-x-6 gap-y-1.5"
            : cn("flex flex-wrap items-center", size === "compact" ? "gap-x-4 gap-y-0.5" : "gap-stack", orientation === "vertical" && "flex-col items-start"),
          tone === "muted" ? "text-muted" : "text-secondary-fg",
          className,
        )}
        style={cols ? { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, ...style } : style}
        {...props}
      >
        {items.map((item) => (
          <li key={item.label} className={cn("flex max-w-full items-center gap-tight", (itemMaxWidth || cols) && "min-w-0")}>
            <span
              aria-hidden
              className={cn(
                item.token ? chartToneBg(item.token) : "border border-muted bg-secondary",
                "shrink-0",
                size === "compact" && "me-0.5",
                swatch === "dot" && "size-2 rounded-full",
                swatch === "rect" && (size === "compact" ? "size-2" : "size-2.5") + " rounded-ui-sm",
                swatch === "line" && "h-0.5 w-3 rounded-full",
              )}
            />
            {itemMaxWidth || cols ? (
              // Capped label: truncate inside the caller's max width; full text in title.
              <span dir={cols ? "auto" : undefined} className="min-w-0 truncate whitespace-nowrap text-trim-line" style={{ maxWidth: itemMaxWidth }} title={item.label}>{item.label}</span>
            ) : (
              // Uncapped label: wraps anywhere inside the li (li is capped at the legend's width).
              <span className="min-w-0 wrap-anywhere text-trim-line">{item.label}</span>
            )}
            {item.value !== undefined &&
              (cols ? (
                // The margin sits on the outer span so it follows the legend's direction; the text
                // keeps its own ("1.2 GB" stays in that order under rtl). Capped at 2/3 of the column.
                <span className={cn("ms-auto flex max-w-2/3 shrink-0 ps-1 tabular-nums", valueInk)}>
                  <span dir="auto" className="min-w-0 truncate whitespace-nowrap text-trim-line" title={item.value}>{item.value}</span>
                </span>
              ) : (
                <span className={cn("shrink-0 tabular-nums text-trim-line", valueInk)}>{item.value}</span>
              ))}
          </li>
        ))}
      </ul>
    );
  },
);
Legend.displayName = "Legend";

export { Legend };
