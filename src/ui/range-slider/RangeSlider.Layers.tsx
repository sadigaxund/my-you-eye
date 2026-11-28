import { cn } from "../../lib/cn";
import { toPercent } from "./RangeSlider.utils";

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

interface TrackLayersProps {
  min: number;
  max: number;
  a: number;
  b: number;
  overlays?: RangeSliderOverlay[];
  /** Progress mode: `progress` (solid) / `buffered` (tint). Either one being defined enables it. */
  progress?: number | null;
  buffered?: number | null;
  progressMode: boolean;
  /** Animate position changes (off while a thumb is pointer-dragged, so it tracks the cursor 1:1). */
  glide?: boolean;
}

/** Everything painted inside the track: range fill (or progress layers), then overlays. */
// Non-drag moves (keys, track clicks, the settle after a drag) glide between snapped positions.
const GLIDE = "transition-[left,width] duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none";

export function TrackLayers({ min, max, a, b, overlays, progress, buffered, progressMode, glide = false }: TrackLayersProps) {
  const pa = toPercent(a, min, max);
  const pb = toPercent(b, min, max);
  return (
    <>
      {progressMode ? (
        <>
          {buffered != null && buffered > min && (
            <div data-layer="buffered" className="absolute inset-y-0 start-0 bg-primary/35" style={{ width: `${toPercent(buffered, min, max)}%` }} />
          )}
          {progress != null && progress > min && (
            <div data-layer="progress" className="absolute inset-y-0 start-0 bg-primary" style={{ width: `${toPercent(progress, min, max)}%` }} />
          )}
          <div data-layer="dim" className={cn("absolute inset-y-0 start-0 bg-bg/55", glide && GLIDE)} style={{ width: `${pa}%` }} />
          <div data-layer="dim" className={cn("absolute inset-y-0 end-0 bg-bg/55", glide && GLIDE)} style={{ width: `${100 - pb}%` }} />
        </>
      ) : (
        <div className={cn("absolute inset-y-0 rounded-full bg-primary", glide && GLIDE)} style={{ left: `${pa}%`, width: `${pb - pa}%` }} />
      )}
      {overlays?.map((o, k) => {
        const from = toPercent(Math.min(o.from, o.to), min, max);
        const to = toPercent(Math.max(o.from, o.to), min, max);
        return (
          <div
            key={k}
            data-overlay={o.tone}
            className={`pointer-events-none absolute inset-y-0 ${overlayTone[o.tone]}`}
            style={{ left: `${from}%`, width: `${to - from}%` }}
          />
        );
      })}
    </>
  );
}
