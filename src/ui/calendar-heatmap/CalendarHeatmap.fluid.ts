import { useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import type { RefObject } from "react";
import { viewOf } from "../../lib/view-of";

/** Default gap between cells, in rem (matches `gap-0.5`). */
export const DEFAULT_GAP_REM = 0.125;

/**
 * Fluid mode: how many week columns of at least `minCell` rem fit in `ref`'s width (at most `max`,
 * at least 1). Null until measured, and always null when `enabled` is false. Reads layout only on
 * mount and when the box resizes (ResizeObserver), never per frame.
 *
 * A width of 0 (a page kept mounted under `display: none`) is not a width: the last fit stays. When
 * the box gets a width back, the new fit is applied before that frame is painted.
 */
export function useFitWeeks(ref: RefObject<HTMLElement | null>, enabled: boolean, max: number, minCell: number, gapRem: number = DEFAULT_GAP_REM): number | null {
  const [fit, setFit] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el) {
      setFit(null);
      return;
    }
    const view = viewOf(el);
    const read = (): void => {
      if (el.clientWidth === 0) return;
      const rem = parseFloat(view.getComputedStyle(el.ownerDocument.documentElement).fontSize) || 16;
      const cell = Math.max(0.25, minCell) * rem;
      const gap = gapRem * rem;
      setFit(Math.min(max, Math.max(1, Math.floor((el.clientWidth + gap) / (cell + gap)))));
    };
    let hidden = el.clientWidth === 0;
    let frame = 0;
    read();
    const ro = new view.ResizeObserver(() => {
      if (el.clientWidth === 0) {
        hidden = true;
        return;
      }
      if (!hidden) return read();
      // Just shown: commit now, or React paints one frame with the fit from before it was hidden.
      // Unobserved meanwhile, as the commit changes the box's height ("ResizeObserver loop" error).
      hidden = false;
      ro.unobserve(el);
      flushSync(read);
      frame = view.requestAnimationFrame(() => ro.observe(el));
    });
    ro.observe(el);
    return () => {
      view.cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [ref, enabled, max, minCell, gapRem]);
  return fit;
}
