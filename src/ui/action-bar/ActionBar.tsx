import { Children, forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// Sticks to the bottom of its nearest scroll container. Bottom distance =
// --action-bar-offset (app/prop) + the safe-area inset. Opaque surface so
// content never shows through; z below dropdown/overlay (--z-sticky).
const actionBarVariants = cva(
  "sticky bottom-[calc(var(--action-bar-offset,0px)+var(--spacing-safe-bottom))] z-[var(--z-sticky)] min-w-0 border-t border-border bg-surface-opaque text-fg",
  {
    variants: {
      variant: {
        elevated: "shadow-elevated",
        flat: "",
      },
    },
    defaultVariants: { variant: "elevated" },
  },
);

export interface ActionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "aria-label">, VariantProps<typeof actionBarVariants> {
  /** Accessible name of the region (required: the bar is a landmark). */
  "aria-label": string;
  /** Extra distance from the bottom edge: any CSS length or var(). Sets --action-bar-offset on the bar. */
  offset?: string;
  /** Slot drawn flush on the top edge (e.g. a thin progress line). */
  progress?: ReactNode;
}

/**
 * A bar pinned to the bottom of its scroll container. Place it as the LAST child of
 * the scroller so the content above can scroll fully clear of it. Children wrap onto
 * further rows on narrow containers; give long text children `min-w-0 truncate`.
 * Renders nothing when it has no children (zero state).
 */
const ActionBar = forwardRef<HTMLDivElement, ActionBarProps>(
  ({ className, variant, offset, progress, style, children, ...props }, ref) => {
    if (Children.toArray(children).length === 0) return null;
    const merged = (offset ? { "--action-bar-offset": offset, ...style } : style) as CSSProperties | undefined;
    return (
      <div ref={ref} role="region" className={cn(actionBarVariants({ variant }), className)} style={merged} {...props}>
        {/* The bar is `sticky`, i.e. positioned: it is the containing block for this overlay. */}
        {progress != null && <div className="absolute inset-x-0 top-0 z-[1]">{progress}</div>}
        <div className="flex min-w-0 flex-wrap items-center gap-inline p-panel-sm">{children}</div>
      </div>
    );
  },
);
ActionBar.displayName = "ActionBar";

export { ActionBar, actionBarVariants };
