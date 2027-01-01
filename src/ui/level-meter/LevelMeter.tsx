import { forwardRef, useImperativeHandle, useRef } from "react";
import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { CURVE, clampBars, clampRest, lift, restBars, useMeterLoop } from "./LevelMeter.loop";
import type { BinMapping, MeterSource } from "./LevelMeter.loop";

const levelMeterVariants = cva("flex w-full items-end gap-level-meter-gap", {
  variants: {
    size: { sm: "h-level-meter-sm", md: "h-level-meter-md" },
  },
  defaultVariants: { size: "md" },
});

export type LevelMeterTone = "primary" | "neutral";
/** "pill" (default) clips full-height bars to a pill at every height; the others draw real bar boxes with that corner radius token. */
export type LevelMeterBarRadius = "pill" | "none" | "ui-sm" | "ui" | "ui-lg";
export type LevelMeterSource = MeterSource;
const RADIUS = { none: "rounded-none", "ui-sm": "rounded-ui-sm", ui: "rounded-ui", "ui-lg": "rounded-ui-lg" } as const;

// Literal classes (the scanner needs whole names). `data-live` is set on the root by the loop while
// it runs, so a faint rest colour can switch to the tone the moment the bars start moving.
const BAR = {
  primary: { full: "bg-primary", soft: "bg-primary/70", faint: "bg-fg/10 group-data-[live]:bg-primary", faintSoft: "bg-fg/10 group-data-[live]:bg-primary/70" },
  neutral: { full: "bg-muted", soft: "bg-muted/70", faint: "bg-fg/10 group-data-[live]:bg-muted", faintSoft: "bg-fg/10 group-data-[live]:bg-muted/70" },
} as const;

export interface LevelMeterProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children">,
    VariantProps<typeof levelMeterVariants> {
  /** Token colour of the bars; default "primary". */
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
  /** The analyser to read: the node, or a getter (`() => engine.analyser`) / ref read when `live` turns on, so a meter that
   *  renders before the audio engine creates its analyser still starts. If a getter or ref gives null at that moment it is asked
   *  again once per frame for about a second (60 frames), then left alone until `live` or `source` changes: bounded, never a
   *  permanent poll. An inline getter may change identity every render without restarting the loop. Null / undefined = flat bars. */
  source?: MeterSource;
  /** Exponent applied to the 0-1 level. Default 2 (quiet content stays low); 1 is linear. */
  curve?: number;
  /** Multiplier on the 0-1 level (`bin / 255 * gain`, clamped to 1 before the curve). Default 1. Ametone's `bin / 2.2 %` is `gain={255 / 220}`. */
  gain?: number;
  /** Mapping "linear" only: the FFT bin of the first bar. Default 1 (skips DC); 2 reads `bin[i + 2]`. */
  startBin?: number;
  /** "lift" (default): rest + (1 - rest) of the level. "floor": the larger of `restLevel` and the level. */
  restMode?: "lift" | "floor";
  /** Corner radius of the bars. Default "pill". Anything else draws real bar boxes sized by `height` (a clipped box cannot show a 4px corner on a 20px row). */
  barRadius?: LevelMeterBarRadius;
  /** Space between bars, in rem. Default 0.125 (the `--spacing-level-meter-gap` token). */
  gap?: number;
  /** Run the loop. False = flat bars and no animation frames are requested. Default false. */
  live?: boolean;
  /** Number of bars, clamped to 1-256 and rounded. Default 24. */
  bars?: number;
}

/**
 * Live audio level bars. Fills its container's width; the bar row is `size`-high.
 *
 * Performance: its own requestAnimationFrame loop reads `getByteFrequencyData` into one reused
 * Uint8Array and writes `clip-path: inset(... round 9999px)` straight onto the full-height bars (or `height` on real bar boxes when `barRadius` is not "pill"). The clip's
 * radius is clamped to a pill, so both ends are round at every height (scaleY squashes the caps,
 * a translate inside a clip cuts the bottom one); it is paint-only, with no layout. No React state or render per frame. The loop runs only while `live`,
 * `source` is set, the document is visible, the meter is on screen (IntersectionObserver) and
 * reduced motion is off; otherwise it is cancelled and the bars return to rest.
 *
 * Frequency mapping: bins are grouped logarithmically from ~50 Hz to ~16 kHz, so bars get equal
 * octave-ish widths instead of all but a few sitting in the treble; every bar covers at least
 * one bin. A bar shows the MEAN of its bins through a `curve` (default ^2), which leaves headroom so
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
  ({ source = null, live = false, bars = 24, size, tone = "primary", height, restLevel, restTone = "tone", intensity = "full", mapping = "log", curve = CURVE, gain = 1, startBin = 1, restMode = "lift", barRadius = "pill", gap, className, style, "aria-label": ariaLabel, ...props }, ref) => {
    const rootRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
    const count = clampBars(bars);
    const rest = clampRest(restLevel ?? 0.3);
    const boxes = barRadius !== "pill";
    useMeterLoop(rootRef, source, live, count, {
      rest, mapping, boxes, restMode,
      curve: Number.isFinite(curve) ? Math.max(0, curve) : CURVE,
      gain: Number.isFinite(gain) ? Math.max(0, gain) : 1,
      startBin: Number.isFinite(startBin) ? Math.max(0, Math.round(startBin)) : 1,
    });
    const barKey = restTone === "faint" ? (intensity === "soft" ? "faintSoft" : "faint") : intensity;

    return (
      <div
        ref={rootRef}
        role={ariaLabel ? "img" : undefined}
        aria-label={ariaLabel}
        aria-hidden={ariaLabel ? undefined : true}
        className={cn(levelMeterVariants({ size }), restTone === "faint" && "group", className)}
        style={height || gap !== undefined ? { ...(height ? { height } : null), ...(gap !== undefined ? { gap: `${Math.max(0, gap)}rem` } : null), ...style } : style}
        {...props}
      >
        {restBars(count).map((i) => (
          <div key={i} className={cn("h-full min-w-0 flex-1", boxes && "flex items-end")}>
            {boxes ? (
              <div className={cn("w-full", RADIUS[barRadius], BAR[tone][barKey])} style={{ height: `${(rest * 100).toFixed(2)}%` }} />
            ) : (
              <div className={cn("h-full w-full", BAR[tone][barKey])} style={{ clipPath: lift(rest) }} />
            )}
          </div>
        ))}
      </div>
    );
  },
);
LevelMeter.displayName = "LevelMeter";

export { LevelMeter, levelMeterVariants };
