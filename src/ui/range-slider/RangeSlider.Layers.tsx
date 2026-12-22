import { memo } from "react";
import { cn } from "../../lib/cn";
import { toPercent } from "./RangeSlider.utils";

// Overlay tones come from existing color tokens, with alpha via `/opacity`.
const overlayTone = {
  muted: "bg-muted/30",
  warning: "bg-warning/45",
  danger: "bg-danger/40",
  primary: "bg-primary/30",
  // Categorical palette (same hues as the charts). Literal classes so Tailwind emits them.
  "chart-1": "bg-chart-1/80",
  "chart-2": "bg-chart-2/80",
  "chart-3": "bg-chart-3/80",
  "chart-4": "bg-chart-4/80",
  "chart-5": "bg-chart-5/80",
  "chart-6": "bg-chart-6/80",
  "chart-7": "bg-chart-7/80",
  "chart-8": "bg-chart-8/80",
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
  /** Also glide the played/buffered fills when their value changes (single-value seek bars). */
  glideFill?: boolean;
}

/** Everything painted inside the track: range fill (or progress layers), then overlays. */
// Non-drag moves (keys, track clicks, the settle after a drag) glide between snapped positions.
const GLIDE_WIDTH = "transition-[width] duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none";
const GLIDE = "transition-[left,width] duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none";

function TrackLayersImpl({ min, max, a, b, overlays, progress, buffered, progressMode, glide = false, glideFill = false }: TrackLayersProps) {
  const pa = toPercent(a, min, max);
  const pb = toPercent(b, min, max);
  return (
    <>
      {progressMode ? (
        <>
          {buffered != null && buffered > min && (
            <div data-layer="buffered" className={cn("absolute inset-y-0 bg-primary/35", glideFill && GLIDE_WIDTH)} style={span(0, toPercent(buffered, min, max))} />
          )}
          {progress != null && progress > min && (
            <div data-layer="progress" className={cn("absolute inset-y-0 bg-primary", glideFill && GLIDE_WIDTH)} style={span(0, toPercent(progress, min, max))} />
          )}
          <div data-layer="dim" className={cn("absolute inset-y-0 bg-bg/55", glide && GLIDE)} style={span(0, pa)} />
          <div data-layer="dim" className={cn("absolute inset-y-0 bg-bg/55", glide && GLIDE)} style={span(pb, 100)} />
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
            style={span(from, to)}
          />
        );
      })}
    </>
  );
}

/** Horizontal place of a layer in %. One that reaches an end also covers the track's cap beyond it
 *  (`--track-cap`, unset = 0: SeekBar); an empty one stays empty. */
function span(from: number, to: number) {
  const width = to - from;
  const before = width > 0 && from <= 0 ? CAP : "0px";
  const after = width > 0 && to >= 100 ? CAP : "0px";
  return { left: `calc(${from}% - ${before})`, width: `calc(${width}% + ${before} + ${after})` };
}
const CAP = "var(--track-cap, 0px)";

const sameOverlays = (x?: RangeSliderOverlay[], y?: RangeSliderOverlay[]) =>
  x === y || (!!x && !!y && x.length === y.length && x.every((o, k) => o.from === y[k].from && o.to === y[k].to && o.tone === y[k].tone));

/**
 * Memoised: a marker-only update in the parent (a live playhead) re-renders none of it.
 * Overlays compare by content, so an inline `overlays={[...]}` literal does not defeat the memo.
 */
export const TrackLayers = memo(TrackLayersImpl, (p, n) => {
  const { overlays: po, ...pr } = p;
  const { overlays: no, ...nr } = n;
  return sameOverlays(po, no) && (Object.keys(pr) as (keyof typeof pr)[]).every((k) => pr[k] === nr[k]) && Object.keys(pr).length === Object.keys(nr).length;
});
