import { useLayoutEffect, useRef, useState } from "react";

/** Measures an element's border-box width (ResizeObserver); null until measured / when absent. */
export function useSlotWidth(active: boolean) {
  const ref = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el) {
      setWidth(null);
      return;
    }
    // Hidden (`display: none`) reads 0: keep the last width.
    const read = () => {
      if (el.getClientRects().length > 0) setWidth(el.getBoundingClientRect().width);
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);
  return [ref, width] as const;
}
