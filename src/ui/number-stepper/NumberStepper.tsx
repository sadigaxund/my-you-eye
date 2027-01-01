import { forwardRef, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Button } from "../button";
import { cn } from "../../lib/cn";
import { viewOf } from "../../lib/view-of";
import { useHoldRepeat } from "./NumberStepper.useHold";

// The number's slot. Fixed width (token), so a longer or shorter number never moves the buttons; a
// text that does not fit truncates, with the full text in `title`.
const numberStepperVariants = cva(
  "flex w-[var(--width-number-stepper-value)] shrink-0 items-center justify-center rounded-ui-sm font-semibold tabular-nums text-fg focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
  {
    variants: { size: { sm: "h-6 text-sm", md: "h-8 text-sm" } },
    defaultVariants: { size: "sm" },
  },
);

/** Decimal places of `n`, so 0.1 steps give 0.3 and not 0.30000000000000004. */
const decimals = (n: number) => {
  const [mantissa, exponent = "0"] = String(n).split("e");
  return Math.min(100, Math.max(0, (mantissa.split(".")[1]?.length ?? 0) - Number(exponent)));
};

export interface NumberStepperProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "children">,
    VariantProps<typeof numberStepperVariants> {
  /** Controlled number. Pass `onValueChange` with it. */
  value?: number;
  /** Initial number for uncontrolled use. Default `min`, or 0 without one. */
  defaultValue?: number;
  /** Called with the next number after a button, a held button or a key. */
  onValueChange?: (value: number) => void;
  /** Lowest number; the minus button is disabled there. */
  min?: number;
  /** Highest number; the plus button is disabled there. */
  max?: number;
  /** One press or arrow key, counted from the current value. Default 1. */
  step?: number;
  /** PageUp / PageDown. Default 10 steps. */
  largeStep?: number;
  /** The shown text, also read out (`aria-valuetext`). Default the number itself. */
  format?: (value: number) => string;
  /** Accessible name of the number. No visible label is drawn; place it in a labelled row. */
  label: string;
  /** "sm" (default): 24px buttons. "md": 32px buttons. Both have a 44px press area on touch. */
  size?: "sm" | "md" | null;
  /** Disable both buttons and keyboard stepping; default false. */
  disabled?: boolean;
  /** Accessible name of the minus button. Default "Less {label}". */
  decrementLabel?: string;
  /** Accessible name of the plus button. Default "More {label}". */
  incrementLabel?: string;
}

/**
 * A small number between a minus and a plus: minutes, rounds, copies. The number is a
 * `spinbutton` (arrows, Home/End, PageUp/Down) and the one Tab stop; the buttons repeat while
 * held and stay reachable for assistive technology. For a wizard's steps use `Stepper`.
 */
const NumberStepper = forwardRef<HTMLDivElement, NumberStepperProps>(
  (
    {
      value: controlled, defaultValue, onValueChange, min = -Infinity, max = Infinity, step = 1, largeStep = step * 10,
      format = String, label, size, disabled, decrementLabel = `Less ${label}`, incrementLabel = `More ${label}`,
      className, ...props
    },
    ref,
  ) => {
    const [own, setOwn] = useState(() => defaultValue ?? (Number.isFinite(min) ? min : 0));
    const value = controlled ?? own;
    const valueRef = useRef(value);
    valueRef.current = value;

    /** Clamps and reports; false when nothing changes. */
    const set = (next: number) => {
      const clamped = Math.min(max, Math.max(min, next));
      if (disabled || clamped === valueRef.current) return false;
      if (controlled === undefined) setOwn(clamped);
      onValueChange?.(clamped);
      return true;
    };
    const add = (delta: number) => {
      const from = valueRef.current;
      return set(Number((from + delta).toFixed(Math.max(decimals(from), decimals(delta)))));
    };
    const hold = useHoldRepeat((dir) => add(dir * step));

    const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      // Left / right follow the writing direction; up / down do not.
      const forward = viewOf(e.currentTarget).getComputedStyle(e.currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
      const delta = { ArrowUp: step, ArrowDown: -step, PageUp: largeStep, PageDown: -largeStep }[e.key]
        ?? (e.key === "ArrowLeft" || e.key === "ArrowRight" ? (e.key === forward ? step : -step) : undefined);
      const edge = e.key === "Home" ? min : e.key === "End" ? max : undefined;
      if (delta !== undefined) add(delta);
      else if (edge !== undefined && Number.isFinite(edge)) set(edge);
      else return;
      e.preventDefault();
    };

    const text = format(value);
    const button = (dir: -1 | 1) => (
      <Button
        type="button"
        variant="ghost-soft"
        shape="round"
        size={size === "md" ? "icon" : "icon-sm"}
        tabIndex={-1}
        aria-label={dir < 0 ? decrementLabel : incrementLabel}
        disabled={disabled || (dir < 0 ? value <= min : value >= max)}
        // `touch-target`: icon-sm has none of its own; the number keeps the two areas apart.
        className="touch-target shrink-0 touch-manipulation select-none"
        {...hold(dir)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round">
          <path d={dir < 0 ? "M3.5 8h9" : "M3.5 8h9M8 3.5v9"} />
        </svg>
      </Button>
    );

    return (
      <div ref={ref} className={cn("inline-flex shrink-0 items-center gap-1", disabled && "cursor-not-allowed", className)} {...props}>
        {button(-1)}
        <span
          role="spinbutton"
          tabIndex={disabled ? -1 : 0}
          aria-label={label}
          aria-valuenow={value}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          aria-valuetext={text}
          aria-disabled={disabled || undefined}
          // The disabled buttons dim themselves; dimming the whole row would dim them twice.
          className={cn(numberStepperVariants({ size }), disabled && "opacity-50")}
          onKeyDown={onKeyDown}
        >
          <span className="min-w-0 truncate text-trim-cap" title={text}>{text}</span>
        </span>
        {button(1)}
      </div>
    );
  },
);
NumberStepper.displayName = "NumberStepper";

export { NumberStepper, numberStepperVariants };
