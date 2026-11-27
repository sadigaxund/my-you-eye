import { forwardRef, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, PointerEvent } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { moveThumb, snapToStep, toPercent } from "./RangeSlider.utils";

const rangeSliderVariants = cva("relative flex w-full select-none items-center", {
  variants: {
    // Same two sizes (and track/thumb scale) as Slider: sm h-1 / size-3, md h-2 / size-4.
    size: { sm: "h-6 px-1.5", md: "h-6 px-2" },
    disabled: { true: "opacity-50 cursor-not-allowed", false: "" },
  },
  defaultVariants: { size: "md", disabled: false },
});

const trackVariants = cva("absolute inset-x-0 top-1/2 -translate-y-1/2 rounded-full bg-secondary", {
  variants: { size: { sm: "h-1", md: "h-2" } },
  defaultVariants: { size: "md" },
});

// Thumb look = Slider's native thumb (primary fill, bg-colored ring, card shadow).
// `before:-inset-1.5` grows the hit area to >= 24px without changing the visual size.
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

// Overlay tones come from existing color tokens, with alpha via `/opacity`.
const overlayTone = {
  muted: "bg-muted/30",
  warning: "bg-warning/45",
  danger: "bg-danger/40",
  primary: "bg-primary/30",
} as const;

export interface RangeSliderOverlay {
  from: number;
  to: number;
  tone: keyof typeof overlayTone;
}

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
  /** Called with the value under the pointer when the bare track is clicked. */
  onSeek?: (value: number) => void;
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
      overlays, marker, onSeek, formatValue, thumbLabels = ["Start", "End"], ...props
    },
    ref,
  ) => {
    const trackRef = useRef<HTMLDivElement>(null);
    // Pointer drag bookkeeping lives in a ref: nothing here needs to re-render.
    const drag = useRef<{ i: 0 | 1; offset: number } | null>(null);
    const [top, setTop] = useState<0 | 1>(1); // last-moved thumb renders above the other
    const gap = Math.min(Math.max(minGap, 0), Math.max(max - min, 0));
    const opts = { min, max, step, gap };
    const [a, b] = value;
    const fmt = (v: number) => (formatValue ? formatValue(v) : String(v));

    const valueAt = (clientX: number): number => {
      const r = trackRef.current?.getBoundingClientRect();
      if (!r || r.width === 0) return min;
      return min + ((clientX - r.left) / r.width) * (max - min);
    };
    const commit = (i: 0 | 1, raw: number) => {
      setTop(i);
      const next = moveThumb(value, i, raw, opts);
      if (next !== value) onValueChange(next);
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
      commit(d.i, valueAt(e.clientX - d.offset));
    };
    const endDrag = () => { drag.current = null; };

    const onTrackDown = (e: PointerEvent<HTMLDivElement>) => {
      if (disabled || e.button !== 0 || e.target !== e.currentTarget) return;
      const v = snapToStep(valueAt(e.clientX), min, max, step);
      if (onSeek) onSeek(v);
      else commit(v < (a + b) / 2 ? 0 : 1, v);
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
      commit(i, targets[e.key]);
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
          className={cn(thumbVariants({ size, disabled }), top === i ? "z-[2]" : "z-[1]")}
          style={{ left: `${toPercent(cur, min, max)}%` }}
          onPointerDown={onThumbDown(i)}
          onPointerMove={onThumbMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onKeyDown={onKey(i)}
        />
      );
    };

    const pa = toPercent(a, min, max);
    const pb = toPercent(b, min, max);
    return (
      <div ref={ref} dir="ltr" role="group" className={cn(rangeSliderVariants({ size, disabled }), className)} {...props}>
        {/* Positioning box = the usable track; its own pointerdown is the "bare track" click. */}
        <div ref={trackRef} className="relative h-full w-full" onPointerDown={onTrackDown}>
          <div className={cn(trackVariants({ size }), "pointer-events-none")}>
            <div className="absolute inset-y-0 rounded-full bg-primary" style={{ left: `${pa}%`, width: `${pb - pa}%` }} />
            {overlays?.map((o, k) => {
              const from = toPercent(Math.min(o.from, o.to), min, max);
              const to = toPercent(Math.max(o.from, o.to), min, max);
              return (
                <div
                  key={k}
                  data-overlay={o.tone}
                  className={cn("pointer-events-none absolute inset-y-0", overlayTone[o.tone])}
                  style={{ left: `${from}%`, width: `${to - from}%` }}
                />
              );
            })}
          </div>
          {marker != null && (
            <div
              data-marker
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 h-5 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg"
              style={{ left: `${toPercent(marker, min, max)}%` }}
            />
          )}
          {thumb(0)}
          {thumb(1)}
        </div>
      </div>
    );
  },
);
RangeSlider.displayName = "RangeSlider";

export { RangeSlider, rangeSliderVariants };
