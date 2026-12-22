import { forwardRef, isValidElement, useId } from "react";
import type { CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useSlotWidth } from "../../lib/useSlotWidth";
import { InsetField, isInset } from "./Input.Inset";
import type { LabelPlacement } from "./Input.Inset";

// An <input> has no `text-box` trim, so its capitals sit low: the block padding is split unevenly by
// --field-text-lift (the total, and so the height, is unchanged). A file input keeps py-2; monospace
// fonts already sit high, so a `font-mono` field takes no lift.
const inputVariants = cva(
  "flex w-full rounded-ui border bg-bg px-3 pt-[calc(var(--spacing)*2-var(--field-text-lift))] pb-[calc(var(--spacing)*2+var(--field-text-lift))] [&[type=file]]:py-2 [&.font-mono]:[--field-text-lift:0px] text-sm ring-offset-bg placeholder:text-muted focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[invalid]:border-danger",
  {
    variants: {
      variant: {
        default: "border-border",
        filled: "border-transparent bg-secondary",
        // Embedded in a surface that already draws the box (a picker's search row): no border,
        // fill or ring of its own; the container's divider and active row carry focus.
        bare: "border-transparent bg-transparent focus-visible:ring-0",
      },
      size: {
        sm: "h-8 text-xs",
        md: "h-10 text-sm",
      },
      invalid: {
        true: "border-danger ring-danger/30",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {
  /** Slot rendered inside the field's left edge (icon, unit prefix). Any defined value
   * (`null`/`false` included) keeps the wrapped element tree, so a slot that appears later
   * (`leading={text ? <Icon/> : null}`) never remounts the `<input>` or drops focus (#161).
   * `undefined` (or omitting the prop) gives the bare `<input>`. */
  leading?: ReactNode;
  /** Slot rendered inside the field's right edge (same null-vs-undefined rule as `leading`, #161) — shortcut hints via Kbd,
   * unit suffixes. Decorative slot content should be aria-hidden by the
   * caller when it repeats the input's accessible label (#29 rule). */
  trailing?: ReactNode;
  /** Inset label (#96): the field becomes a two-line box with this text as a
   * small muted line above the value. It is a real `<label for>` (the field's
   * accessible name) and truncates with a title. Height is fixed per `size`
   * (`--height-field-inset-*`), identical to TagInput and AutocompleteInput.
   * `leading`/`trailing` stay at the box edges, centred on the whole box. */
  label?: string;
  /** Only "inset" exists; `label` alone implies it. */
  labelPlacement?: LabelPlacement;
}

// A plain-text slot: a string/number, or a host element holding only that (`<span>px</span>`).
// Chromium lays the field's own text out on the font's `normal` line box, while a slot's text sits
// on whatever line-height its class sets, so in some fonts (serif, Plus Jakarta) the two baselines
// land 1px apart. Text slots therefore take `line-height: normal` too (the slot box and its direct
// child, which a `text-xs` span would otherwise override) and share the field's baseline in every
// font. Icons, Kbd and buttons keep their own metrics: they are centred, not baseline-bound.
const isText = (n: ReactNode): boolean =>
  typeof n === "string" || typeof n === "number" ||
  (isValidElement<{ children?: ReactNode }>(n) && typeof n.type === "string" &&
    (typeof n.props.children === "string" || typeof n.props.children === "number"));
const TEXT_SLOT = "leading-[normal] [&>*]:leading-[normal] -translate-y-[calc(var(--field-text-lift)*2)]";

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant, size, invalid, leading, trailing, label, labelPlacement, ...props }, ref) => {
    // #161: any defined slot value (null and false included) keeps the wrapper, so
    // `trailing={text ? <Go/> : null}` / `trailing={text && <Go/>}` keep one element tree (and
    // focus) as the value flips. `undefined` means "no slot", so a wrapper component that
    // forwards an unset prop still renders the bare <input> it always did.
    const wrapped = leading !== undefined || trailing !== undefined;
    const autoId = useId();
    // #88: the slots stay absolutely positioned, but the input's padding follows
    // the measured slot width. Padding = max(today's fixed value, slot width +
    // its inset + a gap), so Kbd/unit/copy usages are unchanged and a wide
    // add-on (a dropdown trigger) never overlaps typed text. Until measured
    // (SSR / first paint) the var is unset and the fixed value applies.
    const [leadRef, leadW] = useSlotWidth(Boolean(leading));
    const [trailRef, trailW] = useSlotWidth(Boolean(trailing));
    const slotVars = {
      ...(leadW !== null && { "--input-lead-w": `${leadW}px` }),
      ...(trailW !== null && { "--input-trail-w": `${trailW}px` }),
    } as CSSProperties;
    if (isInset(label, labelPlacement)) {
      const { disabled, id = autoId, ...rest } = props;
      const bad = invalid || rest["aria-invalid"] === true || rest["aria-invalid"] === "true" || (rest as Record<string, unknown>)["data-invalid"] != null;
      return (
        <InsetField
          label={label}
          controlId={id}
          // The inset field draws its own box; "bare" has no meaning there and renders like
          // "default" (no variant class, so the base border colour applies). Type-only cast:
          // a runtime mapping cost bytes the Button+Input budget doesn't have.
          variant={variant as "default" | "filled" | null | undefined}
          size={size}
          invalid={Boolean(bad)}
          disabled={disabled}
          leading={leading}
          trailing={trailing}
          // With a label, className styles the box (layout), not the bare input.
          className={className}
        >
          <input
            ref={ref}
            id={id}
            disabled={disabled}
            // `relative bottom-…`: the same lift as the boxed field, for a borderless line with no padding.
            className="relative bottom-[var(--field-text-lift)] h-field-inset-line w-full min-w-0 bg-transparent p-0 outline-none placeholder:text-muted disabled:cursor-not-allowed"
            {...rest}
          />
        </InsetField>
      );
    }
    const control = (
      <input
        ref={ref}
        className={cn(
          "backdrop-blur-ui",
          inputVariants({ variant, size, invalid }),
          leading && "pl-[max(2.25rem,calc(var(--input-lead-w,0px)+1rem))]",
          trailing && "pr-[max(2.75rem,calc(var(--input-trail-w,0px)+0.875rem))]",
          className,
        )}
        {...props}
      />
    );
    if (!wrapped) return control;
    return (
      <span className="relative inline-flex w-full items-center" style={slotVars}>
        {leading && (
          <span ref={leadRef} className={cn("pointer-events-none absolute left-3 z-10 inline-flex items-center", isText(leading) && TEXT_SLOT)}>
            {leading}
          </span>
        )}
        {control}
        {trailing && (
          <span ref={trailRef} className={cn("absolute right-2.5 z-10 inline-flex items-center", isText(trailing) && TEXT_SLOT)}>
            {trailing}
          </span>
        )}
      </span>
    );
  },
);
Input.displayName = "Input";

export { Input, inputVariants };
