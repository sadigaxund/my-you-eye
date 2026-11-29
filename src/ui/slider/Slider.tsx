import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { resolveStep, stepPrecision, useSliderValue } from "./Slider.useValue";
import type { SliderSnap } from "./Slider.useValue";

// Thumb/track rules are written twice, once per engine (`-webkit-` and `-moz-`),
// from the same tokens, so Chromium and Firefox render the same control.
// Gecko needs `box-border` (it otherwise adds the border to the thumb size)
// and a transparent `::-moz-range-track` (the input itself paints the track,
// as in Chromium). No `::-moz-range-progress`: Chromium shows no played fill.
const THUMB_WEBKIT = "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-bg [&::-webkit-slider-thumb]:shadow-card";
const THUMB_MOZ = "[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-bg [&::-moz-range-thumb]:shadow-card [&::-moz-range-track]:bg-transparent";

const sliderTrackVariants = cva(
  `w-full rounded-full bg-secondary appearance-none cursor-pointer accent-primary ${THUMB_WEBKIT} ${THUMB_MOZ}`,
  {
    variants: {
      // "sm" is the compact/unlabelled track used when a Slider is composed
      // inline (e.g. CellType's AudioDisplay seek bar) rather than shown as
      // its own labelled control.
      size: {
        sm: "h-1 [&::-webkit-slider-thumb]:size-3 [&::-moz-range-thumb]:size-3 [&::-moz-range-track]:h-1",
        md: "h-2 [&::-webkit-slider-thumb]:size-4 [&::-moz-range-thumb]:size-4 [&::-moz-range-track]:h-2",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size">, VariantProps<typeof sliderTrackVariants> {
  label?: string;
  showValue?: boolean;
  /**
   * `"step"` (default): the knob jumps between steps while dragging, as a
   * native range does. `"release"`: the knob follows the pointer freely and
   * settles on the nearest step when released; `onValueChange` still reports
   * snapped values. Keyboard steps always move by the real `step`. In
   * release mode `onChange` sees the raw, unsnapped drag value and is not
   * fired for keyboard steps — use `onValueChange`.
   */
  snap?: SliderSnap;
  /** Called with the (snapped) value on every user change. */
  onValueChange?: (value: number) => void;
  /** Called once per drag release and once per keyboard step. */
  onValueCommit?: (value: number) => void;
}

// A `step` of 1 over the default 0–100 range means the thumb can only land
// on ~1% increments — on a typical ~200-400px track that's a jump every
// few px, which reads as low-fps/jittery dragging even though nothing is
// actually dropping frames (AGENTS.md TODO A11: this is quantization, not
// jitter). The derived default (see `resolveStep`) gives ~500 steps across
// the range, fine enough that dragging reads as continuous on any realistic
// track width. Callers wanting coarse, meaningful steps pass `step`
// explicitly; `step="any"` is passed through to the native input untouched.

/**
 * How many decimals to show for a given step. The fine default step above
 * makes the raw value a long float (`33.400000000000006`) — displaying
 * `String(value)` printed all of it, which both read as noise and pushed
 * the readout past the right edge of the row. The displayed precision is
 * derived from the step, so an explicit `step={1}` still reads "42", while
 * the derived fine step rounds to something a human can take in.
 *
 * This is display only: the input's own `value`/`step` are untouched, so
 * dragging stays as smooth as the step allows and the value a caller
 * receives in `onChange` is unchanged.
 */
function decimalsForStep(step: number): number {
  if (step < 0.001) return stepPrecision(step);
  if (step >= 1) return 0;
  if (step >= 0.1) return 1;
  if (step >= 0.01) return 2;
  return 3;
}

const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    { className, label, showValue, size, value, defaultValue, min = 0, max = 100, step, snap = "step",
      onChange, onKeyDown, onPointerDown, onValueChange, onValueCommit, ...props },
    ref,
  ) => {
    const lo = Number(min);
    const hi = Number(max);
    const numericStep = resolveStep(step, lo, hi);
    const v = useSliderValue({
      value, defaultValue, min: lo, max: hi, step: numericStep, snap,
      onChange, onKeyDown, onPointerDown, onValueChange, onValueCommit,
    });
    // "any" has no step to derive decimals from: use the derived fine step.
    const decimals = decimalsForStep(numericStep ?? resolveStep(undefined, lo, hi)!);
    const valueProps = v.release || value !== undefined ? { value: v.inputValue } : { defaultValue };
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        {(label || showValue) && (
          <div className="flex items-center justify-between">
            {label && <span className="text-sm text-fg truncate">{label}</span>}
            {showValue && (
              // `tabular-nums` + `shrink-0` so the readout keeps a constant
              // width while dragging — otherwise the label reflows on every
              // digit change.
              <span className="text-sm text-muted font-mono tabular-nums shrink-0">
                {v.current.toFixed(decimals)}
              </span>
            )}
          </div>
        )}
        <input
          ref={ref}
          type="range"
          {...valueProps}
          min={min}
          max={max}
          step={v.release || step === "any" ? "any" : numericStep!}
          className={sliderTrackVariants({ size })}
          {...props}
          {...v.handlers}
        />
      </div>
    );
  },
);
Slider.displayName = "Slider";

export { Slider, sliderTrackVariants };
