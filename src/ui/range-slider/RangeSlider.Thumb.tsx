import { memo } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { toPercent } from "./RangeSlider.utils";

// Keys, track clicks and the post-drag settle glide; the dragged thumb tracks the pointer 1:1.
const GLIDE_THUMB = "transition-[left] duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none";

// Thumb look = Slider's native thumb (primary fill, bg-colored ring, control shadow).
// `before:-inset-1.5` grows the hit area to >= 24px without changing the visual size.
const thumbVariants = cva(
  "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary border-2 border-bg shadow-control touch-none before:absolute before:-inset-1.5 before:content-[''] focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
  {
    variants: {
      // On touch the area is 44px high; the width stays, so two close thumbs keep their own sides.
      // --slider-touch-above as in TRACK_TOUCH; 2px is the border, outside of which the ::before is placed.
      size: { sm: "size-3 pointer-coarse:before:top-[calc(var(--slider-touch-above,calc(var(--spacing)*4))*-1-2px)] pointer-coarse:before:bottom-auto pointer-coarse:before:h-11", md: "size-4 pointer-coarse:before:top-[calc(var(--slider-touch-above,calc(var(--spacing)*3.5))*-1-2px)] pointer-coarse:before:bottom-auto pointer-coarse:before:h-11" },
      disabled: { true: "pointer-events-none", false: "cursor-grab active:cursor-grabbing" },
    },
    defaultVariants: { size: "md", disabled: false },
  },
);

/** Stable trampolines (the parent keeps them identity-stable) so a thumb can stay memoised. */
export interface ThumbHandlers {
  down: (i: 0 | 1, e: PointerEvent<HTMLDivElement>) => void;
  move: (e: PointerEvent<HTMLDivElement>) => void;
  end: (done: boolean) => void;
  key: (i: 0 | 1, e: KeyboardEvent<HTMLDivElement>) => void;
}

interface ThumbProps {
  i: 0 | 1;
  size?: "sm" | "md" | null;
  disabled: boolean;
  /** Last-moved thumb renders above the other. */
  top: boolean;
  /** Value this thumb is pointer-dragged to (unsnapped), or null when it is not being dragged. */
  live: number | null;
  value: number;
  min: number;
  max: number;
  /** aria-valuemin / aria-valuemax (the gap to the other thumb applied). */
  lo: number;
  hi: number;
  label: string;
  valueText: string;
  handlers: ThumbHandlers;
}

/** One thumb. Memoised: a marker-only change in the parent leaves every prop equal. */
export const Thumb = memo(function Thumb({ i, size, disabled, top, live, value, min, max, lo, hi, label, valueText, handlers: h }: ThumbProps) {
  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-orientation="horizontal"
      aria-disabled={disabled || undefined}
      aria-valuemin={lo}
      aria-valuemax={hi}
      aria-valuenow={value}
      aria-valuetext={valueText}
      data-thumb={i === 0 ? "start" : "end"}
      className={cn(thumbVariants({ size, disabled }), top ? "z-[2]" : "z-[1]", live === null && GLIDE_THUMB)}
      style={{ left: `${toPercent(live ?? value, min, max)}%` }}
      onPointerDown={(e) => h.down(i, e)}
      onPointerMove={h.move}
      onPointerUp={() => h.end(true)}
      onPointerCancel={() => h.end(true)}
      onLostPointerCapture={() => h.end(false)}
      onKeyDown={(e) => h.key(i, e)}
    />
  );
});
