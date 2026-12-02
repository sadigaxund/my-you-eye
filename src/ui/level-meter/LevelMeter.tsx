import { forwardRef, useImperativeHandle, useRef } from "react";
import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { clampBars, REST_STYLE, restBars, useMeterLoop } from "./LevelMeter.loop";

const levelMeterVariants = cva("flex w-full items-end gap-level-meter-gap", {
  variants: {
    size: { sm: "h-level-meter-sm", md: "h-level-meter-md" },
  },
  defaultVariants: { size: "md" },
});

const barVariants = cva("h-full w-full", {
  variants: { tone: { primary: "bg-primary", neutral: "bg-muted" } },
  defaultVariants: { tone: "primary" },
});

export interface LevelMeterProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children">,
    VariantProps<typeof levelMeterVariants>,
    VariantProps<typeof barVariants> {
  /** The analyser to read. Null / undefined = nothing to draw: flat bars. */
  source?: AnalyserNode | null;
  /** Run the loop. False = flat bars and no animation frames are requested. Default false. */
  live?: boolean;
  /** Number of bars, clamped to 1-256 and rounded. Default 24. */
  bars?: number;
}

/**
 * Live audio level bars. Fills its container's width; the bar row is `size`-high.
 *
 * Performance: its own requestAnimationFrame loop reads `getByteFrequencyData` into one reused
 * Uint8Array and writes `clip-path: inset(... round 9999px)` straight onto the full-height bars. The clip's
 * radius is clamped to a pill, so both ends are round at every height (scaleY squashes the caps,
 * a translate inside a clip cuts the bottom one); it is paint-only, with no layout. No React state or render per frame. The loop runs only while `live`,
 * `source` is set, the document is visible, the meter is on screen (IntersectionObserver) and
 * reduced motion is off; otherwise it is cancelled and the bars return to rest.
 *
 * Frequency mapping: bins are grouped logarithmically from ~50 Hz to ~16 kHz, so bars get equal
 * octave-ish widths instead of all but a few sitting in the treble; every bar covers at least
 * one bin. A bar shows the MEAN of its bins through a ^2 curve, which leaves headroom so
 * typical content spreads across the range instead of pinning the top. Tune the analyser's
 * `minDecibels` / `maxDecibels` to set the loudness window.
 *
 * Reduced motion: flat rest bars, no loop. A frozen "static level" would be an arbitrary sample
 * of the audio and would read as a stuck meter, so the honest static state is rest.
 *
 * Accessibility: decorative (`aria-hidden`) by default; pass `aria-label` to expose it as
 * `role="img"` (it does not announce levels, only its presence/name).
 */
const LevelMeter = forwardRef<HTMLDivElement, LevelMeterProps>(
  ({ source = null, live = false, bars = 24, size, tone, className, "aria-label": ariaLabel, ...props }, ref) => {
    const rootRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const count = clampBars(bars);
    useMeterLoop(rootRef, source, live, count);

    return (
      <div
        ref={rootRef}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : true}
        className={cn(levelMeterVariants({ size }), className)}
        {...props}
      >
        {restBars(count).map((i) => (
          <div key={i} className="h-full min-w-0 flex-1">
            <div className={barVariants({ tone })} style={REST_STYLE} />
          </div>
        ))}
      </div>
    );
  },
);
LevelMeter.displayName = "LevelMeter";

export { LevelMeter, levelMeterVariants };
