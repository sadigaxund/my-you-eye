import { forwardRef, isValidElement, lazy, Suspense, useCallback, useId, useState } from "react";
import type { CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useSlotWidth } from "../../lib/useSlotWidth";
import { InsetField, isInset } from "./Input.Inset";
import type { LabelPlacement } from "./Input.Inset";

const InputOverflow = lazy(() => import("./Input.Overflow"));
// Hides the input's own text while Input.Overflow draws it (it sets `data-overflow`). Plain `clip`
// shows again on focus, on autofill and in forced-colors mode, so there is always exactly one text.
const OVERFLOW =
  "peer [@media(forced-colors:none)]:[&[data-overflow]:not(:focus):not(:autofill)]:[-webkit-text-fill-color:transparent]";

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
  /** "md" (default, 40px) or "sm" (32px). "md" is the size for touch: "sm" keeps its 32px there. */
  size?: "sm" | "md" | null;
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
  /** What a value longer than the field looks like while it is not focused (#232). `"clip"` (default): cut at
   * the edge. `"fade"`: fades out at the end. `"glide"`: fades, and glides once to its end and back when the
   * value changes or the pointer enters (not with reduced motion). Text-like types only; others stay `"clip"`. */
  overflow?: "clip" | "fade" | "glide";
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
  ({ className, variant, size, invalid, leading, trailing, label, labelPlacement, overflow = "clip", ...props }, ref) => {
    // #161: any defined slot value (null and false included) keeps the wrapper, so
    // `trailing={text ? <Go/> : null}` / `trailing={text && <Go/>}` keep one element tree (and
    // focus) as the value flips. `undefined` means "no slot", so a wrapper component that
    // forwards an unset prop still renders the bare <input> it always did.
    const wrapped = leading !== undefined || trailing !== undefined;
    const autoId = useId();
    const drawn = overflow !== "clip";
    const [node, setNode] = useState<HTMLInputElement | null>(null);
    const bothRefs = useCallback(
      (el: HTMLInputElement | null) => {
        setNode(el);
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      },
      [ref],
    );
    const inputRef = drawn ? bothRefs : ref;
    const copy = drawn && (
      <Suspense fallback={null}>
        <InputOverflow input={node} glide={overflow === "glide"} />
      </Suspense>
    );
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
          {((input) => (drawn ? <span className="relative flex w-full min-w-0">{input}{copy}</span> : input))(
            <input
              ref={inputRef}
              id={id}
              disabled={disabled}
              // `relative bottom-…`: the same lift as the boxed field, for a borderless line with no padding.
              className={cn("relative bottom-[var(--field-text-lift)] h-field-inset-line w-full min-w-0 bg-transparent p-0 outline-none placeholder:text-muted disabled:cursor-not-allowed", drawn && OVERFLOW)}
              {...rest}
            />,
          )}
        </InsetField>
      );
    }
    const control = (
      <input
        ref={inputRef}
        className={cn(
          "backdrop-blur-ui",
          inputVariants({ variant, size, invalid }),
          leading && "pl-[max(2.25rem,calc(var(--input-lead-w,0px)+1rem))]",
          trailing && "pr-[max(2.75rem,calc(var(--input-trail-w,0px)+0.875rem))]",
          drawn && OVERFLOW,
          className,
        )}
        {...props}
      />
    );
    if (!wrapped && !drawn) return control;
    return (
      // In an InputGroup the group sizes this box, not the input: pass the height on.
      <span className={cn("relative inline-flex w-full items-center", drawn && "[[role=group]>&>input]:h-full")} style={slotVars}>
        {leading && (
          <span ref={leadRef} className={cn("pointer-events-none absolute left-3 z-10 inline-flex items-center", isText(leading) && TEXT_SLOT)}>
            {leading}
          </span>
        )}
        {control}
        {copy}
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
