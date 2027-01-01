import { forwardRef, useRef, useState } from "react";
import type { HTMLAttributes, KeyboardEvent, ReactNode, Ref } from "react";
import { cn } from "../../../lib/cn";
import { Badge } from "../../badge";
import { clamp } from "../../../lib/math";
import { revealClip, useContainerMetrics, wipeClips } from "./Comparison.reveal";
import { useWipeDrag } from "./Comparison.useWipeDrag";

export interface ComparisonProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** First content: the left column, or the part left of the divider. */
  before: ReactNode;
  /** Second content: the right column, or the part right of the divider. */
  after: ReactNode;
  /** Badge over `before`; none when omitted. */
  beforeLabel?: string;
  /** Badge over `after`; none when omitted. */
  afterLabel?: string;
  /** Accessible name of the "wipe" divider; default "Comparison divider". */
  dividerLabel?: string;
  /**
   * "side-by-side" (default): two columns. "wipe": both stacked in one box with a draggable divider,
   * `before` shown left of it and `after` right of it (physical sides, also under `dir="rtl"`), each
   * under its own label. A press on a pane moves the divider there (not on a link, button or field
   * inside the pane); on touch a horizontal drag moves it and a vertical one scrolls the page.
   * The box takes its height from `before`.
   */
  mode?: "side-by-side" | "wipe";
  /** Controlled divider position, 0-100 percent from the left, i.e. how much of `before` shows (wipe mode only). */
  value?: number;
  /** Uncontrolled initial divider position, 0-100 percent from the left. Default 50. */
  defaultValue?: number;
  /** Wipe mode: called with the divider position (0-100) as the user moves it. */
  onValueChange?: (value: number) => void;
  /**
   * 0→1 animation-in progress (TODO.md D4's progress-in convention) — lets
   * a video/live scene animate the reveal without ever importing
   * src/motion/. 0 shows only `before`, 1 only `after`. In "wipe" mode it
   * takes over the divider position entirely (`(1 - progress) * 100`, so
   * `after` is revealed from the right) and disables dragging, since the
   * divider is then a pure function of this prop rather than of drag
   * state. In "side-by-side" mode it WIPES the `after` column in with a
   * left-to-right `clip-path` — never an opacity fade, so no border in
   * that column is ever drawn at partial alpha (see the comment at the
   * render site for why that distinction is the whole fix). Omitted falls
   * back to the interactive value/defaultValue divider (wipe) / a fully
   * revealed column (side-by-side).
   */
  progress?: number;
}

function GripIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-icon fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round">
      <path d="M5 5 2 8l3 3M11 5l3 3-3 3" />
    </svg>
  );
}

function setRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref && typeof ref === "object") (ref as { current: T | null }).current = node;
    }
  };
}

const Comparison = forwardRef<HTMLDivElement, ComparisonProps>(
  (
    {
      className, before, after, beforeLabel, afterLabel, dividerLabel = "Comparison divider", mode = "side-by-side",
      value, defaultValue = 50, onValueChange, progress, ...props
    },
    ref,
  ) => {
    const [internal, setInternal] = useState(defaultValue);
    const containerRef = useRef<HTMLDivElement>(null);

    const animated = progress !== undefined;
    const shown = animated ? clamp(progress * 100, 0, 100) : 0;
    // Wipe: the divider, in percent from the left (= how much of `before` shows).
    const pct = clamp(animated ? 100 - shown : (value ?? internal), 0, 100);
    const { width, gap } = useContainerMetrics(containerRef, mode);

    function setPct(next: number) {
      const clamped = clamp(next, 0, 100);
      if (value === undefined) setInternal(clamped);
      onValueChange?.(clamped);
    }

    const drag = useWipeDrag(pct, setPct, !animated && mode === "wipe", props);

    function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
      // Physical directions, also under `dir="rtl"`: the picture sides do not mirror.
      if (e.key === "ArrowLeft") { setPct(pct - 2); e.preventDefault(); }
      else if (e.key === "ArrowRight") { setPct(pct + 2); e.preventDefault(); }
      else if (e.key === "Home") { setPct(0); e.preventDefault(); }
      else if (e.key === "End") { setPct(100); e.preventDefault(); }
    }

    if (mode === "side-by-side") {
      // Only while a reveal clip is running: `1fr 1fr` hands each track half
      // of whatever odd pixel count the column happens to have, and the
      // half-pixel track edge is one of the two places the header hairline
      // breaks up (the clip edge is the other). Pinning both tracks to a
      // whole-pixel width — with the gap rounded too, so track 2 starts on an
      // integer as well — takes the fraction out of both. The static
      // side-by-side has no clip sweeping across it and keeps the plain
      // `1fr 1fr` grid.
      const pane = width > 0 ? Math.floor((width - gap) / 2) : 0;
      const snapped = animated && pane > 0;
      return (
        <div
          ref={setRefs(ref, containerRef)}
          className={cn("grid grid-cols-2 gap-panel", className)}
          {...props}
          style={
            snapped
              ? { ...props.style, gridTemplateColumns: `${pane}px ${pane}px`, columnGap: `${gap}px` }
              : props.style
          }
        >
          <div className="flex flex-col gap-tight min-w-0">
            {beforeLabel && <Badge variant="neutral" className="self-start">{beforeLabel}</Badge>}
            <div className="overflow-hidden rounded-ui border border-border">{before}</div>
          </div>
          {/* A CLIP, not an opacity fade. Fading the column dims every pixel
              in it uniformly, and a 1px `border-border` hairline — the code
              pane's header separator especially — falls below the eye's
              threshold long before the text does. So mid-reveal the pane
              looked like a box whose separator had glitched out rather than
              like a pane fading in, and syncing the fade across the whole
              column (the previous attempt) could not fix that: the problem is
              partial alpha itself, not which elements share it. A clip means
              every pixel that is drawn is drawn at full strength. */}
          <div
            className="flex flex-col gap-tight min-w-0"
            style={animated ? { clipPath: revealClip(pane, shown) } : undefined}
          >
            {afterLabel && <Badge variant="primary" className="self-start">{afterLabel}</Badge>}
            <div className="overflow-hidden rounded-ui border border-border">{after}</div>
          </div>
        </div>
      );
    }

    const clips = wipeClips(width, pct);
    return (
      <div
        ref={setRefs(ref, containerRef)}
        className={cn(
          "relative select-none overflow-hidden rounded-ui border border-border",
          // Touch: the browser keeps vertical scrolling and pinch zoom, a horizontal drag is ours.
          !animated && "touch-pan-y touch-pinch-zoom",
          className,
        )}
        {...props}
        {...drag}
      >
        <div className="relative">{before}</div>
        {/* `bg-surface-opaque` (the same token TableHeader's sticky background
            uses — guaranteed non-translucent in every theme, unlike `bg-surface`)
            — without it this layer has no background of its own, so `before`
            shows straight through wherever `after`'s own content doesn't fully
            paint over it (e.g. a lighter surface, gaps around text). */}
        <div className="absolute inset-0 bg-surface-opaque" style={{ clipPath: clips.after }}>
          {after}
        </div>
        {/* Each label is clipped with its own pane, so it never stands over the other one. */}
        {beforeLabel && (
          <div className="pointer-events-none absolute inset-0 z-10" style={{ clipPath: clips.before }}>
            <Badge variant="neutral" className="absolute left-2 top-2 max-w-[calc(50%-1rem)]">{beforeLabel}</Badge>
          </div>
        )}
        {afterLabel && (
          <div className="pointer-events-none absolute inset-0 z-10" style={{ clipPath: clips.after }}>
            <Badge variant="primary" className="absolute right-2 top-2 max-w-[calc(50%-1rem)]">{afterLabel}</Badge>
          </div>
        )}
        {!animated && (
          <div
            role="slider"
            tabIndex={0}
            aria-label={dividerLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pct)}
            aria-valuetext={`${Math.round(pct)}% ${beforeLabel ?? "before"}`}
            data-wipe-handle=""
            className="absolute inset-y-0 z-20 flex w-6 -translate-x-1/2 cursor-ew-resize flex-col items-center justify-center focus-ring"
            style={{ left: `${pct}%` }}
            onKeyDown={onKeyDown}
          >
            <span className="absolute inset-y-0 w-0.5 bg-surface shadow-elevated" aria-hidden />
            <span className="relative flex size-thumb items-center justify-center rounded-full border border-border bg-surface text-fg shadow-control">
              <GripIcon />
            </span>
          </div>
        )}
      </div>
    );
  },
);
Comparison.displayName = "Comparison";

export { Comparison };
