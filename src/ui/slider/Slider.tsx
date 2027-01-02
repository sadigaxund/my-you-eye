import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { SliderBubble } from "./Slider.Bubble";
import { SliderReset } from "./Slider.Reset";
import { decimalsForStep, resolveStep, useSliderValue } from "./Slider.useValue";
import type { SliderSnap } from "./Slider.useValue";

// Thumb/track rules are written twice, once per engine (`-webkit-` and `-moz-`),
// from the same tokens, so Chromium and Firefox render the same control.
// Gecko needs `box-border` (it otherwise adds the border to the thumb size)
// and a transparent `::-moz-range-track` (the input itself paints the track,
// as in Chromium). No `::-moz-range-progress`: Chromium shows no played fill.
const THUMB_WEBKIT = "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-bg [&::-webkit-slider-thumb]:shadow-control";
const THUMB_MOZ = "[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-primary [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-bg [&::-moz-range-thumb]:shadow-control [&::-moz-range-track]:bg-transparent";

// On touch the engine's own track box, which is invisible, is 44px high and reaches out of the input evenly: a
// press there counts, and the input's box, margins and drawn track stay as they are. Sliders stacked closer
// than that can set a smaller --slider-touch-height. (A range input draws no ::after.)
// Under a label of FormField, SettingsRow or the app the box starts at the knob instead (--slider-touch-above: 0px)
// and moves down by what it loses above, so a button in that label stays free (#289). The slider's own header has
// no button but the reset, which is above the box already.
// --touch-half is the even share, --touch-above the real one.
const TOUCH_BOX = "[--touch-height:var(--slider-touch-height,var(--spacing-touch-target))] [--touch-above:var(--slider-touch-above,var(--touch-half))]";
const TOUCH_WEBKIT = "pointer-coarse:[&::-webkit-slider-runnable-track]:h-[var(--touch-height)] pointer-coarse:[&::-webkit-slider-runnable-track]:translate-y-[calc(var(--touch-half)-var(--touch-above))]";
const TOUCH_MOZ = "pointer-coarse:[&::-moz-range-track]:h-[var(--touch-height)] pointer-coarse:[&::-moz-range-track]:translate-y-[calc(var(--touch-half)-var(--touch-above))]";
// WebKit/Blink put the knob at the top of that box.
const TOUCH_THUMB = {
  sm: "[--touch-half:calc((var(--touch-height)-var(--spacing-slider-thumb-sm))/2)] pointer-coarse:[&::-webkit-slider-thumb]:mt-[var(--touch-above)]",
  md: "[--touch-half:calc((var(--touch-height)-var(--spacing-slider-thumb-md))/2)] pointer-coarse:[&::-webkit-slider-thumb]:mt-[var(--touch-above)]",
};

// Pure IIFE: the template literal interpolates module constants, which bundlers cannot prove
// side-effect free, so a bare `cva(...)` would stay in a consumer bundle that never imports Slider.
const sliderTrackVariants = /* @__PURE__ */ (() => cva(
  `w-full rounded-full bg-[var(--color-slider-track,var(--color-secondary))] appearance-none cursor-pointer accent-primary ${TOUCH_BOX} ${THUMB_WEBKIT} ${THUMB_MOZ} ${TOUCH_WEBKIT} ${TOUCH_MOZ}`,
  {
    variants: {
      // "sm" is the compact/unlabelled track used when a Slider is composed
      // inline (e.g. CellType's AudioDisplay seek bar) rather than shown as
      // its own labelled control.
      size: {
        sm: `${TOUCH_THUMB.sm} h-1 [&::-webkit-slider-thumb]:size-slider-thumb-sm [&::-moz-range-thumb]:size-slider-thumb-sm [&::-moz-range-track]:h-1`,
        md: `${TOUCH_THUMB.md} h-2 [&::-webkit-slider-thumb]:size-slider-thumb-md [&::-moz-range-thumb]:size-slider-thumb-md [&::-moz-range-track]:h-2`,
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
))();

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size">, VariantProps<typeof sliderTrackVariants> {
  /** Text above the track and the input's accessible name. */
  label?: string;
  /** Show the current value beside the label; default false. */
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
  /**
   * Formats the number for the shown value (`showValue`) and for
   * `aria-valuetext`, e.g. `(v) => `${v > 0 ? "+" : ""}${v} dB``.
   */
  formatValue?: (value: number) => string;
  /**
   * The value the reset button restores. Providing it renders a small ghost
   * icon button at the end of the value row, disabled while the slider sits
   * at this value. (Named `resetValue`, not `defaultValue`, which is the
   * native uncontrolled-initial-value prop.) Reset reports through
   * `onValueChange` and `onValueCommit` once each, then calls `onReset`.
   */
  resetValue?: number;
  /** Called after the reset button restored `resetValue`. */
  onReset?: () => void;
  /**
   * Keep the reset button's column even when `resetValue` is not set, so the
   * value readouts and labels of a stack of sliders line up when only some
   * of them are resettable.
   */
  reserveResetSpace?: boolean;
  /**
   * `"stacked"` (default): label and value sit in a header row above the
   * track. `"inline"`: one row, `track | value | reset`, as a control cell of
   * a label | control form grid. The visible `label` is not rendered inline
   * (the grid supplies it); it becomes the input's accessible name instead.
   *
   * `"bubble"`: like stacked, plus a Tooltip-styled label above the thumb (text from
   * `formatValue`) shown on hover, keyboard focus and while dragging. It follows the live
   * (unsnapped) knob position during a `snap="release"` drag and settles on the snapped value.
   * `aria-hidden` (`aria-valuetext` already carries the value); it overlays, never shifts layout.
   * Centred on the thumb, so an `overflow-hidden` ancestor hugging the track would clip it.
   */
  readout?: "stacked" | "inline" | "bubble";
  /**
   * Inline mode only: CSS length of the value column (default
   * `--spacing-slider-readout`, 4.5rem). Fixed, so a stack of sliders keeps
   * equal track lengths; longer values truncate (full text in `title`).
   */
  readoutWidth?: string;
  /** `readout="bubble"` only. Bubble padding: "default" matches Tooltip (px-2.5 py-1); "compact" is
   *  px-2 py-0.5 for dense, tight-set bubbles. */
  bubblePadding?: "default" | "compact";
  /** `readout="bubble"` only. CSS length between the thumb's top edge and the bubble's bottom edge
   *  (default `--spacing-tight`, 0.25rem). Use a smaller length to hug the thumb. */
  bubbleOffset?: string;
  /**
   * Where the reset button sits (`resetValue` / `reserveResetSpace`), for the stacked and bubble
   * readouts. "header" (default): end of the label/value row above the track. "end": in a slot after
   * the track, vertically centred on it, so a header-less slider can still be resettable. Inline
   * readout always puts it after the value.
   */
  resetPlacement?: "header" | "end";
  /** `resetPlacement="end"` only. CSS length of a fixed slot after the track (e.g. "2.5rem"): the track ends
   *  where the slot begins, the reset is centred in it and no gap is added after the track. Rows with
   *  and without a reset end on the same edge: `reserveResetSpace` reserves the whole slot. */
  resetSlot?: string;
  /** Reset button size: "sm" (20px, default) or "md" (24px, the `icon-sm` Button). */
  resetSize?: "sm" | "md";
  /** `readout="bubble"` only. `false`: the bubble appears and disappears at once. Default `true` (fades). */
  bubbleFade?: boolean;
}

// A `step` of 1 over the default 0–100 range means the thumb can only land
// on ~1% increments — on a typical ~200-400px track that's a jump every
// few px, which reads as low-fps/jittery dragging even though nothing is
// actually dropping frames (AGENTS.md TODO A11: this is quantization, not
// jitter). The derived default (see `resolveStep`) gives ~500 steps across
// the range, fine enough that dragging reads as continuous on any realistic
// track width. Callers wanting coarse, meaningful steps pass `step`
// explicitly; `step="any"` is passed through to the native input untouched.

// Thumb diameter variable per size (token-backed) for the bubble's position.
const BUBBLE_THUMB = {
  sm: "[--slider-thumb:var(--spacing-slider-thumb-sm)]",
  md: "[--slider-thumb:var(--spacing-slider-thumb-md)]",
} as const;

const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    { className, label, showValue, size, value, defaultValue, min = 0, max = 100, step, snap = "step",
      onChange, onKeyDown, onPointerDown, onValueChange, onValueCommit, formatValue, resetValue, onReset,
      reserveResetSpace, readout = "stacked", readoutWidth, bubblePadding, bubbleOffset, resetPlacement = "header", resetSlot, resetSize = "sm", bubbleFade, ...props },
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
    const shown = formatValue ? formatValue(v.current) : v.current.toFixed(decimals);
    const hasReset = resetValue != null;
    const resetName = hasReset
      ? `Reset ${label ? `${label} ` : ""}to ${formatValue ? formatValue(resetValue) : resetValue.toFixed(decimals)}`
      : "";
    if (readout === "inline") {
      // Row height is the reset slot (size-5) whether or not a reset renders,
      // so every row in a grid has the same height.
      return (
        <div className={cn("flex items-center gap-inline h-5 min-w-0", className)}>
          <input
            ref={ref}
            type="range"
            {...valueProps}
            min={min}
            max={max}
            step={v.release || step === "any" ? "any" : numericStep!}
            className={cn(sliderTrackVariants({ size }), "flex-1 min-w-0 w-auto")}
            aria-label={label}
            aria-valuetext={formatValue ? shown : undefined}
            {...props}
            {...v.handlers}
          />
          {showValue && (
            // Fixed-width column, start-aligned so values begin at one x;
            // truncate + title keeps a long value from pushing the track.
            <span
              className={cn("text-sm text-muted font-mono tabular-nums shrink-0 truncate text-start", !readoutWidth && "w-slider-readout")}
              style={readoutWidth ? { width: readoutWidth } : undefined}
              title={shown}
            >
              {shown}
            </span>
          )}
          {hasReset ? (
            <SliderReset
              label={resetName}
              atDefault={v.current === resetValue}
              onReset={() => { v.setValue(resetValue); onReset?.(); }}
              className="ms-0"
            />
          ) : reserveResetSpace ? (
            <span aria-hidden="true" className="size-5 shrink-0" />
          ) : null}
        </div>
      );
    }
    const bubble = readout === "bubble";
    // Live knob fraction: the raw drag position in release mode, else the current value.
    const live = v.release ? Number(v.inputValue) : v.current;
    const pct = hi > lo ? Math.min(1, Math.max(0, (live - lo) / (hi - lo))) : 0;
    const input = (
      <input
        ref={ref}
        type="range"
        {...valueProps}
        min={min}
        max={max}
        step={v.release || step === "any" ? "any" : numericStep!}
        className={cn(sliderTrackVariants({ size }), bubble && "block")}
        aria-valuetext={formatValue ? shown : undefined}
        {...props}
        {...v.handlers}
      />
    );
    const resetEnd = resetPlacement === "end";
    const resetNode = hasReset ? (
      <SliderReset
        label={resetName}
        atDefault={v.current === resetValue}
        onReset={() => { v.setValue(resetValue); onReset?.(); }}
        size={resetSize}
        className={resetEnd ? "ms-0" : "[--touch-max-y:calc(100%+var(--spacing)*4)] [--touch-shift-y:calc(var(--spacing)*-2)]"}
      />
    ) : reserveResetSpace ? (
      <span aria-hidden="true" className={cn(resetSize === "md" ? "size-6" : "size-5", "shrink-0", !resetEnd && "ms-auto")} />
    ) : null;
    const slotted = resetEnd && resetSlot != null && resetNode != null;
    const track = bubble ? (
      // `relative` is the bubble's containing block (it is absolutely positioned: no layout shift).
      <div className={cn("group/slider relative flex", BUBBLE_THUMB[size ?? "md"])}>
        {input}
        <SliderBubble pct={pct} padding={bubblePadding} offset={bubbleOffset} fade={bubbleFade}>{shown}</SliderBubble>
      </div>
    ) : input;
    return (
      <div className={cn("flex flex-col gap-1", className)}>
        {(label || showValue || (!resetEnd && resetNode)) && (
          <div className="flex items-center gap-inline">
            {/* Text slots: label truncates (title carries it in full); the
                readout is capped at half the row and truncates too. */}
            {label && <span className="flex-1 min-w-0 text-sm text-fg truncate" title={label}>{label}</span>}
            {showValue && (
              // `tabular-nums` + `shrink-0` so the readout keeps a constant
              // width while dragging — otherwise the label reflows on every
              // digit change.
              <span className="text-sm text-muted font-mono tabular-nums shrink-0 max-w-1/2 truncate" title={shown}>
                {shown}
              </span>
            )}
            {!resetEnd && resetNode}
          </div>
        )}
        {resetEnd ? (
          <div className={cn("flex items-center", !slotted && "gap-inline")}>
            <div className="min-w-0 flex-1">{track}</div>
            {slotted ? (
              // Fixed slot (inline width: a caller-supplied length): the reset is centred in it.
              <span className="flex shrink-0 items-center justify-center" style={{ width: resetSlot }}>{resetNode}</span>
            ) : resetNode}
          </div>
        ) : track}
      </div>
    );
  },
);
Slider.displayName = "Slider";

export { Slider, sliderTrackVariants };
