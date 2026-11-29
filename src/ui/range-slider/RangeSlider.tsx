import { forwardRef, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, PointerEvent } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { clamp, moveThumb, snapToStep, toPercent } from "./RangeSlider.utils";
import type { RangeValue } from "./RangeSlider.utils";
import { TrackLayers } from "./RangeSlider.Layers";
import type { RangeSliderOverlay } from "./RangeSlider.Layers";
import { ScrubLayer } from "./RangeSlider.ScrubLayer";
import { useScrub } from "./RangeSlider.useScrub";
import { useSettle } from "./RangeSlider.useSettle";

export type { RangeSliderOverlay };

const rangeSliderVariants = cva("relative flex w-full select-none items-center", {
  variants: {
    // Same two sizes (and track/thumb scale) as Slider: sm h-1 / size-3, md h-2 / size-4.
    size: { sm: "h-6 px-1.5", md: "h-6 px-2" },
    disabled: { true: "opacity-50 cursor-not-allowed", false: "" },
  },
  defaultVariants: { size: "md", disabled: false },
});

export const trackVariants = cva("absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full bg-secondary", {
  variants: { size: { sm: "h-1", md: "h-2" } },
  defaultVariants: { size: "md" },
});

// Thumb look = Slider's native thumb (primary fill, bg-colored ring, card shadow).
// `before:-inset-1.5` grows the hit area to >= 24px without changing the visual size.
// Keys, track clicks and the post-drag settle glide; the dragged thumb tracks the pointer 1:1.
const GLIDE_THUMB = "transition-[left] duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none";

const thumbVariants = cva(
  "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary border-2 border-bg shadow-card touch-none before:absolute before:-inset-1.5 before:content-[''] focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
  {
    variants: {
      size: { sm: "size-3", md: "size-4" },
      disabled: { true: "pointer-events-none", false: "cursor-grab active:cursor-grabbing" },
    },
    defaultVariants: { size: "md", disabled: false },
  },
);

export interface RangeSliderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue" | "children">,
    Omit<VariantProps<typeof rangeSliderVariants>, "disabled"> {
  min: number;
  max: number;
  /** Default 1. */
  step?: number;
  value: [number, number];
  onValueChange: (value: [number, number]) => void;
  /** Minimum distance kept between the two thumbs. Default 0. */
  minGap?: number;
  disabled?: boolean;
  /** Shaded spans drawn behind the thumbs (e.g. silent regions). */
  overlays?: RangeSliderOverlay[];
  /** Position marker (e.g. playhead). null/undefined hides it. */
  marker?: number | null;
  /** Called with the value under the pointer when the bare track is clicked. With a draggable
   *  marker the press starts a marker drag instead and `onSeek` is called once on release, with
   *  the same value as `onMarkerCommit`. Without `onSeek` (or a marker) a click moves the nearer thumb. */
  onSeek?: (value: number) => void;
  /** Called once a thumb is released (pointer up/cancel) or 300 ms after its last keyboard change. */
  onValueCommit?: (value: [number, number], thumb: 0 | 1) => void;
  /** Progress mode: solid "played" layer, in slider units. null = none. Either layer enables the mode. */
  progress?: number | null;
  /** Progress mode: tinted "loaded/rendered" layer, in slider units. null = none. */
  buffered?: number | null;
  /** Mouse/pen hover label above a guide line. A function adds a note (e.g. "not rendered"); null = no note. */
  hoverValue?: boolean | ((value: number) => string | null);
  /** The `marker` becomes a draggable, keyboard-operable handle (press-and-drag works from anywhere on
   *  the track); release/Enter/idle calls `onMarkerCommit`, once per gesture. */
  markerDraggable?: boolean;
  /** Step of the draggable marker (snapping, keys, its label). Default `step`. */
  markerStep?: number;
  onMarkerCommit?: (value: number) => void;
  /** Accessible name of the draggable marker. Default "Position". */
  markerLabel?: string;
  /** Used for aria-valuetext. */
  formatValue?: (value: number) => string;
  /** Accessible names of the two thumbs. Default ["Start", "End"]. */
  thumbLabels?: [string, string];
}

/**
 * Two-thumb range slider. Thumbs are `role="slider"` divs (not native inputs) so
 * they can share one track, keep a minimum gap and be stacked. The root is forced
 * LTR (time-line semantics: left = lower value, also under `dir="rtl"`).
 */
const RangeSlider = forwardRef<HTMLDivElement, RangeSliderProps>(
  (
    {
      className, size, min, max, step = 1, value, onValueChange, minGap = 0, disabled = false,
      overlays, marker, onSeek, formatValue, thumbLabels = ["Start", "End"],
      onValueCommit, progress, buffered, hoverValue, markerDraggable = false, markerStep, onMarkerCommit, markerLabel = "Position", ...props
    },
    ref,
  ) => {
    const trackRef = useRef<HTMLDivElement>(null);
    // Pointer drag bookkeeping lives in a ref: nothing here needs to re-render.
    const drag = useRef<{ i: 0 | 1; offset: number } | null>(null);
    const [top, setTop] = useState<0 | 1>(1); // last-moved thumb renders above the other
    // While a thumb is pointer-dragged it follows the cursor unsnapped (smooth); the reported
    // value still snaps to `step`, and the thumb settles onto it on release.
    const [live, setLive] = useState<{ i: 0 | 1; v: number } | null>(null);
    const gap = Math.min(Math.max(minGap, 0), Math.max(max - min, 0));
    const opts = { min, max, step, gap };
    const [a, b] = value;
    const fmt = (v: number) => (formatValue ? formatValue(v) : String(v));

    const valueAt = (clientX: number): number => {
      const r = trackRef.current?.getBoundingClientRect();
      if (!r || r.width === 0) return min;
      return min + ((clientX - r.left) / r.width) * (max - min);
    };
    const progressMode = progress !== undefined || buffered !== undefined;
    // Commit bookkeeping: the latest value is read through refs so a settled keyboard
    // timer or a pointerup never reports a stale closure.
    const latest = useRef<RangeValue>(value);
    latest.current = value;
    const commitCb = useRef(onValueCommit);
    commitCb.current = onValueCommit;
    const settle = useSettle(300);
    const fireCommit = (i: 0 | 1) => commitCb.current?.(latest.current, i);
    const scrub = useScrub({ min, max, step, disabled, marker, hoverValue, markerDraggable, markerStep, onMarkerCommit, onSeek, valueAt, trackRef });

    const commit = (i: 0 | 1, raw: number): RangeValue => {
      setTop(i);
      const next = moveThumb(value, i, raw, opts);
      if (next !== value) {
        latest.current = next;
        onValueChange(next);
      }
      return next;
    };

    const onThumbDown = (i: 0 | 1) => (e: PointerEvent<HTMLDivElement>) => {
      if (disabled || e.button !== 0) return;
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      const r = e.currentTarget.getBoundingClientRect();
      drag.current = { i, offset: e.clientX - (r.left + r.width / 2) };
      setTop(i);
    };
    const onThumbMove = (e: PointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
      const raw = valueAt(e.clientX - d.offset);
      setLive({ i: d.i, v: d.i === 0 ? clamp(raw, min, Math.max(b - gap, min)) : clamp(raw, Math.min(a + gap, max), max) });
      commit(d.i, raw);
    };
    const endDrag = (done: boolean) => () => {
      const d = drag.current;
      drag.current = null;
      setLive(null);
      if (done && d) fireCommit(d.i);
    };

    const onTrackDown = (e: PointerEvent<HTMLDivElement>) => {
      if (disabled || e.button !== 0 || e.target !== e.currentTarget) return;
      if (scrub.pressTrack(e)) return;
      const v = snapToStep(valueAt(e.clientX), min, max, step);
      if (onSeek) onSeek(v);
      else if (markerDraggable && onMarkerCommit) onMarkerCommit(v);
      else {
        const i = v < (a + b) / 2 ? 0 : 1;
        if (commit(i, v) !== value) fireCommit(i);
      }
    };

    const onKey = (i: 0 | 1) => (e: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      const cur = i === 0 ? a : b;
      const page = Math.max(step, snapToStep((max - min) / 10, 0, max - min, step));
      const targets: Record<string, number> = {
        ArrowLeft: cur - step, ArrowDown: cur - step, ArrowRight: cur + step, ArrowUp: cur + step,
        PageDown: cur - page, PageUp: cur + page, Home: min, End: max,
      };
      if (!(e.key in targets)) return;
      e.preventDefault();
      if (commit(i, targets[e.key]) !== value) settle.schedule(String(i), () => fireCommit(i));
    };

    const thumb = (i: 0 | 1) => {
      const cur = i === 0 ? a : b;
      return (
        <div
          key={i}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-label={thumbLabels[i]}
          aria-orientation="horizontal"
          aria-disabled={disabled || undefined}
          aria-valuemin={i === 0 ? min : Math.min(a + gap, max)}
          aria-valuemax={i === 0 ? Math.max(b - gap, min) : max}
          aria-valuenow={cur}
          aria-valuetext={fmt(cur)}
          data-thumb={i === 0 ? "start" : "end"}
          className={cn(thumbVariants({ size, disabled }), top === i ? "z-[2]" : "z-[1]", live?.i !== i && GLIDE_THUMB)}
          style={{ left: `${toPercent(live?.i === i ? live.v : cur, min, max)}%` }}
          onPointerDown={onThumbDown(i)}
          onPointerMove={onThumbMove}
          onPointerUp={endDrag(true)}
          onPointerCancel={endDrag(true)}
          onLostPointerCapture={endDrag(false)}
          onKeyDown={onKey(i)}
        />
      );
    };

    return (
      <div ref={ref} dir="ltr" role="group" className={cn(rangeSliderVariants({ size, disabled }), className)} {...props}>
        {/* Positioning box = the usable track; its own pointerdown is the "bare track" click. */}
        <div ref={trackRef} className={cn("relative h-full w-full", scrub.handleOn && "touch-none")} onPointerDown={onTrackDown} {...scrub.trackHandlers}>
          <div className={cn(trackVariants({ size }), "pointer-events-none", progressMode && "overflow-hidden")}>
            <TrackLayers min={min} max={max} a={live?.i === 0 ? live.v : a} b={live?.i === 1 ? live.v : b} overlays={overlays} progress={progress} buffered={buffered} progressMode={progressMode} glide={live === null} />
          </div>
          {marker != null && !scrub.handleOn && (
            <div
              data-marker
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 h-5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg"
              style={{ left: `${toPercent(marker, min, max)}%` }}
            />
          )}
          <ScrubLayer
            min={min} max={max} label={scrub.label} format={fmt} dragging={scrub.dragging} marker={marker}
            handle={scrub.handleOn} handleValue={scrub.markerValue} handleLabel={markerLabel}
            disabled={disabled} handleProps={scrub.markerHandlers} glideHandle={!scrub.dragging}
          />
          {thumb(0)}
          {thumb(1)}
        </div>
      </div>
    );
  },
);
RangeSlider.displayName = "RangeSlider";

export { RangeSlider, rangeSliderVariants };
