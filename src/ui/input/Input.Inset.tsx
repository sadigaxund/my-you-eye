import { forwardRef } from "react";
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import { cn } from "../../lib/cn";

/** Where a field's `label` renders. Only "inset" exists today (the label is the
 * small line inside the box, above the value); `label` alone implies it. */
export type LabelPlacement = "inset";

/** True when a field should render the inset two-line box. */
export const isInset = (label: string | undefined, placement: LabelPlacement | undefined): label is string =>
  label !== undefined && (placement ?? "inset") === "inset";

/**
 * The box shared by Input, TagInput and AutocompleteInput when `label` is set.
 * Internal (not exported from the package). Height comes from the
 * `--height-field-inset-*` tokens, so the three fields line up in one grid row.
 * `grow` swaps the fixed height for a min-height (TagInput: chips may wrap).
 * Plain class lookups, no cva/Label: this file ships in every Button+Input bundle.
 */
const BOX =
  "flex w-full min-w-0 cursor-text items-center gap-2 rounded-ui border bg-bg px-3 text-sm ring-offset-bg backdrop-blur-ui focus-ring-within focus-within:ring-[length:var(--focus-ring-width)] focus-within:ring-ring";
// Fixed height (Input, AutocompleteInput) or min-height (TagInput: chips may wrap) per size.
const SIZE = {
  sm: { fixed: "h-field-inset-sm py-0.5 text-xs", grow: "min-h-field-inset-sm py-0.5 text-xs" },
  md: { fixed: "h-field-inset-md py-1", grow: "min-h-field-inset-md py-1" },
} as const;

export interface InsetFieldProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  variant?: "default" | "filled" | null;
  size?: "sm" | "md" | null;
  /** min-height instead of height (TagInput). */
  grow?: boolean;
  label: string;
  /** id of the inner control the `<label for>` points at. */
  controlId: string;
  invalid?: boolean;
  disabled?: boolean;
  /** Slot at the box's left edge, vertically centred on the whole box. */
  leading?: ReactNode;
  /** Slot at the box's right edge, vertically centred on the whole box. */
  trailing?: ReactNode;
  /** The value line (an input, or TagInput's chips + input). */
  children: ReactNode;
}

/** A press on dead space (padding, the label gap, a leading icon) focuses the
 * inner input; presses on the input or any button (chip, remove) keep their own behaviour. */
const focusInput = (e: MouseEvent<HTMLDivElement>) => {
  if ((e.target as HTMLElement).closest("input,button,a")) return;
  e.preventDefault();
  e.currentTarget.querySelector("input")?.focus();
};

const InsetField = forwardRef<HTMLDivElement, InsetFieldProps>(
  ({ label, controlId, variant, size, grow, invalid, disabled, leading, trailing, className, children, onMouseDown, ...props }, ref) => (
    <div
      ref={ref}
      data-invalid={invalid ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        BOX,
        SIZE[size ?? "md"][grow ? "grow" : "fixed"],
        variant === "filled" ? "border-transparent bg-secondary" : "border-border",
        invalid && "border-danger ring-danger/30",
        disabled && "cursor-not-allowed opacity-50",
        className,
      )}
      onMouseDown={(e) => { onMouseDown?.(e); focusInput(e); }}
      {...props}
    >
      {leading && <span className="inline-flex shrink-0 items-center">{leading}</span>}
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        {/* Label text strategy: truncate, full text in the title. */}
        {/* Plain <label>, not ui/Label: Label pulls Radix into the Button+Input bundle. */}
        <label htmlFor={controlId} title={label} className="block cursor-text truncate text-xs leading-4 text-muted">
          {label}
        </label>
        {children}
      </div>
      {trailing && <span className="inline-flex shrink-0 items-center">{trailing}</span>}
    </div>
  ),
);
InsetField.displayName = "InsetField";

export { InsetField };
