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
  /** Content at the start of the row, such as a title. */
  leading?: ReactNode;
  /** Search field slot, full width on narrow containers. */
  search?: ReactNode;
  /** Filter controls slot after the search. */
  filters?: ReactNode;
  /** Action buttons slot at the end of the row. */
  actions?: ReactNode;
  /** Count text in the second row, announced politely when it changes. */
  resultCount?: ReactNode;
  /** Active filters shown as removable chips in the second row. */
  chips?: ToolbarFilterChip[];
  /** Shows a "Clear all" button beside the chips and is called by it. */
  onClearAll?: () => void;
  /** Text of the clear-all button; default "Clear all". */
  clearAllLabel?: string;
  /** Accessible name of a chip's x button, given the chip label; default "Remove {label} filter". */
  removeFilterLabel?: (label: string) => string;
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

// Built on Badge's own removable mode (#102): its spacing, 24px hit area and remove button,
// rather than a hand-rolled button squeezed into the chip's end padding.
function FilterChip({ label, onRemove, removeLabel }: Omit<ToolbarFilterChip, "key"> & { removeLabel?: string }) {
  return (
    <Badge variant="neutral" tone="soft" onRemove={onRemove} removeLabel={removeLabel ?? `Remove ${label} filter`}>
      {label}
    </Badge>
  );
}

const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(
  ({ leading, search, filters, actions, resultCount, chips, onClearAll, clearAllLabel = "Clear all", removeFilterLabel, searchGrow = false, metaAlign = "start", renderChip, className, ...props }, ref) => {
    const hasMeta = (chips && chips.length > 0) || resultCount != null;
    const hasChips = Boolean(chips && chips.length > 0);
    const chipNodes = chips?.map((chip) =>
      renderChip ? <Fragment key={chip.key}>{renderChip(chip)}</Fragment> : <FilterChip key={chip.key} label={chip.label} onRemove={chip.onRemove} removeLabel={removeFilterLabel?.(chip.label)} />,
    );
    const clearAll = hasChips && onClearAll && (
      <Button type="button" variant="ghost" size="sm" onClick={onClearAll} className="h-6 px-2 text-xs">
        {clearAllLabel}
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
