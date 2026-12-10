import { forwardRef, useImperativeHandle, useRef } from "react";
import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { clampBars, clampRest, lift, restBars, useMeterLoop } from "./LevelMeter.loop";
import type { BinMapping } from "./LevelMeter.loop";

const levelMeterVariants = cva("flex w-full items-end gap-level-meter-gap", {
  variants: {
    size: { sm: "h-level-meter-sm", md: "h-level-meter-md" },
  },
  defaultVariants: { size: "md" },
});

export type LevelMeterTone = "primary" | "neutral";

// Literal classes (the scanner needs whole names). `data-live` is set on the root by the loop while
// it runs, so a faint rest colour can switch to the tone the moment the bars start moving.
const BAR = {
  primary: { full: "bg-primary", soft: "bg-primary/70", faint: "bg-fg/10 group-data-[live]:bg-primary", faintSoft: "bg-fg/10 group-data-[live]:bg-primary/70" },
  neutral: { full: "bg-muted", soft: "bg-muted/70", faint: "bg-fg/10 group-data-[live]:bg-muted", faintSoft: "bg-fg/10 group-data-[live]:bg-muted/70" },
} as const;

export interface LevelMeterProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children">,
    VariantProps<typeof levelMeterVariants> {
  tone?: LevelMeterTone;
  /** Custom row height, any CSS length ("1.25rem", "var(--spacing-5)"); overrides `size`. Keep it rem-based so it scales with text. */
  height?: string;
  /** Resting bar height as a fraction of the row (0-1; at rest and the floor while live). Default 0.3. */
  restLevel?: number;
  /** "faint" draws resting bars in a quiet `fg/10` and only takes the tone while live. Default "tone". */
  restTone?: "tone" | "faint";
  /** "soft" draws live bars at 70% opacity of the tone. Default "full". */
  intensity?: "full" | "soft";
  /** Bin-to-bar mapping: "log" groups bins into ~50 Hz-16 kHz bands (default); "linear" gives one FFT bin per bar. */
  mapping?: BinMapping;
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
  ({ source = null, live = false, bars = 24, size, tone = "primary", height, restLevel, restTone = "tone", intensity = "full", mapping = "log", className, style, "aria-label": ariaLabel, ...props }, ref) => {
    const rootRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const count = clampBars(bars);
    const rest = clampRest(restLevel ?? 0.3);
    useMeterLoop(rootRef, source, live, count, rest, mapping);
    const barKey = restTone === "faint" ? (intensity === "soft" ? "faintSoft" : "faint") : intensity;

    return (
      <div
        ref={rootRef}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : true}
        className={cn(levelMeterVariants({ size }), restTone === "faint" && "group", className)}
        style={height ? { height, ...style } : style}
        {...props}
      >
        {restBars(count).map((i) => (
          <div key={i} className="h-full min-w-0 flex-1">
            <div className={cn("h-full w-full", BAR[tone][barKey])} style={{ clipPath: lift(rest) }} />
          </div>
        ))}
      </div>
    );
  },
);
LevelMeter.displayName = "LevelMeter";

export { LevelMeter, levelMeterVariants };
