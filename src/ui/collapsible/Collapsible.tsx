import { forwardRef, useId, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Button } from "../button";

// Height animates without measuring: grid-template-rows 0fr -> 1fr. No transition
// under prefers-reduced-motion.
const collapsibleRegionVariants = cva(
  "grid grid-rows-[0fr] transition-[grid-template-rows] duration-[var(--duration-normal)] ease-[var(--ease-standard)] motion-reduce:transition-none data-[open=true]:grid-rows-[1fr]",
);

// `contentAlign="title"`: the title's distance from the row's start, from the same steps the header uses: the
// Button's padding (`px-3` sm, `px-4` md), plus, with the chevron before the title, its `size-4` and the Button's gap.
const TITLE_INDENT = {
  start: {
    sm: "ps-[calc(var(--spacing)*3+var(--spacing)*4+var(--spacing-inline))]",
    md: "ps-[calc(var(--spacing)*4+var(--spacing)*4+var(--spacing-inline))]",
  },
  end: { sm: "ps-3", md: "ps-4" },
} as const;

const TEXT_SIZE = { xs: "text-xs", sm: "text-sm", base: "text-base", lg: "text-lg" } as const;

export interface CollapsibleProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  /** Header content (the whole header is the toggle button). Truncates to one line. */
  title: ReactNode;
  /** Always mounted; inert while closed, so typed state survives a close/reopen. */
  children: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled; default false. */
  defaultOpen?: boolean;
  /** Called with the requested state when the header is pressed. */
  onOpenChange?: (open: boolean) => void;
  /** Disable the header button so it cannot be toggled; default false. */
  disabled?: boolean;
  /**
   * Header size, matching the Button tiers: "sm" (default, 32px, text-xs) or "md" (40px, text-sm,
   * the size of md list labels).
   */
  size?: "sm" | "md";
  /** Header text size. Unset follows `size` (`sm` is text-xs, `md` is text-sm). `"sm"` gives a 32px header
   *  with text-sm text (the size of list rows), i.e. `size="sm"` height with the larger type; `"base"` and
   *  `"lg"` stand above 16px body text. The header height still follows `size`. */
  textSize?: "xs" | "sm" | "base" | "lg";
  /** Where the content starts: "edge" (default) at the component's edge, "title" on the title text's line. */
  contentAlign?: "edge" | "title";
  /** "start" (default): chevron before the title. "end": at the row's far edge. */
  chevron?: "start" | "end";
}

/**
 * Disclosure section. Closed content stays mounted but `inert` (out of the tab
 * order and the accessibility tree), so form fields keep their values.
 */
const Collapsible = forwardRef<HTMLDivElement, CollapsibleProps>(
  ({ title, children, open: openProp, defaultOpen = false, onOpenChange, disabled = false, size = "sm", textSize, contentAlign = "edge", chevron = "start", className, ...props }, ref) => {
    const uid = useId();
    const [inner, setInner] = useState(defaultOpen);
    const open = openProp ?? inner;
    const toggle = () => {
      if (disabled) return;
      if (openProp === undefined) setInner(!open);
      onOpenChange?.(!open);
    };
    const glyph = (
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        className={cn(
          "size-4 shrink-0 fill-none stroke-current transition-transform duration-[var(--duration-normal)] ease-[var(--ease-standard)] motion-reduce:transition-none",
          chevron === "end" && "ms-auto",
          open ? "rotate-90" : "rtl:rotate-180",
        )}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 3.5 10.5 8 6 12.5" />
      </svg>
    );
    return (
      <div ref={ref} data-open={open} className={cn("min-w-0", className)} {...props}>
        <Button
          id={`${uid}-h`}
          type="button"
          variant="ghost"
          size={size}
          disabled={disabled}
          aria-expanded={open}
          aria-controls={`${uid}-r`}
          onClick={toggle}
          className={cn("w-full min-w-0 justify-start", textSize && TEXT_SIZE[textSize])}
        >
          {chevron === "start" && glyph}
          {/* Strategy: truncate (+ title when the header is plain text). text-trim-cap centres the
              capitals (and so the chevron beside them) in the fixed-height header (#167). */}
          <span className="min-w-0 truncate text-trim-cap" title={typeof title === "string" ? title : undefined}>{title}</span>
          {chevron === "end" && glyph}
        </Button>
        <div
          id={`${uid}-r`}
          role="region"
          aria-labelledby={`${uid}-h`}
          data-open={open}
          inert={!open}
          className={collapsibleRegionVariants()}
        >
          {/* -m-1/p-1 keeps focus rings of inner fields from being clipped by overflow-hidden. */}
          <div className="-m-1 min-h-0 min-w-0 overflow-hidden p-1">
            {contentAlign === "title" ? <div className={TITLE_INDENT[chevron][size]}>{children}</div> : children}
          </div>
        </div>
      </div>
    );
  },
);
Collapsible.displayName = "Collapsible";

export { Collapsible, collapsibleRegionVariants };
