import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { viewOf } from "./view-of";

/** Gap between trigger and popup (PopoverContent's `sideOffset`), and the margin kept to the window edge. */
const GAP = 4;
const EDGE = 8;
/** A collision padding this negative means Radix never sees an overflow on that side, so it never flips. */
const NEVER = -100000;

interface Placement {
  side: "top" | "bottom";
  maxHeight: number;
}

/**
 * Placement of a picker list (Combobox, MultiSelect; #220): open below and shrink to the room there;
 * open above only when fewer than `minRows` rows fit below and there is more room above. The side is
 * decided once per opening and kept, also while the page scrolls; the height follows the room.
 *
 * Radix's own flip would undo both, and `avoidCollisions={false}` would also drop the horizontal
 * shift, so only the chosen side's collision padding is made unreachable.
 */
function useListPlacement(open: boolean, minRows: number) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [content, setContent] = useState<HTMLDivElement | null>(null);
  const [placement, setPlacement] = useState<Placement>();

  useLayoutEffect(() => {
    const trigger = triggerRef.current;
    if (!open || !content || !trigger) {
      setPlacement(undefined);
      return;
    }
    const view = viewOf(content);
    // Measured uncapped, before the first paint: the height up to the last of the `minRows` rows.
    content.style.maxHeight = "";
    // The app's own cap (`popupClassName="max-h-60"`) stays an upper limit: the inline height must not lift it.
    const own = parseFloat(view.getComputedStyle(content).maxHeight) || Infinity;
    const box = content.getBoundingClientRect();
    const rows = content.querySelectorAll("[role=option]");
    const last = rows[Math.min(minRows, rows.length) - 1];
    const need = rows.length > minRows && last ? last.getBoundingClientRect().bottom - box.top : box.height;
    const room = () => {
      const r = trigger.getBoundingClientRect();
      const top = view.visualViewport?.offsetTop ?? 0;
      const bottom = top + (view.visualViewport?.height ?? view.innerHeight);
      return { bottom: bottom - r.bottom - GAP - EDGE, top: r.top - top - GAP - EDGE };
    };
    const first = room();
    const side = first.bottom < need && first.top > first.bottom ? "top" : "bottom";
    // Never below one row, so a trigger scrolled to the edge does not leave a sliver.
    const floor = rows[0] ? rows[0].getBoundingClientRect().bottom - box.top : 0;
    const update = (e?: Event) => {
      if (e && e.target instanceof view.Node && content.contains(e.target)) return;
      const maxHeight = Math.floor(Math.min(own, Math.max(room()[side], floor)));
      content.style.maxHeight = `${maxHeight}px`;
      setPlacement((p) => (p?.side === side && p.maxHeight === maxHeight ? p : { side, maxHeight }));
    };
    update();
    const resized = new view.ResizeObserver(() => update());
    resized.observe(trigger);
    view.addEventListener("scroll", update, true);
    view.addEventListener("resize", update);
    view.visualViewport?.addEventListener("resize", update);
    return () => {
      resized.disconnect();
      view.removeEventListener("scroll", update, true);
      view.removeEventListener("resize", update);
      view.visualViewport?.removeEventListener("resize", update);
    };
  }, [open, content, minRows]);

  const side = placement?.side ?? "bottom";
  return {
    triggerRef,
    contentRef: useCallback((el: HTMLDivElement | null) => setContent(el), []),
    /** True once the height is capped: scroll the active row into view again. */
    placed: placement !== undefined,
    contentProps: {
      side,
      collisionPadding: side === "bottom" ? { bottom: NEVER } : { top: NEVER },
      maxHeight: placement?.maxHeight,
    },
  };
}

export { useListPlacement };
