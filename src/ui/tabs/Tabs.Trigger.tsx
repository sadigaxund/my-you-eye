import { useContext, forwardRef, useCallback, useLayoutEffect, useRef } from "react";
import type { ReactElement, ReactNode } from "react";
import { Trigger } from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Tooltip } from "../tooltip";
import { TabsFullWidthContext, TabsSlideContext, TabsMaxWidthContext, TabsScrollableContext, TabsVariantContext } from "./Tabs.context";
import { viewOf } from "../../lib/view-of";

const tabsTriggerVariants = cva(
  "relative inline-flex items-center justify-center whitespace-nowrap text-sm font-medium ring-offset-bg transition-[color,background-color,border-color,box-shadow,opacity] focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        underline:
          // The 2px indicator border is part of the tab's box, so the label moves down by half of it.
          "min-h-9.5 border-b-2 border-transparent px-3 pt-[calc(var(--spacing)*2+1px)] pb-[calc(var(--spacing)*2-1px)] -mb-px data-[state=active]:border-primary data-[state=active]:text-primary",
        pills:
          "min-h-8 rounded-ui-sm px-3 py-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-fg",
        filing:
          "min-h-9.5 rounded-t-ui-lg px-4 py-2 flex-shrink-0 border border-border " +
          "data-[state=active]:bg-surface-elevated data-[state=active]:text-fg " +
          // Active tab: no bottom border (its sides run on to the panel's top rule) and +1px bottom padding to keep the
          // height, so no mitred corner nicks the panel's border; its fill covers the rule under it (#fb).
          "data-[state=active]:border-b-0 data-[state=active]:pb-[calc(var(--spacing)*2+1px)] data-[state=active]:z-20 " +
          // A translucent --color-surface-elevated (glass, frosted) lets the panel's top rule show through the
          // tab: one more fill layer on the last row (the row that overlaps that rule) buries it.
          "data-[state=active]:bg-[linear-gradient(var(--color-surface-elevated),var(--color-surface-elevated))] data-[state=active]:bg-[length:100%_1px] data-[state=active]:bg-bottom data-[state=active]:bg-no-repeat " +
          "data-[state=inactive]:bg-surface data-[state=inactive]:text-muted data-[state=inactive]:z-10",
      },
    },
    defaultVariants: {
      variant: "underline",
    },
  },
);

export interface TabsTriggerProps
  extends React.ComponentPropsWithoutRef<typeof Trigger>,
    VariantProps<typeof tabsTriggerVariants> {
  /** Content after the label, inside the tab (an unsaved mark, a count, a toggle). Rendered as a
   *  SIBLING of the trigger button in a positioned wrapper, so it may hold its own button or
   *  Switch without nesting interactive elements; it is reachable by Tab, arrow keys still
   *  rove between triggers. The trigger reserves room for it. */
  trailing?: ReactNode;
  /** Icon before the label (16px). */
  icon?: ReactNode;
  /** With `icon`: show only the icon, in a square tab. The label (`children`) stays the accessible name and,
   *  when it is plain text, becomes the tab's Tooltip (requires <TooltipProvider>). With the list's
   *  `fullWidth` the tab fills an equal share. Without an `icon` the label is shown as usual. */
  iconOnly?: boolean;
  /** Cap this trigger's label width (any CSS length). Truncates with an ellipsis; the full text
   *  goes in `title` when the label is a plain string. Overrides the list's `triggerMaxWidth`.
   *  Default: no cap. */
  labelMaxWidth?: string;
}

// Optical centring: a plain-text label is centred on its cap height, not its line box (whose ascent/descent
// split differs per font, so the text reads ~1px high or low). The trigger's height is a fixed `min-h-*`
// (the size it always rendered at), so trimming the label never shrinks the tab. Rich children keep their layout.
const LABEL = "text-trim-cap";

// `iconOnly`: a square of the variant's own height, unless the list is `fullWidth`.
const SQUARE = { underline: "w-9.5 px-0", filing: "w-9.5 px-0", pills: "w-8 px-0" } as const;
const ICON = "flex shrink-0 items-center [&>svg]:size-4";

// Keyboard focus keeps the tab visible by moving the list's own scrollLeft (never an ancestor).
function revealInList(el: HTMLElement) {
  const list = el.closest<HTMLElement>('[role="tablist"]');
  if (!list) return;
  const l = list.getBoundingClientRect();
  const t = (el.parentElement?.dataset.tabWrapper != null ? el.parentElement : el).getBoundingClientRect();
  if (t.left < l.left) list.scrollLeft -= l.left - t.left;
  else if (t.right > l.right) list.scrollLeft += t.right - l.right;
}

// An active pills tab is filled with --color-primary, so trailing content drawn in primary (a checked
// Switch, a primary Badge) would melt into it. While the tab is active, the trailing slot swaps the
// primary pair (and the page background, which Switch's knob uses) so that content reads inverted:
// white track + primary knob, white badge text. The wrapper captures the outer values first; setting
// them on the same element would be a custom-property cycle. Token override only, no per-child CSS.
const PILL_SCOPE = "[--tab-pill-fill:var(--color-primary)] [--tab-pill-on:var(--color-primary-fg)]";
const PILL_INVERT =
  "group-has-[[data-state=active]]/tab:[--color-primary:var(--tab-pill-on)] group-has-[[data-state=active]]/tab:[--color-primary-fg:var(--tab-pill-fill)] group-has-[[data-state=active]]/tab:[--color-bg:var(--tab-pill-fill)]";

const TabsTrigger = forwardRef<React.ComponentRef<typeof Trigger>, TabsTriggerProps>(
  ({ className, variant: explicitVariant, onFocus, trailing, icon, iconOnly = false, labelMaxWidth, children, ...props }, ref) => {
    const ctxVariant = useContext(TabsVariantContext);
    const listMax = useContext(TabsMaxWidthContext);
    const maxWidth = labelMaxWidth ?? listMax;
    const scrollable = useContext(TabsScrollableContext);
    const fullWidth = useContext(TabsFullWidthContext);
    const slide = useContext(TabsSlideContext);
    const variant = explicitVariant ?? ctxVariant;
    const wrapRef = useRef<HTMLSpanElement>(null);
    const trailRef = useRef<HTMLSpanElement>(null);
    const labelRef = useRef<HTMLSpanElement>(null);
    const hasTrailing = trailing != null && trailing !== false;
    const hasIcon = icon != null && icon !== false;
    const only = iconOnly && hasIcon;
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
      const ro = new (viewOf(el).ResizeObserver)(measure);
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
          slide && "data-[state=active]:border-transparent",
          // fullWidth centres label + trailing as one group: the trailing mark's room (plus a
          // matching start padding) goes on the end side and the mark follows the label.
          hasTrailing && (fullWidth ? "flex-1 pe-[calc(var(--tab-trailing-w,0px)+var(--spacing)*4.5)]" : "pe-[calc(var(--tab-trailing-w,0px)+var(--spacing)*3.5)]"),
          hasIcon && !only && "gap-1.5",
          only && !fullWidth && SQUARE[variant],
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
        {hasIcon && (
          <span aria-hidden="true" className={ICON}>{icon}</span>
        )}
        {only ? (
          <span className="sr-only">{children}</span>
        ) : fullWidth && hasTrailing && !maxWidth ? (
          <span ref={labelRef} className={LABEL}>{children}</span>
        ) : maxWidth ? (
          // Capped label: truncate inside the caller's max width; full text in title.
          <span ref={labelRef} className={cn("min-w-0 truncate", LABEL)} style={{ maxWidth }} title={typeof children === "string" ? children : undefined}>
            {children}
          </span>
        ) : typeof children === "string" || typeof children === "number" ? (
          <span className={LABEL}>{children}</span>
        ) : (
          children
        )}
      </Trigger>
    );
    // The Tooltip goes on a wrapper, never on the Trigger itself: Tooltip's `data-state` would replace the
    // tab's `data-state="active"`. Focus and pointer events reach the wrapper by bubbling.
    const tip = (node: ReactElement) =>
      only && (typeof children === "string" || typeof children === "number") ? (
        <Tooltip content={String(children)}>
          <span className={cn("inline-flex", fullWidth && "[&>*]:flex-1")}>{node}</span>
        </Tooltip>
      ) : node;
    if (!hasTrailing) return tip(trigger);
    return tip(
      // relative wrapper = containing block for the trailing slot; no z-index of its own so the
      // filing trigger's stacking order is unchanged. Trailing sits above the trigger (z-30).
      <span ref={wrapRef} data-tab-wrapper="" className={cn("group/tab relative inline-flex", (variant === "filing" || (maxWidth && scrollable)) && "shrink-0", variant === "pills" && PILL_SCOPE)}>
        {trigger}
        <span
          ref={trailRef}
          className={cn(
            "absolute inset-y-0 z-30 flex items-center",
            variant === "pills" && PILL_INVERT,
            // fullWidth: start = centre + (label + gap - trailing) / 2, i.e. just after the label of the centred group.
            fullWidth ? "start-[calc(50%+(var(--tab-label-w,0px)+var(--spacing)*1.5-var(--tab-trailing-w,0px))/2)]" : "end-2",
          )}
        >
          {trailing}
        </span>
      </span>,
    );
  },
);
TabsTrigger.displayName = "TabsTrigger";

export { TabsTrigger };
