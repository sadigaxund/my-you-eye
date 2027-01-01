import { Children, forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../../lib/cn";

// Column minimum comes from `--media-grid-min-sm` / `--media-grid-min` (tokens.css);
// `min(…, 100%)` keeps a single column from overflowing very narrow containers.
const mediaGridVariants = cva(
  "grid w-full gap-3 grid-cols-[repeat(auto-fill,minmax(min(var(--media-grid-min-sm),100%),1fr))] sm:grid-cols-[repeat(auto-fill,minmax(min(var(--media-grid-min),100%),1fr))]",
);

export interface MediaGridProps extends HTMLAttributes<HTMLDivElement> {
  /** The cards; with none, `empty` is shown instead. */
  children?: ReactNode;
  /** Shown instead of the grid when there are no children. */
  empty?: ReactNode;
  /** Minimum card width (CSS length). Default `--media-grid-min` (7.375rem; 6rem on small screens). */
  minCardWidth?: string;
}

const MediaGrid = forwardRef<HTMLDivElement, MediaGridProps>(
  ({ children, empty, minCardWidth, className, style, ...props }, ref) => {
    if (Children.toArray(children).length === 0) {
      return empty != null ? <>{empty}</> : null;
    }
    const custom: CSSProperties | undefined = minCardWidth
      ? { gridTemplateColumns: `repeat(auto-fill,minmax(min(${minCardWidth},100%),1fr))` }
      : undefined;
    return (
      <div ref={ref} role="list" className={cn(mediaGridVariants(), className)} style={{ ...custom, ...style }} {...props}>
        {children}
      </div>
    );
  },
);
MediaGrid.displayName = "MediaGrid";

export { MediaGrid, mediaGridVariants };
