import { useLayoutEffect, useState } from "react";
import type { RefObject } from "react";
import { viewOf } from "../../lib/view-of";

/** Default gap between cells, in rem (matches `gap-0.5`). */
export const DEFAULT_GAP_REM = 0.125;

/**
 * Fluid mode: how many week columns of at least `minCell` rem fit in `ref`'s width (at most `max`,
 * at least 1). Null until measured, and always null when `enabled` is false. Reads layout only on
 * mount and when the box resizes (ResizeObserver), never per frame.
 */
export function useFitWeeks(ref: RefObject<HTMLElement | null>, enabled: boolean, max: number, minCell: number, gapRem: number = DEFAULT_GAP_REM): number | null {
  const [fit, setFit] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!enabled || !el) {
      setFit(null);
      return;
    }
    const read = (): void => {
      const rem = parseFloat(viewOf(el).getComputedStyle(el.ownerDocument.documentElement).fontSize) || 16;
      const cell = Math.max(0.25, minCell) * rem;
      const gap = gapRem * rem;
      setFit(Math.min(max, Math.max(1, Math.floor((el.clientWidth + gap) / (cell + gap)))));
    };
    read();
    const ro = new (viewOf(el).ResizeObserver)(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, enabled, max, minCell, gapRem]);
  return fit;
}
