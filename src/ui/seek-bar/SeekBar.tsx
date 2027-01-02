import { forwardRef, useRef } from "react";
import type { HTMLAttributes, PointerEvent } from "react";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { rangeSliderVariants, trackVariants, TRACK_TOUCH } from "../range-slider/RangeSlider";
import { TrackLayers } from "../range-slider/RangeSlider.Layers";
import { ScrubLayer } from "../range-slider/RangeSlider.ScrubLayer";
import { useScrub } from "../range-slider/RangeSlider.useScrub";
import { snapToStep } from "../range-slider/RangeSlider.utils";
import { useSeek } from "./SeekBar.useSeek";

// Same track, played/buffered fills, playhead mark and hover label as RangeSlider's media
// look; this wrapper only swaps the two thumbs for one value.
export interface SeekBarProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "children">,
    Omit<VariantProps<typeof rangeSliderVariants>, "disabled"> {
  /** Current position (the played fill and the playhead). */
  value: number;
  /** Default 0. */
  min?: number;
  /** Default 100. With max <= min the bar is an inert empty bar. */
  max?: number;
  /** Default 1. */
  step?: number;
  /** Arrow-key delta. Default `step`. Key results are the current value plus the delta, clamped to the range; they are not re-snapped to `step`. */
  keyStep?: number;
  /** PageUp/PageDown delta. Default 10% of the range (snapped to `step`). Home/End go to min/max. */
  pageStep?: number;
  /** Tinted "loaded" layer, in the same units. null = none. */
  buffered?: number | null;
  /** Formats the hover label and aria-valuetext (e.g. m:ss). */
  formatValue?: (value: number) => string;
  /** Called while scrubbing (snapped to `step`) and per key press, with the new value. */
  onValueChange?: (value: number) => void;
  /** Called exactly once when a scrub is released (or a track is clicked), and once per key step. */
  onValueCommit?: (value: number) => void;
  /** Ignore pointer and keyboard seeking and dim the bar; default false. */
  disabled?: boolean;
  /** Accessible name of the playhead slider. Default "Position". */
  "aria-label"?: string;
}

/**
 * Single-value seek bar for players. The playhead glides between value updates (e.g. a
 * 250 ms playback tick) and follows the pointer unsnapped while scrubbing, when the live
 * position wins over `value`. The root is forced LTR: left = lower value.
 * The bar has no room for a round thumb: its ends sit half a playhead (`--slider-playhead-width`, 2px)
 * inside the box, so the playhead never leaves it and the bar lines up with the text above and below.
 */
const SeekBar = forwardRef<HTMLDivElement, SeekBarProps>(
  (
    {
      className, size, value, min = 0, max = 100, step = 1, keyStep, pageStep, buffered, formatValue,
      onValueChange, onValueCommit, disabled = false, "aria-label": ariaLabel = "Position", ...props
    },
    ref,
  ) => {
    const trackRef = useRef<HTMLDivElement>(null);
    const empty = !(max > min);
    const enabled = !disabled && !empty;
    const fmt = (v: number) => (formatValue ? formatValue(v) : String(v));
    const seek = useSeek({ min, max, step, keyStep, pageStep, value, enabled, trackRef, onValueChange, onValueCommit });
    const scrub = useScrub({
      min, max, step, disabled: !enabled, hoverValue: true, valueAt: (x) => {
        const r = trackRef.current?.getBoundingClientRect();
        return !r || r.width === 0 ? min : min + ((x - r.left) / r.width) * (max - min);
      }, trackRef,
    });
    const dragging = seek.live !== null;
    const label = dragging
      ? { value: snapToStep(seek.live as number, min, max, step), note: null, touch: seek.touch }
      : scrub.label;
    const { onPointerMove: hoverMove, onPointerLeave } = scrub.trackHandlers as {
      onPointerMove?: (e: PointerEvent<HTMLDivElement>) => void;
      onPointerLeave?: () => void;
    };

    return (
      <div ref={ref} dir="ltr" role="group" className={cn(rangeSliderVariants({ size, disabled }), "px-[calc(var(--slider-playhead-width)/2)]", className)} {...props}>
        <div
          ref={trackRef}
          className={cn("relative h-full w-full touch-none pointer-coarse:before:-inset-x-[calc(var(--slider-playhead-width)/2)]", TRACK_TOUCH)}
          {...seek.trackHandlers}
          onPointerMove={(e) => { hoverMove?.(e); seek.trackHandlers.onPointerMove(e); }}
          onPointerLeave={onPointerLeave}
        >
          <div className={cn(trackVariants({ size }), "pointer-events-none overflow-hidden")}>
            <TrackLayers min={empty ? 0 : min} max={empty ? 1 : max} a={empty ? 0 : min} b={empty ? 1 : max} progress={seek.live ?? value} buffered={buffered} progressMode glideFill={!dragging} />
          </div>
          <ScrubLayer
            min={min} max={max} label={label} format={fmt} dragging={false} marker={null}
            handle handleValue={seek.live ?? value} handleLabel={ariaLabel}
            disabled={!enabled} handleProps={{ onKeyDown: seek.onKeyDown }} glideHandle={!dragging}
          />
        </div>
      </div>
    );
  },
);
SeekBar.displayName = "SeekBar";

export { SeekBar };
