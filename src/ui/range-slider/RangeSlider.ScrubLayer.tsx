import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import type { ScrubLabel } from "./RangeSlider.useScrub";
import { MarkerSlot } from "./RangeSlider.Marker";
import { toPercent } from "./RangeSlider.utils";

interface ScrubLayerProps {
  min: number;
  max: number;
  label: ScrubLabel | null;
  format: (value: number) => string;
  /** Live-drag state: the real marker stays behind as a faint mark. */
  dragging: boolean;
  marker: number | null | undefined;
  /** Draggable marker handle (replaces the plain marker). */
  handle: boolean;
  handleValue: number;
  handleLabel: string;
  disabled: boolean;
  handleProps: HTMLAttributes<HTMLDivElement>;
  /** Glide the handle between positions (off while it is pointer-dragged). */
  glideHandle?: boolean;
}

/**
 * Decorative hover label + guide line, and the draggable marker handle. Rendered
 * inside the track's positioning box. The label is `aria-hidden`: the same value is
 * announced through the sliders' own aria-valuetext.
 */
export function ScrubLayer({
  min, max, label, format, dragging, marker, handle, handleValue, handleLabel, disabled, handleProps, glideHandle = false,
}: ScrubLayerProps) {
  const pct = label ? toPercent(label.value, min, max) : 0;
  return (
    <>
      {label && (
        <>
          <div
            data-scrub-guide
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-fg/60"
            style={{ left: `${pct}%` }}
          />
          <div
            data-scrub-label
            aria-hidden="true"
            // truncate: a long formatted value is clipped to the track instead of leaving it.
            // translateX(-pct%) slides the label from left-aligned (0%) to right-aligned (100%).
            className={cn(
              "pointer-events-none absolute bottom-full z-[3] w-max max-w-full truncate rounded-ui bg-fg px-1.5 py-0.5 text-xs tabular-nums text-bg shadow-card",
              label.touch ? "mb-8" : "mb-1",
            )}
            style={{ left: `${pct}%`, transform: `translateX(-${pct}%)` }}
          >
            {format(label.value)}
            {label.note && <span className="opacity-75"> · {label.note}</span>}
          </div>
        </>
      )}
      {dragging && marker != null && (
        <MarkerSlot value={marker} min={min} max={max}>
          <div
            data-marker-ghost
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 h-5 w-[var(--slider-playhead-width)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg/30"
          />
        </MarkerSlot>
      )}
      {handle && (
        <MarkerSlot value={handleValue} min={min} max={max} glide={glideHandle}>
          <div
            {...handleProps}
            data-marker
            data-marker-handle
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={handleLabel}
            aria-orientation="horizontal"
            aria-disabled={disabled || undefined}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={handleValue}
            aria-valuetext={format(handleValue)}
            className={cn(
              "absolute left-0 top-1/2 z-0 h-5 w-[var(--slider-playhead-width)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg touch-none before:absolute before:-inset-x-3 before:-inset-y-1 pointer-coarse:before:top-[calc(var(--slider-touch-above,calc(var(--spacing)*3))*-1)] pointer-coarse:before:bottom-auto pointer-coarse:before:h-11 before:content-[''] focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
              disabled ? "pointer-events-none" : "pointer-events-auto cursor-grab active:cursor-grabbing",
            )}
          />
        </MarkerSlot>
      )}
    </>
  );
}
