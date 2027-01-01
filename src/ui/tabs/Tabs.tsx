import { useContext, forwardRef, useCallback } from "react";
import { Root, List, Content } from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useEdgeFade } from "../../lib/use-edge-fade";
import { useInheritedDirection } from "../../lib/use-direction";
import { SLIDING_INDICATOR_THICKNESS, useSlidingIndicator } from "../../lib/use-sliding-indicator";
import type { SlidingIndicatorThickness } from "../../lib/use-sliding-indicator";
import { TabsFullWidthContext, TabsSlideContext, TabsMaxWidthContext, TabsScrollableContext, TabsVariantContext } from "./Tabs.context";
import { TabsTrigger } from "./Tabs.Trigger";

const tabsListVariants = cva("inline-flex items-center", {
  variants: {
    variant: {
      underline: "border-b border-border gap-0",
      pills: "gap-1",
      filing:
        "flex items-end gap-0 overflow-x-auto w-fit max-w-full",
    },
  },
  defaultVariants: {
    variant: "underline",
  },
});

const tabsContentVariants = cva(
  "relative ring-offset-bg focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
  {
    variants: {
      variant: {
        underline: "mt-2",
        pills: "mt-2",
        filing:
          // A full-width list ends flush with the panel, so the panel's top-end corner is square there
          // (the last tab's edge runs straight into the panel's edge): see TabsList `data-full-width`.
          "bg-surface-elevated border border-border rounded-b-ui-lg rounded-se-ui-lg -mt-px z-0 p-4 peer-data-[full-width]/tabs-list:rounded-se-none",
      },
    },
    defaultVariants: {
      variant: "underline",
    },
  },
);

export type TabsProps = React.ComponentPropsWithoutRef<typeof Root> &
  VariantProps<typeof tabsListVariants>;
export interface TabsListProps
  extends React.ComponentPropsWithoutRef<typeof List>,
    VariantProps<typeof tabsListVariants> {
  /** Horizontal scroll for more tabs than fit; never scrolls vertically and keeps the
   *  active underline fully visible. Scrollbar is hidden. The active tab is kept in view
   *  on keyboard focus. Default false. */
  scrollable?: boolean;
  /** Equal tabs that fill the list (`flex: 1 1 0`, like SegmentedControl's `fullWidth`); a tab
   *  with `trailing` is sized as a whole and its label and trailing mark are centred together.
   *  A tab never shrinks below its natural width (its label, nowrap): in a list too narrow for
   *  that the tabs keep their natural widths and, with `scrollable`, the list scrolls (edge
   *  fade); without it they overflow as before. Default false. */
  fullWidth?: boolean;
  /** With `scrollable`: fade the edge(s) that have more tabs past them (a CSS mask that tracks the
   *  scroll position, RTL-aware; none when everything fits). Default true. */
  fade?: boolean;
  /** Optional cap on every trigger's label width (any CSS length, e.g. "8rem"). A longer label
   *  truncates with an ellipsis and shows the full text on hover (`title`); the accessible name
   *  stays the full label and a `trailing` slot stays visible. A trigger's own `labelMaxWidth`
   *  wins. Default: no cap. */
  triggerMaxWidth?: string;
  /** `underline` variant only. `"item"` (default): the active trigger draws its own bottom border, so it
   *  jumps. `"slide"`: the list owns ONE underline that glides to the active trigger (transform only;
   *  moves without animation under `prefers-reduced-motion`) and triggers draw no border of their own.
   *  Ignored by `pills` (its fill is the trigger's own background) and `filing`. */
  indicator?: "item" | "slide";
  /** `indicator="slide"` only. Thickness of the underline: `"thin"` 1px, `"default"` 2px, `"thick"` 4px. */
  indicatorThickness?: SlidingIndicatorThickness;
  /** `indicator="slide"` only. Fully rounded underline ends; the bar animates translate + width instead of
   *  stretching a 1px element, so the radius never distorts. Default false. */
  indicatorRounded?: boolean;
}
export type TabsContentProps = React.ComponentPropsWithoutRef<typeof Content> &
  VariantProps<typeof tabsContentVariants>;

const Tabs = forwardRef<React.ComponentRef<typeof Root>, TabsProps>(
  ({ variant, dir, ...props }, ref) => {
    const [setRef, inherited] = useInheritedDirection(ref);
    return (
      <TabsVariantContext.Provider value={variant ?? "underline"}>
        <Root ref={setRef} dir={dir ?? inherited} {...props} />
      </TabsVariantContext.Provider>
    );
  },
);
Tabs.displayName = "Tabs";

const TabsList = forwardRef<React.ComponentRef<typeof List>, TabsListProps>(
  ({ className, variant: explicitVariant, scrollable = false, fullWidth = false, fade = true, triggerMaxWidth, indicator = "item", indicatorThickness = "default", indicatorRounded = false, children, ...props }, ref) => {
    const ctxVariant = useContext(TabsVariantContext);
    const variant = explicitVariant ?? ctxVariant;
    const fadeRef = useEdgeFade<HTMLDivElement>(scrollable && fade);
    const slide = indicator === "slide" && variant === "underline";
    const { containerRef, indicatorRef } = useSlidingIndicator<HTMLDivElement, HTMLSpanElement>({
      enabled: slide,
      axis: "x",
      currentSelector: '[role="tab"][data-state="active"]',
      resize: indicatorRounded ? "size" : "scale",
    });
    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        fadeRef(node);
        containerRef(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [fadeRef, containerRef, ref],
    );
    return (
      <TabsScrollableContext.Provider value={scrollable}>
       <TabsFullWidthContext.Provider value={fullWidth}>
       <TabsMaxWidthContext.Provider value={triggerMaxWidth}>
       <TabsSlideContext.Provider value={slide}>
        <List
          ref={setRefs}
          className={cn(
            "peer/tabs-list",
            tabsListVariants({ variant }),
            // Scrollable underline: the 1px bottom rule is an inset shadow (not a border) so the
            // trigger's -mb-px underline stays inside the scroll box and is not clipped, and
            // `pb-px` keeps the total height identical. overflow-y-hidden = never a vertical bar.
            // Grid, not flex: `flex: 1 1 0` pads each tab by its own padding on top of the share, so tabs
            // with different padding (a `trailing` reserve) come out unequal. `minmax(auto, 1fr)` columns are
            // exactly equal until a tab's natural width (nowrap) no longer fits.
            slide && "relative",
            // Filing: the panel's top-end corner is rounded, so keep one radius of room after the last tab; the
            // strip then never ends exactly where that corner starts to curve. (fullWidth squares the corner instead.)
            variant === "filing" && !fullWidth && "pe-[var(--radius-ui-lg)] scrollbar-gutter-stable",
            // (fullWidth reserves no scrollbar gutter: the list must end flush with the panel, the gutter left the last tab ~10px short.)
            // Neighbouring tabs share one 1px edge instead of drawing two side by side. In a full-width grid the
            // same -1px start margin widens each later cell by 1px leftwards (columns stay equal), so the edges coincide too.
            variant === "filing" && "[&>:not(:first-child)]:-ms-px",
            fullWidth && "grid w-full auto-cols-[minmax(auto,1fr)] grid-flow-col",
            scrollable && "max-w-full overflow-x-auto overflow-y-hidden scrollbar-none",
            scrollable && fade && "edge-fade-x",
            scrollable && variant === "underline" && "border-b-0 pb-px shadow-[inset_0_-1px_0_0_var(--color-border)]",
            className,
          )}
          data-full-width={fullWidth ? "" : undefined}
          {...props}
        >
          {children}
          {slide && (
            // Sits over the list's bottom rule (the trigger's own -mb-px underline did the same).
            <span
              ref={indicatorRef}
              aria-hidden="true"
              data-tabs-indicator=""
              className={cn(
                // eslint-disable-next-line no-restricted-syntax -- reason: the bar is moved by a measured offset from the left edge
                "pointer-events-none absolute left-0 origin-left bg-primary opacity-0",
                SLIDING_INDICATOR_THICKNESS.horizontal[indicatorThickness],
                indicatorRounded ? "rounded-full" : "w-px",
                scrollable ? "bottom-0" : "-bottom-px",
              )}
            />
          )}
        </List>
       </TabsSlideContext.Provider>
       </TabsMaxWidthContext.Provider>
       </TabsFullWidthContext.Provider>
      </TabsScrollableContext.Provider>
    );
  },
);
TabsList.displayName = "TabsList";

const TabsContent = forwardRef<React.ComponentRef<typeof Content>, TabsContentProps>(
  ({ className, ...props }, ref) => {
    const variant = useContext(TabsVariantContext);
    return (
      <Content
        ref={ref}
        className={cn(tabsContentVariants({ variant }), className)}
        {...props}
      />
    );
  },
);
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };
export type { TabsTriggerProps } from "./Tabs.Trigger";
