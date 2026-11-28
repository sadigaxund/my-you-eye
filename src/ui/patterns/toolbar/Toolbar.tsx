import { Fragment, forwardRef } from "react";
import type { ReactNode, HTMLAttributes } from "react";
import { cn } from "../../../lib/cn";
import { Button } from "../../button";
import { Badge } from "../../badge";

export interface ToolbarFilterChip {
  key: string;
  label: string;
  onRemove?: () => void;
}

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  leading?: ReactNode;
  search?: ReactNode;
  filters?: ReactNode;
  actions?: ReactNode;
  resultCount?: ReactNode;
  chips?: ToolbarFilterChip[];
  onClearAll?: () => void;
  /** Search slot grows (`flex-1 min-w-56`) from the container breakpoint to fill spare row width. Default false. */
  searchGrow?: boolean;
  /**
   * Meta row layout. `start` (default) = count, chips, Clear all flowing left.
   * `end` = chips on the left (wrapping on their own) and a trailing group
   * (Clear all, then count) pushed to the right edge.
   */
  metaAlign?: "start" | "end";
  /** Custom chip rendering, e.g. a truncating `field: value` chip. Replaces the built-in chip. */
  renderChip?: (chip: ToolbarFilterChip) => ReactNode;
}

function FilterChip({ label, onRemove }: Omit<ToolbarFilterChip, "key">) {
  return (
    <Badge variant="neutral" tone="soft" className="gap-1 pr-1">
      <span>{label}</span>
      {onRemove && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onRemove}
          aria-label={`Remove ${label} filter`}
          className="h-4 w-4 min-h-0 p-0"
        >
          <svg aria-hidden="true" viewBox="0 0 8 8" className="size-2 shrink-0 fill-none stroke-current">
            <path d="M1 1l6 6M7 1L1 7" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </Button>
      )}
    </Badge>
  );
}

const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(
  ({ leading, search, filters, actions, resultCount, chips, onClearAll, searchGrow = false, metaAlign = "start", renderChip, className, ...props }, ref) => {
    const hasMeta = (chips && chips.length > 0) || resultCount != null;
    const hasChips = Boolean(chips && chips.length > 0);
    const chipNodes = chips?.map((chip) =>
      renderChip ? <Fragment key={chip.key}>{renderChip(chip)}</Fragment> : <FilterChip key={chip.key} label={chip.label} onRemove={chip.onRemove} />,
    );
    const clearAll = hasChips && onClearAll && (
      <Button type="button" variant="ghost" size="sm" onClick={onClearAll} className="h-6 px-2 text-xs">
        Clear all
      </Button>
    );
    const count = resultCount != null && <span className="text-xs text-muted" aria-live="polite">{resultCount}</span>;

    return (
      <div ref={ref} className={cn("@container/toolbar flex w-full flex-col gap-inline", className)} {...props}>
        <div className="flex flex-col gap-inline @lg/toolbar:flex-row @lg/toolbar:items-center @lg/toolbar:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-inline @lg/toolbar:flex-row @lg/toolbar:flex-wrap @lg/toolbar:items-center @lg/toolbar:gap-stack">
            {leading && <div className="flex shrink-0 items-center gap-inline">{leading}</div>}
            {search && (
              <div className={cn("w-full @lg/toolbar:min-w-56", searchGrow ? "@lg/toolbar:flex-1" : "@lg/toolbar:w-auto")}>{search}</div>
            )}
            {filters && <div className="flex flex-wrap items-center gap-inline">{filters}</div>}
          </div>
          {actions && <div className="flex w-full shrink-0 items-center gap-inline @lg/toolbar:w-auto">{actions}</div>}
        </div>
        {hasMeta && metaAlign === "end" && (
          <div className="flex flex-wrap items-center gap-inline border-t border-border pt-inline">
            <div className="flex min-w-0 flex-1 basis-48 flex-wrap items-center gap-inline">{chipNodes}</div>
            {(clearAll || count) && (
              <div className="ms-auto flex shrink-0 items-center gap-inline">
                {clearAll}
                {count}
              </div>
            )}
          </div>
        )}
        {hasMeta && metaAlign !== "end" && (
          <div className="flex flex-wrap items-center gap-inline border-t border-border pt-inline">
            {count}
            {chipNodes}
            {clearAll}
          </div>
        )}
      </div>
    );
  },
);
Toolbar.displayName = "Toolbar";

export { Toolbar };
