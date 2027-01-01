import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";
import { viewOf } from "../../../lib/view-of";

/**
 * The container's own content width and column gap, in whole pixels,
 * measured off the real element with a `ResizeObserver` — the same
 * "measure, never assume" pattern `CodeBlock.useHighlightOverlay` and
 * `CodeDiff`'s line metrics already use.
 *
 * It exists because everything this component reveals is bounded by a 1px
 * `border-border` hairline, and a hairline only survives rasterisation when
 * the edge it sits on lands on a whole pixel. Two things here put it on a
 * fraction: a `clip-path` expressed as a percentage of a container whose
 * width is not a multiple of 100, and a `grid-cols-2` whose `1fr` tracks
 * split an odd pixel count in half. Both produce a seam that cuts straight
 * through a code pane's header separator, so it draws for part of its
 * length and vanishes for the rest.
 *
 * `clientWidth` (not `offsetWidth`) is the number both consumers need: the
 * wipe layer is `absolute inset-0`, so it spans the padding box, and the
 * grid lays its tracks in the content box. Zero means "nothing measured
 * yet" — server render, first client frame — and every caller falls back to
 * the percentage form until a real number arrives.
 */
export function useContainerMetrics(ref: RefObject<HTMLDivElement | null>, mode: string): { width: number; gap: number } {
  const [metrics, setMetrics] = useState({ width: 0, gap: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const width = el.clientWidth;
      const gap = Math.round(parseFloat(viewOf(el).getComputedStyle(el).columnGap) || 0);
      setMetrics((prev) => (prev.width === width && prev.gap === gap ? prev : { width, gap }));
    };
    measure();
    const observer = new (viewOf(el).ResizeObserver)(measure);
    observer.observe(el);
    return () => observer.disconnect();
    // `mode` is a dependency because the two branches below render different
    // elements: without it, switching mode would leave the observer attached
    // to the unmounted container from the previous branch.
  }, [ref, mode]);
  return metrics;
}

/** Side-by-side: `inset(0 …% 0 0)` snapped to a whole pixel once the pane has been
 * measured, so the clip edge never lands mid-pixel. Falls back to the
 * percentage form while `width` is still 0. */
export function revealClip(width: number, pct: number): string {
  if (width <= 0) return `inset(0 ${100 - pct}% 0 0)`;
  return `inset(0 ${Math.round(width - (width * pct) / 100)}px 0 0)`;
}

/**
 * The wipe's two clips, `pct` percent from the left: `before` keeps what is left of the divider,
 * `after` what is right of it. Same whole-pixel snapping as `revealClip`, and both sides cut at the
 * very same pixel, with the percentage fallback while `width` is still 0.
 */
export function wipeClips(width: number, pct: number): { before: string; after: string } {
  if (width <= 0) return { before: `inset(0 ${100 - pct}% 0 0)`, after: `inset(0 0 0 ${pct}%)` };
  const cut = Math.round((width * pct) / 100);
  return { before: `inset(0 ${width - cut}px 0 0)`, after: `inset(0 0 0 ${cut}px)` };
}
