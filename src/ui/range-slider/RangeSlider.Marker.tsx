import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { toPercent } from "./RangeSlider.utils";
import { viewOf } from "../../lib/view-of";

interface MarkerSlotProps {
  value: number;
  min: number;
  max: number;
  /** Glide between positions. Off for plain marks and while the handle is pointer-dragged. */
  glide?: boolean;
  children: ReactNode;
}

const GLIDE = "transition-transform duration-[var(--duration-fast)] ease-[var(--ease-standard)] motion-reduce:transition-none will-change-transform";

/**
 * Positions a marker mark along the track with a compositor-only `transform`: a zero-width
 * wrapper on the track's left edge, translated by `pct` of the track width. The width comes
 * from a ResizeObserver written straight into `--marker-track` (no React render), because a
 * full-width wrapper translated by `%` of itself would stick out a whole track-width past the
 * slider at the end and give any scrollable ancestor a horizontal scrollbar. Moving it never
 * triggers layout, unlike animating `left`. The wrapper ignores the pointer;
 * a handle inside opts back in. A move shorter than 1px, or one arriving before the previous
 * glide has finished (a live clock), jumps instead of animating. The root is forced LTR, so
 * there is no RTL case to mirror.
 */
export function MarkerSlot({ value, min, max, glide = false, children }: MarkerSlotProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prev = useRef<{ pct: number; t: number } | null>(null);
  const width = useRef(0);
  const ms = useRef(0);
  const pct = toPercent(value, min, max);

  useLayoutEffect(() => {
    const el = ref.current;
    const track = el?.parentElement;
    if (!el || !track) return;
    const setWidth = (w: number) => { width.current = w; el.style.setProperty("--marker-track", `${w}px`); };
    setWidth(track.offsetWidth);
    // Style (not layout) read, once: the glide length comes from the token, 0 under reduced motion.
    ms.current = (parseFloat(viewOf(el).getComputedStyle(el).transitionDuration) || 0) * 1000;
    const { ResizeObserver } = viewOf(el);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const now = performance.now();
    const p = prev.current;
    // Pointer-driven moves don't restart the clock, so the settle after a drag still glides.
    prev.current = { pct, t: glide ? now : (p?.t ?? -Infinity) };
    const jump = !glide || !p || (Math.abs(pct - p.pct) / 100) * width.current < 1 || now - p.t < ms.current;
    // Inline `transition` overrides the class only for the commit that must not animate.
    el.style.transition = jump ? "none" : "";
  }, [pct, glide]);

  return (
    <div
      ref={ref}
      className={`pointer-events-none absolute inset-y-0 left-0 w-0 ${glide ? GLIDE : ""}`}
      style={{ transform: `translateX(calc(var(--marker-track, 0px) * ${pct / 100}))` }}
    >
      {children}
    </div>
  );
}
