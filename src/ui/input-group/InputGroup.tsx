import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// InputGroup is one bordered box around a field and its addons (#173): the box draws the single
// border and the single focus ring (focus-within), the field takes the remaining width, and each
// addon is sized to its own content, separated from the field by a divider. Done in CSS on the
// wrapper (the ButtonGroup approach): the field is any child (an Input variant="bare"), and a
// Button / DropdownMenuTrigger / Select trigger placed in an addon is stripped of its own radius
// and stretched to the group's height by selector, so nothing is cloned and nothing is forked.
//
//   - Height: the group owns it (sm 32px / md 40px = the Input tiers); the field and addon
//     buttons fill it, so every part shares one height.
//   - Text slot strategy: the field is `min-w-0 flex-1` so long text scrolls inside it; an addon
//     is `shrink-0` and keeps its content width; a plain-text addon truncates past `max-w-40` (title carries the full text).
//   - Disabled: the whole group is `inert` and dimmed; also pass `disabled` to the field for its
//     semantics (inert already removes it from the tab order and pointer).
const inputGroupVariants = cva(
  "flex w-full min-w-0 items-stretch overflow-hidden rounded-ui border text-sm ring-offset-bg backdrop-blur-ui focus-ring-within focus-within:ring-[length:var(--focus-ring-width)] focus-within:ring-ring [&>:not([data-addon])]:h-full [&>:not([data-addon])]:min-w-0 [&>:not([data-addon])]:flex-1",
  {
    variants: {
      variant: {
        default: "border-border bg-bg",
        filled: "border-transparent bg-secondary",
      },
      size: {
        sm: "h-8 text-xs [&_input]:text-xs",
        md: "h-10 text-sm",
      },
      invalid: {
        true: "border-danger ring-danger/30",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

// Plain-text addons truncate (full text in the title); element addons keep their own size. `leading-[normal]` puts the text on the field's own (normal) line box so both share one baseline in every font (Chromium otherwise lands 1px apart in e.g. Plus Jakarta).
const slot = (n: ReactNode) => (typeof n === "string" ? <span title={n} className="relative bottom-[var(--field-text-lift)] max-w-40 truncate leading-[normal]">{n}</span> : n);

const ADDON =
  "inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-muted [&>button]:h-full [&>button]:rounded-none [&>button]:border-0 [&>button]:text-fg has-[>button]:p-0";

export interface InputGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children">,
    VariantProps<typeof inputGroupVariants> {
  /** The field: an `<Input variant="bare" />` (or any control that fills the height). */
  children: ReactNode;
  /** Addon before the field: text ("https://"), a unit, a Button, a menu trigger. Sized to its content. */
  leading?: ReactNode;
  /** Addon after the field, same rules as `leading`. */
  trailing?: ReactNode;
  /** Dims and inerts the whole group; also pass `disabled` to the field. */
  disabled?: boolean;
}

const InputGroup = forwardRef<HTMLDivElement, InputGroupProps>(
  ({ className, variant, size, invalid, disabled, leading, trailing, children, ...props }, ref) => (
    <div
      ref={ref}
      role="group"
      inert={disabled || undefined}
      data-invalid={invalid ? "" : undefined}
      className={cn(inputGroupVariants({ variant, size, invalid }), disabled && "cursor-not-allowed opacity-50", className)}
      {...props}
    >
      {leading != null && leading !== false && (
        <span data-addon="" className={cn(ADDON, "border-e border-border px-3")}>{slot(leading)}</span>
      )}
      {children}
      {trailing != null && trailing !== false && (
        <span data-addon="" className={cn(ADDON, "border-s border-border px-3")}>{slot(trailing)}</span>
      )}
    </div>
  ),
);
InputGroup.displayName = "InputGroup";

export { InputGroup, inputGroupVariants };
