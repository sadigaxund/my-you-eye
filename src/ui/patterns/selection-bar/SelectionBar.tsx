import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../lib/cn";
import { Button } from "../../button";
import { Tooltip, TooltipProvider } from "../../tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../dropdown-menu";
import { BarAction, FoldedAction, type SelectionBarAction } from "./SelectionBar.Action";
import { useOverflowCount } from "./SelectionBar.useOverflow";
import { useToolbarKeys } from "./SelectionBar.useToolbarKeys";
import { viewOf } from "../../../lib/view-of";

export type { SelectionBarAction };

const selectionBarVariants = cva("relative flex w-full min-w-0 items-center gap-inline", {
  variants: {
    // `bar`: a bordered surface strip (inline above a list); `plain`: no chrome, for a top bar that supplies its own.
    variant: { bar: "rounded-ui border border-border bg-surface p-1", plain: "" },
    size: { sm: "", md: "" },
  },
  defaultVariants: { variant: "bar", size: "md" },
});

export interface SelectionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children">, VariantProps<typeof selectionBarVariants> {
  /** How many items are picked. 0 is a real state: "Nothing selected", actions disabled. */
  count: number;
  /** How many could be picked; with `onSelectAll`, "Select all" shows while `count < total`. */
  total?: number;
  /** The × button, and Esc while focus is inside the bar (or anywhere, with `escToClear`). */
  onClear: () => void;
  /** Main actions as icon buttons, folded into the overflow menu when the bar is narrow. */
  actions?: SelectionBarAction[];
  /**
   * Main actions: icon buttons with tooltips, folded into the overflow menu when the bar is narrow.
   * The array is read on every render, so an action may change with the layout: rebuild it per
   * width (e.g. `{ label: "Add to", ...(phone ? { onSelect: openSheet } : { menu: <PlaylistItems /> }) }`
   * with `onSelect` on a phone and `menu` on a desktop); no separate API is needed.
   */
  /** Extra `DropdownMenuItem`s, below the folded actions and "Select all" in the overflow menu. */
  menu?: ReactNode;
  /** Adds "Select all" to the overflow menu while `count < total`. */
  onSelectAll?: () => void;
  /** Text of the count. Default "N selected" / "Nothing selected". Also the polite live-region message. */
  label?: (count: number, total?: number) => string;
  /** Name and tooltip of the close button; default "Clear selection". */
  clearLabel?: string;
  /** Text of the select-all action; default "Select all". */
  selectAllLabel?: string;
  /** Name and tooltip of the overflow button; default "More actions". */
  moreLabel?: string;
  /**
   * Also clear on Esc from anywhere in the document (not only with focus in the bar). Ignored while
   * typing in a field and when an open menu/dialog already used the key. Off by default: a page
   * with other Esc meanings should opt in deliberately.
   */
  escToClear?: boolean;
  /**
   * Shows "Select all" as a visible icon action (this icon, tooltip `selectAllLabel`) while
   * `count < total`, instead of folding it into the overflow menu. It stays enabled at 0 picked and
   * is the first action, so it folds like any other when the bar is narrow. Needs `onSelectAll`.
   */
  selectAllIcon?: ReactNode;
  /**
   * Gap between the bar's parts and between the action buttons. `inline` (default): 8px between the
   * parts, 4px between actions. `responsive`: 4px while the bar itself is narrower than 24rem
   * (a phone header), 8px from there up, everywhere; follows the bar's own width, not the viewport.
   */
  gap?: "inline" | "responsive";
  /**
   * Cap of the close + count group. `"60%"` (default) leaves the actions room on a narrow bar;
   * `"none"` lets the count take all the free width (it keeps a small minimum, truncates, and the
   * actions fold into the menu before it shrinks further); any other CSS length or percentage is
   * applied as `max-width`.
   */
  countMaxWidth?: "60%" | "none" | (string & {});
  /** Weight of the count text. Default `medium`. */
  countWeight?: "medium" | "semibold";
  /** Replaces the close (x) icon. Sized like a Button's own icon children, so a lucide icon matches. */
  closeIcon?: ReactNode;
  /** Replaces the overflow (...) icon. Same sizing as `closeIcon`. */
  moreIcon?: ReactNode;
  /** Accessible name of the bar (an `aria-label` does the same). Default "Selection actions". */
  actionsLabel?: string;
}

const defaultLabel = (n: number): string => (n === 0 ? "Nothing selected" : `${n.toLocaleString()} selected`);
const CloseIcon = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="size-4" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
);
const MoreIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="size-4" aria-hidden="true"><circle cx="3" cy="8" r="1.3" /><circle cx="8" cy="8" r="1.3" /><circle cx="13" cy="8" r="1.3" /></svg>
);

const SelectionBar = forwardRef<HTMLDivElement, SelectionBarProps>(
  (
    { count, total, onClear, actions = [], menu, onSelectAll, label = defaultLabel, clearLabel = "Clear selection", selectAllLabel = "Select all", moreLabel = "More actions", escToClear = false, actionsLabel = "Selection actions", selectAllIcon, countWeight = "medium", gap = "inline", countMaxWidth = "60%", closeIcon, moreIcon, variant, size = "md", className, onKeyDown, ...props },
    ref,
  ) => {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const regionRef = useRef<HTMLDivElement>(null);
    const text = label(count, total);
    const [announce, setAnnounce] = useState("");
    // Set after mount so a bar that appears WITH a selection is announced too.
    useEffect(() => setAnnounce(text), [text]);

    useEffect(() => {
      if (!escToClear) return;
      const onKey = (e: KeyboardEvent) => {
        const t = e.target as HTMLElement | null;
        if (e.key !== "Escape" || e.defaultPrevented || rootRef.current?.contains(t)) return;
        if (t?.closest("input, textarea, select, [contenteditable='true'], [role='dialog'], [role='menu']")) return;
        onClear();
      };
      const doc = rootRef.current?.ownerDocument ?? document;
      doc.addEventListener("keydown", onKey);
      return () => doc.removeEventListener("keydown", onKey);
    }, [escToClear, onClear]);

    const showSelectAll = !!onSelectAll && (total == null || count < total);
    const selectAllVisible = showSelectAll && selectAllIcon != null;
    const inMenu = showSelectAll && !selectAllVisible;
    const hasExtra = inMenu || menu != null;
    const all: SelectionBarAction[] = selectAllVisible
      ? [{ key: "select-all", icon: selectAllIcon, label: selectAllLabel, onSelect: onSelectAll, enabledWhenEmpty: true }, ...actions]
      : actions;
    const groupRef = useRef<HTMLDivElement>(null);
    const free = countMaxWidth === "none";
    // `none`: the count group stretches, so the region cannot be measured by its own width: fit into what the
    // bar leaves after the group's minimum width (a class) and the gap(s) between them.
    const measureAvail = useCallback(() => {
      const root = rootRef.current, g = groupRef.current, r = regionRef.current;
      if (!root || !g || !r) return 0;
      const view = viewOf(root);
      const rs = view.getComputedStyle(root);
      const inner = root.clientWidth - (parseFloat(rs.paddingLeft) || 0) - (parseFloat(rs.paddingRight) || 0);
      const gaps = (parseFloat(rs.columnGap) || 0) + (parseFloat(view.getComputedStyle(r).marginInlineStart) || 0);
      return inner - (parseFloat(view.getComputedStyle(g).minWidth) || 0) - gaps;
    }, []);
    const fit = useOverflowCount(regionRef, all.length, hasExtra, free ? measureAvail : undefined, free ? rootRef : undefined);
    const shown = all.slice(0, fit);
    const folded = all.slice(fit);
    const keys = useToolbarKeys(rootRef);
    const empty = count === 0;
    const responsive = gap === "responsive";
    const btnSize = size === "sm" ? "icon-sm" : "icon";

    return (
      <TooltipProvider delayDuration={300}>
        <div
          ref={(n) => { rootRef.current = n; if (typeof ref === "function") ref(n); else if (ref) ref.current = n; }}
          role="toolbar"
          aria-label={actionsLabel}
          aria-orientation="horizontal"
          data-count={count}
          className={cn(selectionBarVariants({ variant, size }), responsive && "@container gap-0", className)}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            keys(e);
            // A tooltip opened by keyboard focus already took Esc (preventDefault); clearing still wins, the bar is the Esc owner here.
            if (e.key === "Escape" && !(e.target as HTMLElement).closest("[role='menu']")) { e.preventDefault(); onClear(); }
          }}
          {...props}
        >
          {/* Text strategy: truncate (+ title with the full string); the group is capped so the actions keep room. */}
          <div
            ref={groupRef}
            style={countMaxWidth !== "60%" && !free ? { maxWidth: countMaxWidth } : undefined}
            className={cn("flex min-w-0 items-center", responsive ? "gap-1 @sm:gap-inline" : "gap-inline", free ? "min-w-20 flex-1" : cn("shrink-0", countMaxWidth === "60%" && "max-w-[60%]"))}
          >
            <Tooltip content={clearLabel}>
              <Button type="button" variant="ghost" size={btnSize} aria-label={clearLabel} data-selection-bar-item="" className="shrink-0" onClick={onClear}>{closeIcon ?? CloseIcon}</Button>
            </Tooltip>
            <span aria-hidden="true" title={text} className={cn("min-w-0 truncate text-sm tabular-nums text-fg", free && "flex-1", countWeight === "semibold" ? "font-semibold" : "font-medium")}>{text}</span>
          </div>
          <span role="status" aria-live="polite" className="sr-only">{announce}</span>
          <div ref={regionRef} className={cn("flex min-w-0 items-center justify-end overflow-hidden", free ? "flex-none" : "flex-1", responsive ? "ms-1 gap-1 @sm:ms-inline @sm:gap-inline" : "gap-1")}>
            {shown.map((a) => <BarAction key={a.key ?? a.label} action={a} btnSize={btnSize} empty={empty} />)}
            {(folded.length > 0 || hasExtra) && (
              <DropdownMenu>
                <Tooltip content={moreLabel}>
                  <DropdownMenuTrigger asChild>
                    <Button type="button" variant="ghost" size={btnSize} aria-label={moreLabel} data-selection-bar-item="" className="shrink-0">{moreIcon ?? MoreIcon}</Button>
                  </DropdownMenuTrigger>
                </Tooltip>
                <DropdownMenuContent align="end">
                  {folded.map((a) => <FoldedAction key={a.key ?? a.label} action={a} empty={empty} />)}
                  {folded.length > 0 && (inMenu || menu != null) && <DropdownMenuSeparator />}
                  {inMenu && <DropdownMenuItem onSelect={onSelectAll}>{selectAllLabel}</DropdownMenuItem>}
                  {inMenu && menu != null && <DropdownMenuSeparator />}
                  {menu}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </TooltipProvider>
    );
  },
);
SelectionBar.displayName = "SelectionBar";

export { SelectionBar, selectionBarVariants };
