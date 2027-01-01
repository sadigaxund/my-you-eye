import { forwardRef, useCallback, useEffect, useId, useRef } from "react";
import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useEdgeFade } from "../../lib/use-edge-fade";
import { Tooltip } from "../tooltip";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** Show only this option's `icon`, among text options (a trailing "+"): the `label` becomes the radio's
   *  accessible name and its Tooltip, the segment is square at the group's height and the icon takes the
   *  icon-only size. With `fullWidth` it fills an equal share like the others. Without an `icon` the label
   *  is shown as usual. Requires <TooltipProvider> like any Tooltip usage. */
  iconOnly?: boolean;
}

const segmentedControlVariants = cva(
  // relative: each option's sr-only radio is position:absolute; without an
  // in-component positioned ancestor its containing block search escapes
  // into the host app and native focus-scroll-into-view can scroll the
  // host's own scroll container instead of this one (#43).
  "relative inline-flex items-center rounded-ui border border-border bg-bg p-0.5 gap-0.5",
  {
  variants: {
    size: {
      xs: "h-5",
      sm: "h-7",
      md: "h-8",
      lg: "h-10",
    },
  },
  defaultVariants: {
    size: "sm",
  },
});

// Icon-only: square segments (aspect-square, px-0) with a size-scaled icon.
const ICON_ONLY_SEGMENT = "aspect-square px-0";
const ICON_ONLY_ICON = {
  xs: "[&>svg]:size-3",
  sm: "[&>svg]:size-4",
  md: "[&>svg]:size-4",
  lg: "[&>svg]:size-5",
} as const;

const segmentedSegmentVariants = cva(
  // Native <input type="radio"> inside the label carries the semantics and
  // the radiogroup's arrow-key model; the visible segment is this label,
  // which rings (thin, inset) only on keyboard focus (:focus-visible) of the hidden radio.
  "inline-flex h-full cursor-pointer select-none items-center justify-center rounded-[calc(var(--radius-ui)-3px)] px-2 text-sm text-muted transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] focus-ring-visible-within hover:text-fg has-[:focus-visible]:ring-[length:var(--focus-ring-width-thin)] has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-inset",
  {
    variants: {
      size: {
        xs: "px-1.5 text-xs",
        sm: "px-2.5 text-sm",
        md: "px-3 text-sm",
        lg: "px-4 text-sm",
      },
    },
    defaultVariants: {
      size: "sm",
    },
  },
);

/**
 * Heights: `xs` 20px, `sm` 28px (default), `md` 32px, `lg` 40px. The names do
 * not line up with Button/Input (`sm` 32px, `md` 40px): `md` here matches
 * Button/Input `size="sm"`, and `lg` (40px) matches Button/Input `size="md"`.
 * With `iconOnly`, segments are square (width = height of the inner track)
 * and the icon scales with the size: xs 12px, sm/md 16px, lg 20px.
 * Under a coarse pointer each segment has an invisible 44px tall touch area, and the outer two grow outward to
 * 44px wide; a middle segment narrower than 44px keeps its own width. With `scrollable` the scrolling group
 * clips the area to its inner height.
 */
export interface SegmentedControlProps<T extends string>
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof segmentedControlVariants> {
  /** The segments, in order. */
  options: ReadonlyArray<SegmentedOption<T>>;
  /** Value of the checked segment; controlled only, `undefined` checks none. */
  value: T | undefined;
  /** Called with the value of the segment the user picks. */
  onValueChange?: (value: T) => void;
  /** Hide label text; each label moves into its segment's Tooltip instead.
   *  Requires <TooltipProvider> like any Tooltip usage. */
  iconOnly?: boolean;
  /** Optional cap on each segment's label width (any CSS length, e.g. "10rem").
   *  A longer label truncates with an ellipsis and shows the full text on hover. Default: no cap. */
  segmentMaxWidth?: string;
  /** Overflow handling for many options: the group gets `max-w-full overflow-x-auto` with a hidden scrollbar,
   *  segments never shrink or wrap, and the checked segment is kept in view (only the group scrolls, never an ancestor). Default false. */
  scrollable?: boolean;
  /** Fill the container (`flex w-full`) with equal-width, centred segments instead of hugging the
   *  content. A label wider than its share truncates (full text in the tooltip title); cell padding shrinks first, so a label that fits the cell is never cut.
   *  With `scrollable`, segments share the width equally until they no longer fit, then keep
   *  their content width and the group scrolls. With `segmentMaxWidth`, the label cap still
   *  applies inside each equal segment. With `iconOnly`, segments fill the width instead of
   *  staying square. Default false. */
  fullWidth?: boolean;
  /** With `scrollable`: fade the edge(s) that have more segments past them (a CSS mask that tracks
   *  the scroll position, RTL-aware; none when everything fits). Default true. */
  fade?: boolean;
}

function SegmentedControlInner<T extends string>(
  { options, value, onValueChange, size, className, iconOnly = false, scrollable = false, fullWidth = false, fade = true, segmentMaxWidth, "aria-label": ariaLabel, ...props }: SegmentedControlProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const name = useId();
  // One tab stop, spelled out for scripts (#206): browsers Tab only to the checked radio, but a focus
  // trap (Dialog, Drawer, Popover) takes the first element with tabIndex >= 0, which would be the first segment.
  const tabStop = (options.find((o) => o.value === value && !o.disabled) ?? options.find((o) => !o.disabled))?.value;
  const groupRef = useRef<HTMLDivElement | null>(null);
  const fadeRef = useEdgeFade<HTMLDivElement>(scrollable && fade);
  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      groupRef.current = node;
      fadeRef(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref, fadeRef],
  );
  useEffect(() => {
    const group = groupRef.current;
    if (!scrollable || !group) return;
    const seg = group.querySelector<HTMLInputElement>("input:checked")?.closest("label");
    if (!seg) return;
    // Direct scrollLeft (not scrollIntoView) so ancestors never scroll. The
    // group is `relative`, so offsetLeft is measured from its padding edge.
    const start = seg.offsetLeft;
    const end = start + seg.offsetWidth;
    if (start < group.scrollLeft) group.scrollLeft = start;
    else if (end > group.scrollLeft + group.clientWidth) group.scrollLeft = end - group.clientWidth;
  }, [value, scrollable]);
  return (
    <div
      ref={setRefs}
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(segmentedControlVariants({ size }), fullWidth && "flex w-full", scrollable && "overflow-x-auto scrollbar-none", scrollable && fade && "edge-fade-x", "max-w-full", className)}
      {...props}
    >
      {options.map((option) => {
        const active = option.value === value;
        // Group-level `iconOnly` wins as before; a single option goes icon-only only when it has an icon.
        const only = iconOnly || (!!option.iconOnly && !!option.icon);
        const segment = (
          <label
            key={option.value}
            className={cn(
              segmentedSegmentVariants({ size }),
              scrollable ? "touch-target-segment-clipped" : "touch-target-segment",
              only && !fullWidth && ICON_ONLY_SEGMENT,
              // In a container narrower than the segments (#115) the group stops at max-w-full and
              // text segments shrink (min-w-0) so their labels truncate inside the border instead of
              // spilling past it. Square icon segments keep their size.
              only && !fullWidth ? "shrink-0" : "min-w-0",
              fullWidth && "min-w-0 flex-1",
              // Equal cells are centred, so the size's horizontal padding is invisible while the
              // label fits: shrink it to a hairline so labels truncate only when truly too wide (#160).
              fullWidth && !scrollable && !iconOnly && "px-1",
              fullWidth && scrollable && "min-w-fit",
              scrollable && "shrink-0 whitespace-nowrap",
              active ? "bg-primary/15 font-medium text-primary" : "",
              option.disabled && "cursor-not-allowed opacity-40 hover:text-muted",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={active}
              tabIndex={option.value === tabStop ? 0 : -1}
              disabled={option.disabled}
              aria-label={only ? option.label : undefined}
              onChange={() => onValueChange?.(option.value)}
              className="sr-only"
            />
            {option.icon && (
              <span aria-hidden="true" className={only ? cn("flex", ICON_ONLY_ICON[size ?? "sm"]) : "[&>svg]:size-3.5"}>
                {option.icon}
              </span>
            )}
            {!only &&
              (segmentMaxWidth ? (
                // Capped label: truncate inside the caller's max width; full text in title.
                <span className="min-w-0 truncate whitespace-nowrap text-trim" style={{ maxWidth: segmentMaxWidth }} title={option.label}>
                  {option.label}
                </span>
              ) : fullWidth ? (
                // Full-width: the label truncates inside its equal share of the row.
                <span className="min-w-0 truncate whitespace-nowrap text-trim" title={option.label}>{option.label}</span>
              ) : (
                // Content width while it fits; truncates only when the group is squeezed (#115).
                <span className="min-w-0 truncate whitespace-nowrap text-trim" title={option.label}>{option.label}</span>
              ))}
          </label>
        );
        // In icon-only mode (group or option) the label text survives as the tooltip content
        // instead of disappearing entirely (#9).
        return only ? (
          <Tooltip key={`tt-${option.value}`} content={option.label}>
            {segment}
          </Tooltip>
        ) : (
          segment
        );
      })}
    </div>
  );
}

// Generic forwardRef: TS can't carry a component's own generic through
// forwardRef's fixed type parameters, so the inner function owns the generic
// and this type-only cast restores it per call site. The RUNTIME value stays
// forwardRef's own object (React invokes .render itself — never call it).
type SegmentedControlComponent = <T extends string>(
  props: SegmentedControlProps<T> & { ref?: React.ForwardedRef<HTMLDivElement> },
) => React.JSX.Element;

export const SegmentedControl = Object.assign(
  forwardRef(SegmentedControlInner) as unknown as SegmentedControlComponent,
  { displayName: "SegmentedControl" },
);

export { segmentedControlVariants };
