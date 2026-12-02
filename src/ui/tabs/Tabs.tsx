import { createContext, useContext, forwardRef, useCallback, useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Root, List, Trigger, Content } from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useEdgeFade } from "../../lib/use-edge-fade";

type TabsVariant = "underline" | "pills" | "filing";

const TabsVariantContext = createContext<TabsVariant>("underline");

// TabsList `scrollable` is shared with its triggers so a keyboard-focused tab
// can scroll itself into view inside the list (horizontal only).
const TabsScrollableContext = createContext(false);

// TabsList `fullWidth`: equal-share tabs that fill the list.
const TabsFullWidthContext = createContext(false);

// TabsList `triggerMaxWidth`: the default label cap for every trigger in the list.
const TabsMaxWidthContext = createContext<string | undefined>(undefined);

const tabsListVariants = cva("inline-flex items-center", {
  variants: {
    variant: {
      underline: "border-b border-border gap-0",
      pills: "gap-1",
      filing:
        "flex items-end gap-0 overflow-x-auto scrollbar-gutter-stable w-fit max-w-full",
    },
  },
  defaultVariants: {
    variant: "underline",
  },
});

const tabsTriggerVariants = cva(
  "relative inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-bg transition-all focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        underline:
          "border-b-2 border-transparent px-3 py-2 -mb-px data-[state=active]:border-primary data-[state=active]:text-primary",
        pills:
          "rounded-ui-sm px-3 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-fg",
        filing:
          "rounded-t-ui-lg px-4 py-2 flex-shrink-0 border border-border " +
          "data-[state=active]:bg-surface-elevated data-[state=active]:text-fg " +
          "data-[state=active]:border-b-surface-elevated data-[state=active]:z-20 " +
          "data-[state=inactive]:bg-surface data-[state=inactive]:text-muted data-[state=inactive]:z-10",
      },
    },
    defaultVariants: {
      variant: "underline",
    },
  },
);

const tabsContentVariants = cva(
  "relative ring-offset-bg focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
  {
    variants: {
      variant: {
        underline: "mt-2",
        pills: "mt-2",
        filing:
          "bg-surface-elevated border border-border rounded-b-ui-lg rounded-tr-ui-lg -mt-px z-0 p-4",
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
}
export interface TabsTriggerProps
  extends React.ComponentPropsWithoutRef<typeof Trigger>,
    VariantProps<typeof tabsTriggerVariants> {
  /** Content after the label, inside the tab (an unsaved mark, a count, a toggle). Rendered as a
   *  SIBLING of the trigger button in a positioned wrapper, so it may hold its own button or
   *  Switch without nesting interactive elements; it is reachable by Tab, arrow keys still
   *  rove between triggers. The trigger reserves room for it. */
  trailing?: ReactNode;
  /** Cap this trigger's label width (any CSS length). Truncates with an ellipsis; the full text
   *  goes in `title` when the label is a plain string. Overrides the list's `triggerMaxWidth`.
   *  Default: no cap. */
  labelMaxWidth?: string;
}
export type TabsContentProps = React.ComponentPropsWithoutRef<typeof Content> &
  VariantProps<typeof tabsContentVariants>;

const Tabs = forwardRef<React.ComponentRef<typeof Root>, TabsProps>(
  ({ variant, ...props }, ref) => (
    <TabsVariantContext.Provider value={variant ?? "underline"}>
      <Root ref={ref} {...props} />
    </TabsVariantContext.Provider>
  ),
);
Tabs.displayName = "Tabs";

const TabsList = forwardRef<React.ComponentRef<typeof List>, TabsListProps>(
  ({ className, variant: explicitVariant, scrollable = false, fullWidth = false, fade = true, triggerMaxWidth, ...props }, ref) => {
    const ctxVariant = useContext(TabsVariantContext);
    const variant = explicitVariant ?? ctxVariant;
    const fadeRef = useEdgeFade<HTMLDivElement>(scrollable && fade);
    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        fadeRef(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [fadeRef, ref],
    );
    return (
      <TabsScrollableContext.Provider value={scrollable}>
       <TabsFullWidthContext.Provider value={fullWidth}>
       <TabsMaxWidthContext.Provider value={triggerMaxWidth}>
        <List
          ref={setRefs}
          className={cn(
            tabsListVariants({ variant }),
            // Scrollable underline: the 1px bottom rule is an inset shadow (not a border) so the
            // trigger's -mb-px underline stays inside the scroll box and is not clipped, and
            // `pb-px` keeps the total height identical. overflow-y-hidden = never a vertical bar.
            // Grid, not flex: `flex: 1 1 0` pads each tab by its own padding on top of the share, so tabs
            // with different padding (a `trailing` reserve) come out unequal. `minmax(auto, 1fr)` columns are
            // exactly equal until a tab's natural width (nowrap) no longer fits.
            fullWidth && "grid w-full auto-cols-[minmax(auto,1fr)] grid-flow-col",
            scrollable && "max-w-full overflow-x-auto overflow-y-hidden scrollbar-none",
            scrollable && fade && "edge-fade-x",
            scrollable && variant === "underline" && "border-b-0 pb-px shadow-[inset_0_-1px_0_0_var(--color-border)]",
            className,
          )}
          {...props}
        />
       </TabsMaxWidthContext.Provider>
       </TabsFullWidthContext.Provider>
      </TabsScrollableContext.Provider>
    );
  },
);
TabsList.displayName = "TabsList";

// Keyboard focus keeps the tab visible by moving the list's own scrollLeft (never an ancestor).
function revealInList(el: HTMLElement) {
  const list = el.closest<HTMLElement>('[role="tablist"]');
  if (!list) return;
  const l = list.getBoundingClientRect();
  const t = (el.parentElement?.dataset.tabWrapper != null ? el.parentElement : el).getBoundingClientRect();
  if (t.left < l.left) list.scrollLeft -= l.left - t.left;
  else if (t.right > l.right) list.scrollLeft += t.right - l.right;
}

const TabsTrigger = forwardRef<React.ComponentRef<typeof Trigger>, TabsTriggerProps>(
  ({ className, variant: explicitVariant, onFocus, trailing, labelMaxWidth, children, ...props }, ref) => {
    const ctxVariant = useContext(TabsVariantContext);
    const listMax = useContext(TabsMaxWidthContext);
    const maxWidth = labelMaxWidth ?? listMax;
    const scrollable = useContext(TabsScrollableContext);
    const fullWidth = useContext(TabsFullWidthContext);
    const variant = explicitVariant ?? ctxVariant;
    const wrapRef = useRef<HTMLSpanElement>(null);
    const trailRef = useRef<HTMLSpanElement>(null);
    const labelRef = useRef<HTMLSpanElement>(null);
    const hasTrailing = trailing != null && trailing !== false;
    const measure = useCallback(() => {
      const w = trailRef.current?.offsetWidth ?? 0;
      wrapRef.current?.style.setProperty("--tab-trailing-w", `${w}px`);
      // fullWidth: the label's width places the trailing mark right after it (see below).
      wrapRef.current?.style.setProperty("--tab-label-w", `${labelRef.current?.offsetWidth ?? 0}px`);
    }, []);
    useLayoutEffect(() => {
      const el = trailRef.current;
      if (!hasTrailing || !el) return;
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      if (labelRef.current) ro.observe(labelRef.current);
      return () => ro.disconnect();
    }, [hasTrailing, measure]);
    const trigger = (
      <Trigger
        ref={ref}
        className={cn(
          tabsTriggerVariants({ variant }),
          maxWidth && scrollable && "shrink-0",
          // fullWidth centres label + trailing as one group: the trailing mark's room (plus a
          // matching start padding) goes on the end side and the mark follows the label.
          hasTrailing && (fullWidth ? "flex-1 pe-[calc(var(--tab-trailing-w,0px)+var(--spacing)*4.5)]" : "pe-[calc(var(--tab-trailing-w,0px)+var(--spacing)*3.5)]"),
          className,
        )}
        onFocus={(e) => {
          if (scrollable) revealInList(e.currentTarget);
          else if (variant === "filing") {
            e.currentTarget.scrollIntoView({
              block: "nearest",
              inline: "nearest",
            });
          }
          onFocus?.(e);
        }}
        {...props}
      >
        {fullWidth && hasTrailing && !maxWidth ? (
          <span ref={labelRef}>{children}</span>
        ) : maxWidth ? (
          // Capped label: truncate inside the caller's max width; full text in title.
          <span ref={labelRef} className="min-w-0 truncate" style={{ maxWidth }} title={typeof children === "string" ? children : undefined}>
            {children}
          </span>
        ) : (
          children
        )}
      </Trigger>
    );
    if (!hasTrailing) return trigger;
    return (
      // relative wrapper = containing block for the trailing slot; no z-index of its own so the
      // filing trigger's stacking order is unchanged. Trailing sits above the trigger (z-30).
      <span ref={wrapRef} data-tab-wrapper="" className={cn("relative inline-flex", (variant === "filing" || (maxWidth && scrollable)) && "shrink-0")}>
        {trigger}
        <span
          ref={trailRef}
          className={cn(
            "absolute inset-y-0 z-30 flex items-center",
            // fullWidth: start = centre + (label + gap - trailing) / 2, i.e. just after the label of the centred group.
            fullWidth ? "start-[calc(50%+(var(--tab-label-w,0px)+var(--spacing)*1.5-var(--tab-trailing-w,0px))/2)]" : "end-2",
          )}
        >
          {trailing}
        </span>
      </span>
    );
  },
);
TabsTrigger.displayName = "TabsTrigger";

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
