import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// The counterpart of ActionBar at the top: content scrolls UNDER this bar, so its ground is solid and has
// no backdrop blur, which the browser would work out again on every scrolled frame (#286,
// references/performance.md). `ground="theme"` is the deliberate way to a see-through bar.
const pageHeaderVariants = cva("z-[var(--z-sticky)] min-w-0 border-b border-border text-fg", {
  variants: {
    position: { sticky: "sticky top-0", static: "relative" },
    // "theme" is a Card's ground: see-through and blurred under glass and frosted, solid in the others.
    ground: { solid: "bar-solid", theme: "bg-surface backdrop-blur-ui" },
  },
  defaultVariants: { position: "sticky", ground: "solid" },
});

export interface PageHeaderProps
  extends Omit<HTMLAttributes<HTMLElement>, "title">,
    VariantProps<typeof pageHeaderVariants> {
  /** Name of the page; this replaces the native hover `title` attribute. One line, cut with an ellipsis. */
  title?: ReactNode;
  /** Element of the title. Default "h1"; take another one where the page has its `h1` already (PageShell). */
  titleAs?: "h1" | "h2" | "h3" | "div";
  /** Muted line under the title. One line, cut with an ellipsis. */
  description?: ReactNode;
  /** Before the title: a back button, a logo. */
  leading?: ReactNode;
  /** At the end of the bar. Goes to a second row when the title would get too narrow. */
  actions?: ReactNode;
  /** Between title and actions: a search field, tabs. Shares the free room with the title. */
  children?: ReactNode;
  /** `"sticky"` (default) keeps the bar at the top of its scroll container, `"static"` scrolls it away. */
  position?: "sticky" | "static";
  /**
   * `"solid"` (default) is the page's colour without blur, in every theme. `"theme"` is the theme's own surface,
   * see-through and blurred under `glass` and `frosted`, which makes scrolling slower there.
   */
  ground?: "solid" | "theme";
  /** Keeps clear of a phone's notch and status bar (`--spacing-safe-top`); default true. Off for a bar that is not at the top of the screen. */
  safeArea?: boolean;
}

const hover = (text: ReactNode) => (typeof text === "string" ? text : undefined);

/**
 * The bar at the top of a page: back button or logo, title, actions. Place it as the FIRST child of what
 * scrolls. Any part can be left out; with none of them it renders nothing (zero state).
 */
const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(
  ({ className, title, titleAs: Title = "h1", description, leading, actions, position, ground, safeArea = true, children, ...props }, ref) => {
    if (!title && !description && !leading && !actions && !children) return null;
    return (
      <header ref={ref} className={cn(pageHeaderVariants({ position, ground }), safeArea && "pt-safe-top", className)} {...props}>
        <div className="flex min-h-14 min-w-0 flex-wrap items-center gap-x-3 gap-y-2 px-panel py-2">
          {leading && <div className="flex shrink-0 items-center gap-inline">{leading}</div>}
          {(title || description) && (
            // basis-32: below 8rem for the title the actions move to their own row instead.
            <div className="min-w-0 flex-1 basis-32">
              {title && (
                <Title className={cn("m-0 truncate text-lg font-semibold", !description && "text-trim-line")} title={hover(title)}>
                  {title}
                </Title>
              )}
              {description && <div className="truncate text-sm text-muted" title={hover(description)}>{description}</div>}
            </div>
          )}
          {children && <div className="min-w-0 flex-1 basis-32">{children}</div>}
          {actions && <div className="ms-auto flex min-w-0 max-w-full flex-wrap items-center gap-inline">{actions}</div>}
        </div>
      </header>
    );
  },
);
PageHeader.displayName = "PageHeader";

export { PageHeader, pageHeaderVariants };
