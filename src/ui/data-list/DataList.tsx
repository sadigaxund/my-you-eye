import { forwardRef, isValidElement } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { CellType } from "../cell-type";
import type { CellValueType, UrlReplacement, CellTypeLabels } from "../cell-type";

export interface DataListItem {
  label: string;
  /** Data formatted by `type`, or an element of your own (a Badge, a Link), drawn as it is. */
  value?: ReactNode;
  type?: CellValueType;
  badgeVariant?: "neutral" | "primary" | "success" | "warning" | "danger";
  badgeStyle?: "solid" | "soft";
  statusVariant?: "neutral" | "success" | "warning" | "danger" | "info";
  statusPulse?: boolean;
  icon?: ReactNode;
  /** The value stands under its label instead of beside it: for a longer text. */
  stacked?: boolean;
}

const dataListVariants = cva("overflow-hidden divide-y divide-border", {
  variants: {
    striped: {
      true: "[&>div:nth-child(odd)]:bg-secondary/50",
      false: "",
    },
    justify: {
      start: "",
      between: "divide-fg/10",
    },
  },
  defaultVariants: {
    striped: false,
    justify: "start",
  },
});

const LABEL_WIDTH = {
  sm: "var(--width-data-list-label-sm)",
  md: "var(--width-data-list-label-md)", // matches the previous hardcoded w-36
  lg: "var(--width-data-list-label-lg)",
} as const;

export interface DataListProps
  extends HTMLAttributes<HTMLDListElement>,
    VariantProps<typeof dataListVariants> {
  /** Label and value pairs, one row each. */
  items: DataListItem[];
  /** Patterns that change how "url" and "tree" values are displayed, not where links go. */
  replacements?: UrlReplacement[];
  /** Words of the typed values, in place of the English ones (see CellType `labels`). */
  cellLabels?: CellTypeLabels;
  /** @deprecated use `density` instead — "compact" maps to density="compact". */
  /** Deprecated row spacing alias; use `density`. */
  variant?: "default" | "compact";
  /** Row spacing; default "normal", wins over `variant`. */
  density?: "normal" | "compact";
  /**
   * "start" (default): a label column, values after it. "between": label at the start, value at the
   * end in semibold tabular figures, lighter lines and no side padding; long text wraps. For a list
   * inside a popover or a narrow card. `labelWidth` does not apply.
   */
  justify?: "start" | "between";
  /** Label ("dt") column width. Default "md" matches the previous hardcoded w-36. */
  labelWidth?: "sm" | "md" | "lg";
}

const DataList = forwardRef<HTMLDListElement, DataListProps>(
  ({ className, variant, density, striped, justify, labelWidth = "md", items, replacements, cellLabels, ...props }, ref) => {
    const d = density ?? (variant === "compact" ? "compact" : "normal");
    const between = justify === "between";
    return (
      <dl
        ref={ref}
        className={cn(dataListVariants({ striped, justify }), className)}
        {...props}
      >
        {items.map((item, i) => {
          // Wrapped plain text, where the default layout truncates with a way to expand.
          const wraps = (between || item.stacked) && (item.type ?? "text") === "text" && typeof item.value !== "object";
          return (
            <div
              key={i}
              className={cn(
                "min-w-0",
                item.stacked
                  ? "flex flex-col gap-0.5"
                  : between
                    ? "flex items-baseline justify-between gap-4"
                    : "grid grid-cols-[var(--data-list-label-w)_1fr] items-center gap-4",
                between ? (d === "compact" ? "py-1.5" : "py-2.5") : d === "compact" ? "py-1 px-2" : "py-2 px-3",
              )}
              style={between || item.stacked ? undefined : ({ "--data-list-label-w": LABEL_WIDTH[labelWidth] } as CSSProperties)}
            >
              <dt className={cn("flex min-w-0 items-center gap-2 text-sm text-muted", between && !item.stacked && "max-w-1/2 shrink-0")}>
                {item.icon && <span className="shrink-0">{item.icon}</span>}
                {/* Reuses CellType's own truncate-and-expand (TruncatedCellValue)
                    instead of a bare `truncate` span — a long label ("Autoscaling
                    group desired capacity" at labelWidth="sm") used to clip with
                    no way to read the rest. Same affordance the value column
                    already had. */}
                {between || item.stacked ? <span className="min-w-0 wrap-anywhere">{item.label}</span> : <CellType type="text" value={item.label} />}
              </dt>
              <dd
                className={cn(
                  "min-w-0 overflow-hidden text-sm text-fg",
                  between && !item.stacked ? "font-semibold tabular-nums" : "font-medium",
                  between && !item.stacked && "flex-1 text-end",
                )}
              >
                {item.value === undefined ? (
                  <span className="text-muted">—</span>
                ) : isValidElement(item.value) ? (
                  item.value
                ) : wraps && item.value !== null ? (
                  <span className="wrap-anywhere">{String(item.value)}</span>
                ) : (
                  <CellType
                    type={item.type ?? "text"}
                    value={item.value}
                    badgeVariant={item.badgeVariant}
                    badgeStyle={item.badgeStyle}
                    statusVariant={item.statusVariant}
                    statusPulse={item.statusPulse}
                    replacements={replacements}
                    labels={cellLabels}
                  />
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    );
  },
);
DataList.displayName = "DataList";

export { DataList };
