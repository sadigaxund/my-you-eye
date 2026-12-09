import { forwardRef } from "react";
import type { ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { triggerVariants } from "../select/Select";

export interface FieldTriggerProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "value">,
    VariantProps<typeof triggerVariants> {
  /** The chosen value to show. Nothing (null / undefined / "") shows `placeholder` in the muted colour. */
  value?: ReactNode;
  placeholder?: string;
}

/**
 * A SelectTrigger's closed look (input surface, border, chevron, `sm` / `md`) on a plain button, for
 * custom pickers that open something other than a Select list: use it as the `trigger` of a Combobox
 * or inside `PopoverTrigger asChild`, and it sits among ordinary Selects pixel for pixel. It forwards
 * its ref and spreads rest props, so Popover/Radix can drive it.
 */
const FieldTrigger = forwardRef<HTMLButtonElement, FieldTriggerProps>(
  ({ className, size, invalid, value, placeholder, children, type = "button", ...props }, ref) => {
    const shown = children ?? value;
    const empty = shown == null || shown === "";
    return (
      <button
        ref={ref}
        type={type}
        data-placeholder={empty ? "" : undefined}
        className={cn("backdrop-blur-ui", triggerVariants({ size, invalid }), className)}
        {...props}
      >
        {/* Value slot: one line, truncates with an ellipsis (§3a.1), full text in `title` for a plain
            string (on hover otherwise); the chevron never shrinks. */}
        <span
          className="block min-w-0 flex-1 truncate text-start text-trim-cap"
          title={typeof (empty ? placeholder : shown) === "string" ? ((empty ? placeholder : shown) as string) : undefined}
          onMouseEnter={(e) => {
            if (!e.currentTarget.title) e.currentTarget.title = e.currentTarget.textContent ?? "";
          }}
        >
          {empty ? placeholder : shown}
        </span>
        <span aria-hidden className="ml-2 flex size-4 shrink-0 items-center justify-center opacity-50">
          <svg viewBox="0 0 8 8" className="size-3 fill-current">
            <path d="M0 2l4 4 4-4" />
          </svg>
        </span>
      </button>
    );
  },
);
FieldTrigger.displayName = "FieldTrigger";

export { FieldTrigger };
