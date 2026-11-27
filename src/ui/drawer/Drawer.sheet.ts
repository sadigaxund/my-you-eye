import { createContext, useCallback, useContext, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

/** Swipe-to-dismiss thresholds for the bottom sheet. */
const CLOSE_DISTANCE = 96; // px
const MIN_FLICK_DISTANCE = 24; // px
const CLOSE_VELOCITY = 0.6; // px/ms

export interface SheetContextValue {
  side: "left" | "right" | "bottom";
  /** Pointer handlers for drag areas (grab handle, header); undefined when swipe is off. */
  dragProps?: {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
  };
}

export const SheetContext = createContext<SheetContextValue>({ side: "right" });
export const useSheet = (): SheetContextValue => useContext(SheetContext);

/**
 * Drags `contentRef`'s element down by writing `--sheet-dy` directly on the
 * DOM (no React re-render per move). On release it either calls `close` (the
 * exit animation then starts from the dragged offset because `--sheet-dy` is
 * left in place) or snaps back with a short transition.
 */
export function useSheetDrag(
  contentRef: { current: HTMLElement | null },
  close: () => void,
): NonNullable<SheetContextValue["dragProps"]> {
  const start = useRef<{ y: number; t: number; id: number } | null>(null);

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const el = contentRef.current;
      if (!el || e.button > 0) return;
      // A press on an interactive control inside the header is a click, not a drag.
      if ((e.target as HTMLElement).closest("button, a, input, select, textarea, [role='button']")) return;
      el.style.transition = "none";
      e.currentTarget.setPointerCapture(e.pointerId);
      start.current = { y: e.clientY, t: performance.now(), id: e.pointerId };
    },
    [contentRef],
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const s = start.current;
      if (!s || s.id !== e.pointerId) return;
      contentRef.current?.style.setProperty("--sheet-dy", `${Math.max(0, e.clientY - s.y)}px`);
    },
    [contentRef],
  );

  const finish = useCallback(
    (e: ReactPointerEvent<HTMLElement>, cancelled: boolean) => {
      const s = start.current;
      const el = contentRef.current;
      if (!s || s.id !== e.pointerId || !el) return;
      start.current = null;
      const dist = e.clientY - s.y;
      const velocity = dist / Math.max(performance.now() - s.t, 1);
      if (!cancelled && (dist > CLOSE_DISTANCE || (dist > MIN_FLICK_DISTANCE && velocity > CLOSE_VELOCITY))) {
        el.style.transition = "";
        close();
        return;
      }
      // Snap back.
      el.style.transition = "transform var(--duration-normal) var(--ease-out)";
      el.style.setProperty("--sheet-dy", "0px");
      el.addEventListener("transitionend", () => (el.style.transition = ""), { once: true });
    },
    [contentRef, close],
  );

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: (e) => finish(e, false),
    onPointerCancel: (e) => finish(e, true),
  };
}
