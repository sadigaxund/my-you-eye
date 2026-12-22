import { useCallback, useEffect, useRef } from "react";
import type { MouseEvent, PointerEvent, RefObject } from "react";

/** Mouse/pen: pixels the pointer must travel before a press becomes a drag. */
export const ROW_DRAG_MOUSE_THRESHOLD = 5;
/** Touch: how long a finger must rest before the row arms for dragging. */
export const ROW_DRAG_HOLD_MS = 400;
/** Touch: movement before the hold completes means "scroll", not "drag". */
export const ROW_DRAG_TOUCH_SLOP = 8;
/** A click this soon after a drag ends is the drag's own click and is swallowed. */
const SWALLOW_MS = 400;

// Elements that keep their own press behaviour. A row that is itself role="button"
// would match everywhere, so mark such a row's own element with nothing special and put
// the role on an inner control instead, or opt a child out with data-no-row-drag.
// Opt-in the other way: a row's own main button (MediaRow, NavList item...) carries
// `data-row-main`, so a press that STARTS on it may start a row drag; a plain click still
// activates it (the click that ends a drag is swallowed). Controls nested inside it still win.
const INTERACTIVE = 'button, a, input, select, textarea, [role="button"], [role="menuitem"], [data-no-row-drag]';

type Phase = "idle" | "pending" | "armed" | "drag";
interface State { phase: Phase; id: number; x: number; y: number; touch: boolean; timer: number; swallowUntil: number }

interface Options {
  enabled: boolean;
  rootRef: RefObject<HTMLElement | null>;
  /** False while the list is empty and there is no root element yet. */
  mounted: boolean;
  /** These three must keep their identity: the window listeners of a press hold them. */
  startDrag: (key: string, startY: number, pointerId: number, capEl: HTMLElement) => void;
  moveDrag: (pointerId: number, clientY: number) => void;
  endPointer: (commit: boolean) => void;
}

/**
 * Whole-row drag: mouse after a small move threshold, touch after a hold. Drag handling
 * lives on `window` while a press is live, so it survives the pointer leaving the row.
 * Page scroll is blocked only once the hold has armed (non-passive touchmove).
 */
export function useRowDrag({ enabled, mounted, rootRef, startDrag, moveDrag, endPointer }: Options) {
  const st = useRef<State>({ phase: "idle", id: -1, x: 0, y: 0, touch: false, timer: 0, swallowUntil: 0 });

  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;
    const block = (e: TouchEvent) => {
      if ((st.current.phase === "armed" || st.current.phase === "drag") && e.cancelable) e.preventDefault();
    };
    root.addEventListener("touchmove", block, { passive: false });
    return () => root.removeEventListener("touchmove", block);
  }, [enabled, mounted, rootRef]);

  const rowPropsFor = useCallback((key: string, row: boolean, disabled: boolean) => {
    if (!row) return {};
    return {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        const s = st.current;
        const row = e.currentTarget;
        if (disabled || e.button !== 0 || s.phase !== "idle") return;
        const hit = (e.target as Element).closest(INTERACTIVE);
        if (hit && hit !== row && row.contains(hit) && !hit.hasAttribute("data-row-main")) return;
        Object.assign(s, { phase: "pending", id: e.pointerId, x: e.clientX, y: e.clientY, touch: e.pointerType === "touch", swallowUntil: 0 });

        const stop = () => {
          window.clearTimeout(s.timer);
          s.phase = "idle";
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onCancel);
        };
        const onMove = (ev: globalThis.PointerEvent) => {
          if (ev.pointerId !== s.id) return;
          if (s.phase === "drag") return moveDrag(s.id, ev.clientY);
          const dist = Math.hypot(ev.clientX - s.x, ev.clientY - s.y);
          if (s.phase === "pending" && s.touch && dist > ROW_DRAG_TOUCH_SLOP) return stop(); // a swipe: let the page scroll
          const go = s.phase === "armed" || (!s.touch && dist >= ROW_DRAG_MOUSE_THRESHOLD);
          if (!go) return;
          // Armed touches start where the finger is now; mouse starts where it went down.
          startDrag(key, s.touch ? ev.clientY : s.y, s.id, row);
          s.phase = "drag";
          moveDrag(s.id, ev.clientY);
        };
        const onUp = (ev: globalThis.PointerEvent) => {
          if (ev.pointerId !== s.id) return;
          if (s.phase === "drag") {
            endPointer(true);
            s.swallowUntil = performance.now() + SWALLOW_MS;
          }
          stop();
        };
        const onCancel = (ev: globalThis.PointerEvent) => {
          if (ev.pointerId !== s.id) return;
          if (s.phase === "drag") endPointer(false);
          stop();
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onCancel);
        if (s.touch) s.timer = window.setTimeout(() => { if (s.phase === "pending") s.phase = "armed"; }, ROW_DRAG_HOLD_MS);
      },
      // The click that ends a drag must not activate the row.
      onClickCapture: (e: MouseEvent<HTMLElement>) => {
        if (performance.now() < st.current.swallowUntil) {
          st.current.swallowUntil = 0;
          e.stopPropagation();
          e.preventDefault();
        }
      },
      // A touch hold must not open the native context menu.
      onContextMenu: (e: MouseEvent<HTMLElement>) => {
        if (st.current.touch && st.current.phase !== "idle") e.preventDefault();
      },
      onDragStart: (e: React.DragEvent<HTMLElement>) => e.preventDefault(),
    };
  }, [startDrag, moveDrag, endPointer]);

  return { rowPropsFor };
}
