import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { StatCard } from "../stat-card";
import type { StatCardDelta, StatCardProps, StatCardSparklineProps } from "../stat-card";

export interface StatGridItem {
  label: string;
  /** Widened from `string` to `ReactNode` alongside StatCard's own `value`
   * — lets a caller (e.g. `StatScene`) drop in a live `CountUp` per tile. */
  value: ReactNode;
  delta?: StatCardDelta;
  /** Forwarded to StatCard `detail` (not rendered in compact density). */
  detail?: ReactNode;
  /** Forwarded to StatCard `footer`, bottom-aligned across the row (not rendered in compact density). */
  footer?: ReactNode;
  icon?: ReactNode;
  sparkline?: StatCardSparklineProps;
  /**
   * Forwarded to the tile's own `StatCard` root. The one intentional escape
   * hatch on an otherwise data-only item shape — for a caller driving a
   * genuinely dynamic, computed value (a per-tile stagger's entrance
   * opacity/transform while it's mid-reveal), not for design values (those
   * still belong in tokens.css, never here).
   */
  style?: CSSProperties;
}

export interface StatGridProps extends HTMLAttributes<HTMLDivElement> {
  items: StatGridItem[];
  /** Column count at the widest breakpoint. Fewer columns at narrower widths. Default 4. */
  columns?: 2 | 3 | 4 | 5 | 6;
  /** Forwarded to every StatCard. Default "md". */
  size?: "sm" | "md" | "lg";
  /**
   * `default` = a bordered StatCard per item. `compact` = borderless inline
   * figures (value `text-base font-semibold` over a muted `text-xs` label,
   * tighter gap) for narrow settings rows; `size`, `delta`, `detail`, `footer`, `icon` and
   * `sparkline` are not rendered in compact mode.
   */
  density?: "default" | "compact";
  /**
   * What `columns` responds to. `viewport` (default) = today's `sm:`/`lg:`
   * breakpoints. `container` = the same steps driven by the grid's own width
   * via container queries (`@sm` and `@2xl` of an `@container` wrapper), so a
   * 3-column grid in a 400px sidebar on a wide screen does not claim three
   * wide cards. In container mode the wrapper (which receives `ref`,
   * `className` and rest props) contains the grid.
   */
  responsive?: "viewport" | "container";
  /** Inline alignment of every tile's content (default, compact and StatCard). `start` (default), `center` or `end`; logical, so RTL-aware. */
  align?: "start" | "center" | "end";
  /** Forwarded to every StatCard (default density only). See StatCard: `iconSize`, `numerals`, `detailWrap`, `prefer`. */
  iconSize?: StatCardProps["iconSize"];
  numerals?: StatCardProps["numerals"];
  detailWrap?: StatCardProps["detailWrap"];
  prefer?: StatCardProps["prefer"];
}

const COMPACT_ALIGN = { start: "items-start text-start", center: "items-center text-center", end: "items-end text-end" } as const;

// Literal per-column class strings (never interpolated — the Tailwind
// scanner can't see a templated class name), same pattern as
// connection-line's KIND_STYLES / graph-node's ACCENT_BORDER. Exported so a
// caller that needs the identical grid wrapper around hand-rendered tiles
// (StatScene, when a tile needs its own hook-driven progress that can't
// flow through a plain data prop) never re-derives this literal map.
export const STAT_GRID_COLUMNS_CLASS: Record<NonNullable<StatGridProps["columns"]>, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5",
  6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-6",
};

// Container-query mirror of the map above (container-width equivalents of
// sm = @sm, lg = @2xl). Literal strings for the Tailwind scanner.
const STAT_GRID_CONTAINER_COLUMNS_CLASS: Record<NonNullable<StatGridProps["columns"]>, string> = {
  2: "grid-cols-1 @sm:grid-cols-2",
  3: "grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-3",
  4: "grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-4",
  5: "grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-5",
  6: "grid-cols-1 @sm:grid-cols-2 @2xl:grid-cols-6",
};

const StatGrid = forwardRef<HTMLDivElement, StatGridProps>(
  ({ className, items, columns = 4, size = "md", density = "default", responsive = "viewport", align = "start", iconSize, numerals, detailWrap, prefer, ...props }, ref) => {
    const compact = density === "compact";
    const columnsClass = (responsive === "container" ? STAT_GRID_CONTAINER_COLUMNS_CLASS : STAT_GRID_COLUMNS_CLASS)[columns];
    const grid = (
      <div
        ref={responsive === "container" ? undefined : ref}
        className={cn("grid", compact ? "gap-inline" : "gap-panel", columnsClass, responsive === "viewport" && className)}
        {...(responsive === "viewport" ? props : {})}
      >
        {items.map((item, i) =>
          compact ? (
            // Value: nowrap + truncate (+ title when plain text). Label: truncate.
            // max-w-full: items-start/center/end shrink-wrap the lines, so cap them at the column or truncate never engages.
            <div key={i} className={cn("flex min-w-0 flex-col", COMPACT_ALIGN[align])} style={item.style}>
              <p
                className="min-w-0 max-w-full truncate whitespace-nowrap text-base font-semibold"
                title={typeof item.value === "string" ? item.value : undefined}
              >
                {item.value}
              </p>
              <p className="min-w-0 max-w-full truncate text-xs text-muted" title={item.label}>{item.label}</p>
            </div>
          ) : (
            <StatCard
              key={i}
              label={item.label}
              value={item.value}
              delta={item.delta}
              detail={item.detail}
              footer={item.footer}
              icon={item.icon}
              sparkline={item.sparkline}
              size={size}
              align={align}
              iconSize={iconSize}
              numerals={numerals}
              detailWrap={detailWrap}
              prefer={prefer}
              style={item.style}
            />
          ),
        )}
      </div>
    );
    if (responsive === "viewport") return grid;
    return (
      <div ref={ref} className={cn("@container", className)} {...props}>
        {grid}
      </div>
    );
  },
);
StatGrid.displayName = "StatGrid";

export { StatGrid };
