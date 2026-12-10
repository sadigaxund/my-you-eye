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

export interface CollapsibleProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  /** Header content (the whole header is the toggle button). Truncates to one line. */
  title: ReactNode;
  /** Always mounted; inert while closed, so typed state survives a close/reopen. */
  children: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  /**
   * Header size, matching the Button tiers: "sm" (default, 32px, text-xs) or "md" (40px, text-sm,
   * the size of md list labels).
   */
  size?: "sm" | "md";
  /** Header text size. Unset follows `size` (`sm` is text-xs, `md` is text-sm). `"sm"` gives a 32px header
   *  with text-sm text (the size of list rows), i.e. `size="sm"` height with the larger type. */
  textSize?: "xs" | "sm";
}

/**
 * Disclosure section. Closed content stays mounted but `inert` (out of the tab
 * order and the accessibility tree), so form fields keep their values.
 */
const Collapsible = forwardRef<HTMLDivElement, CollapsibleProps>(
  ({ title, children, open: openProp, defaultOpen = false, onOpenChange, disabled = false, size = "sm", textSize, className, ...props }, ref) => {
    const uid = useId();
    const [inner, setInner] = useState(defaultOpen);
    const open = openProp ?? inner;
    const toggle = () => {
      if (disabled) return;
      if (openProp === undefined) setInner(!open);
      onOpenChange?.(!open);
    };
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
          className={cn("w-full min-w-0 justify-start", textSize === "sm" && "text-sm", textSize === "xs" && "text-xs")}
        >
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            className={cn(
              "size-4 shrink-0 fill-none stroke-current transition-transform duration-[var(--duration-normal)] ease-[var(--ease-standard)] motion-reduce:transition-none",
              open ? "rotate-90" : "rtl:rotate-180",
            )}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 3.5 10.5 8 6 12.5" />
          </svg>
          {/* Strategy: truncate (+ title when the header is plain text). text-trim-cap centres the
              capitals (and so the chevron beside them) in the fixed-height header (#167). */}
          <span className="min-w-0 truncate text-trim-cap" title={typeof title === "string" ? title : undefined}>{title}</span>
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
          <div className="-m-1 min-h-0 min-w-0 overflow-hidden p-1">{children}</div>
        </div>
      </div>
    );
  },
);
Collapsible.displayName = "Collapsible";

export { Collapsible, collapsibleRegionVariants };
