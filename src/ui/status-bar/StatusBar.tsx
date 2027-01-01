import { createContext, forwardRef, useContext } from "react";
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip";

const statusBarItemVariants = cva(
  // A status strip is chrome: compact, mono, quiet. Interactive segments
  // hover on the sidebar family; non-interactive ones omit onClick and
  // render as plain text.
  "inline-flex h-full min-h-4 min-w-0 items-center gap-1.5 whitespace-nowrap rounded-ui-sm px-2 font-mono",
  {
    variants: {
      tone: {
        default: "text-muted",
        success: "text-success",
        danger: "text-danger",
        warning: "text-warning",
        primary: "text-primary",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  },
);

// StatusBar `itemMaxWidth`: the default label cap for every item inside it.
const StatusBarMaxWidthContext = createContext<string | undefined>(undefined);

export interface StatusBarItemProps extends VariantProps<typeof statusBarItemVariants> {
  /** Small decorative icon before the label. */
  icon?: ReactNode;
  /** Text of the segment. */
  label: ReactNode;
  /** Hover explanation — segments that have something to say carry one. */
  tooltip?: string;
  /** Makes the segment a button; without it the segment is plain text. */
  onClick?: () => void;
  /** Cap this item's label width (any CSS length). Truncates with an ellipsis; the full text goes
   *  in `title` when the label is a plain string. Overrides the bar's `itemMaxWidth`. Default: no cap. */
  labelMaxWidth?: string;
}

export const StatusBarItem = ({ icon, label: rawLabel, tooltip, tone, onClick, labelMaxWidth }: StatusBarItemProps) => {
  const barMax = useContext(StatusBarMaxWidthContext);
  const maxWidth = labelMaxWidth ?? barMax;
  // Capped label: truncate inside the caller's max width; full text in title.
  const label = maxWidth ? (
    <span className="min-w-0 truncate text-trim-cap" style={{ maxWidth }} title={typeof rawLabel === "string" ? rawLabel : undefined}>{rawLabel}</span>
  ) : typeof rawLabel === "string" || typeof rawLabel === "number" ? (
    // text-trim-cap: plain text is cap-centred in the bar, without the chips' lift; rich labels stay untouched.
    <span className="whitespace-nowrap text-trim-cap">{rawLabel}</span>
  ) : rawLabel;
  const segment = onClick ? (
    <button
      type="button"
      onClick={onClick as (e: MouseEvent) => void}
      className={cn(statusBarItemVariants({ tone }), "cursor-pointer hover:bg-sidebar-item-hover focus-visible:bg-sidebar-item-hover focus-ring")}
    >
      {icon && <span aria-hidden="true" className="[&>svg]:size-3.5">{icon}</span>}
      {label}
    </button>
  ) : (
    <span className={cn(statusBarItemVariants({ tone }))}>
      {icon && <span aria-hidden="true" className="[&>svg]:size-3.5">{icon}</span>}
      {label}
    </span>
  );
  return tooltip ? (
    <Tooltip content={tooltip} side="top">
      {segment}
    </Tooltip>
  ) : (
    segment
  );
};

StatusBarItem.displayName = "StatusBarItem";

export interface StatusBarProps extends HTMLAttributes<HTMLElement> {
  /** Items at the start of the bar. */
  left?: ReactNode;
  /** Items at the end of the bar. */
  right?: ReactNode;
  /** Optional cap on every item's label width (any CSS length, e.g. "12rem"). A longer label
   *  truncates with an ellipsis; an item's own `labelMaxWidth` wins. Default: no cap. */
  itemMaxWidth?: string;
}

// Two-sided app-wide status strip (#7) — the light counterpart to Toolbar.
// Persistent chrome: paints only from the --color-sidebar-* family (#27).
const StatusBar = forwardRef<HTMLElement, StatusBarProps>(
  ({ className, left, right, itemMaxWidth, "aria-label": ariaLabel, ...props }, ref) => (
    <footer
      ref={ref}
      aria-label={ariaLabel ?? "Status bar"}
      className={cn("flex h-6 shrink-0 items-center justify-between gap-4 border-t border-sidebar-border bg-sidebar px-2 text-xs", className)}
      {...props}
    >
      <StatusBarMaxWidthContext.Provider value={itemMaxWidth}>
        <div className="flex min-w-0 items-center gap-1">{left}</div>
        <div className="flex shrink-0 items-center gap-1">{right}</div>
      </StatusBarMaxWidthContext.Provider>
    </footer>
  ),
);
StatusBar.displayName = "StatusBar";

export { StatusBar };
