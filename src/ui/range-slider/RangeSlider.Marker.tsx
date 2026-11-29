import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import { toPercent } from "./RangeSlider.utils";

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
 * Positions a marker mark along the track with a compositor-only `transform`: a full-width
 * wrapper (so `translateX(%)` is a percentage of the track) whose child sits on its left edge.
 * Moving it never triggers layout, unlike animating `left`. The wrapper ignores the pointer;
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
    if (!el || typeof ResizeObserver === "undefined") return;
    width.current = el.offsetWidth;
    // Style (not layout) read, once: the glide length comes from the token, 0 under reduced motion.
    ms.current = (parseFloat(getComputedStyle(el).transitionDuration) || 0) * 1000;
    const ro = new ResizeObserver(([e]) => { width.current = e.contentRect.width; });
    ro.observe(el);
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
      className={`pointer-events-none absolute inset-y-0 left-0 w-full ${glide ? GLIDE : ""}`}
      style={{ transform: `translateX(${pct}%)` }}
    >
      {children}
    </div>
  );
}
