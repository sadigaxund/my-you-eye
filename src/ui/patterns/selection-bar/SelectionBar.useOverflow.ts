import { useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { viewOf } from "../../../lib/view-of";

/**
 * How many of `total` equal-width action buttons fit in `regionRef`. Measured, not guessed: the
 * first render shows them all, the width and column gap of a real button are read from the DOM,
 * and a ResizeObserver re-fits whenever the region changes. When something does not fit, room
 * for the overflow trigger (one more button) is reserved; `reserveTrigger` says the trigger is
 * there anyway (Select all, extra menu items) so it is always reserved.
 */
export function useOverflowCount(
  regionRef: RefObject<HTMLElement | null>,
  total: number,
  reserveTrigger: boolean,
  /** The region does not stretch (a flexible count takes the free width): its width to fit into comes from here, and `resizeRef` is observed too. */
  measureAvail?: () => number,
  resizeRef?: RefObject<HTMLElement | null>,
): number {
  const [visible, setVisible] = useState(total);
  const unit = useRef<{ w: number; gap: number } | null>(null);

  useLayoutEffect(() => {
    const region = regionRef.current;
    if (!region) return;
    const fit = () => {
      // Hidden (`display: none`): nothing can be measured, keep the last fit.
      if (region.getClientRects().length === 0) return;
      const btn = region.querySelector<HTMLElement>("[data-selection-bar-action]");
      if (btn) {
        const list = btn.parentElement;
        unit.current = { w: btn.getBoundingClientRect().width, gap: list ? parseFloat(viewOf(list).getComputedStyle(list).columnGap) || 0 : 0 };
      }
      const u = unit.current;
      if (!u || u.w === 0) return setVisible(total);
      const avail = measureAvail ? measureAvail() : region.clientWidth;
      const slots = (reserve: boolean) => Math.floor((avail - (reserve ? u.w + u.gap : 0) + u.gap) / (u.w + u.gap));
      let n = slots(reserveTrigger);
      if (n < total && !reserveTrigger) n = slots(true);
      setVisible(Math.max(0, Math.min(total, n)));
    };
    fit();
    const ro = new (viewOf(region).ResizeObserver)(fit);
    ro.observe(region);
    if (resizeRef?.current) ro.observe(resizeRef.current);
    return () => ro.disconnect();
  }, [regionRef, total, reserveTrigger, measureAvail, resizeRef]);

  return Math.min(visible, total);
}
