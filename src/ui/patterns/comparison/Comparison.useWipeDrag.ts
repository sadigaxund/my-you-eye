import { useRef } from "react";
import type { DragEvent, HTMLAttributes, PointerEvent } from "react";

/** A press on one of these inside a pane belongs to that element, not to the divider. */
const INTERACTIVE =
  "a[href],area[href],button,input,select,textarea,label,summary,audio[controls],video[controls],[contenteditable]:not([contenteditable=false]),[tabindex],[role=button],[role=link],[role=slider],[role=checkbox],[role=switch],[role=tab],[role=menuitem]";
/** Touch: how far a finger travels sideways before the press counts as a drag. */
const TOUCH_SLOP = 6;

type Box = HTMLDivElement;
interface Gesture {
  id: number;
  /** Grab offset: pointer x minus the divider's middle, in the box's own px. */
  offset: number;
  x: number;
  y: number;
  /** A touch that has not moved sideways yet: it may still turn out to be a page scroll. */
  pending: boolean;
}

/** Pointer x inside the padding box, in layout px (also right inside a scaled ancestor). */
function xIn(box: Box, clientX: number): number {
  const rect = box.getBoundingClientRect();
  const scale = rect.width > 0 ? box.offsetWidth / rect.width : 1;
  return (clientX - rect.left) * scale - box.clientLeft;
}

/**
 * Drag and press handlers for the wipe box. The divider's place is always the pointer's x (minus the
 * grab offset), never a sum of movements, so it is still under the pointer after leaving the box.
 * The caller's own handlers in `own` run first.
 */
export function useWipeDrag(pct: number, setPct: (next: number) => void, enabled: boolean, own: HTMLAttributes<Box>) {
  const gesture = useRef<Gesture | null>(null);

  const move = (box: Box, clientX: number, offset: number) => {
    if (box.clientWidth > 0) setPct(((xIn(box, clientX) - offset) / box.clientWidth) * 100);
  };

  return {
    onPointerDown(e: PointerEvent<Box>) {
      own.onPointerDown?.(e);
      const box = e.currentTarget;
      const target = e.target as Element;
      // `contains`: React bubbles events out of portals (a menu opened from a pane) to here.
      if (!enabled || e.defaultPrevented || e.button !== 0 || !e.isPrimary || !box.contains(target)) return;
      const onHandle = target.closest("[data-wipe-handle]") !== null;
      const hit = onHandle ? null : target.closest(INTERACTIVE);
      if (hit && hit !== box && box.contains(hit)) return;
      const offset = onHandle ? xIn(box, e.clientX) - (box.clientWidth * pct) / 100 : 0;
      const pending = e.pointerType === "touch";
      gesture.current = { id: e.pointerId, offset, x: e.clientX, y: e.clientY, pending };
      if (pending) return;
      box.setPointerCapture(e.pointerId);
      if (!onHandle) move(box, e.clientX, 0);
    },
    onPointerMove(e: PointerEvent<Box>) {
      own.onPointerMove?.(e);
      const g = gesture.current;
      if (!g || g.id !== e.pointerId) return;
      if (g.pending) {
        const dx = Math.abs(e.clientX - g.x);
        if (dx < TOUCH_SLOP || dx < Math.abs(e.clientY - g.y)) return;
        g.pending = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      move(e.currentTarget, e.clientX, g.offset);
    },
    onPointerUp(e: PointerEvent<Box>) {
      own.onPointerUp?.(e);
      const g = gesture.current;
      if (!g || g.id !== e.pointerId) return;
      // A tap: the press moves the divider once the finger is known not to be scrolling.
      if (g.pending) move(e.currentTarget, e.clientX, g.offset);
      gesture.current = null;
    },
    onPointerCancel(e: PointerEvent<Box>) {
      own.onPointerCancel?.(e);
      if (gesture.current?.id === e.pointerId) gesture.current = null;
    },
    onLostPointerCapture(e: PointerEvent<Box>) {
      own.onLostPointerCapture?.(e);
      // Only the box's own capture: a touch's implicit capture on a child ends when the box takes over.
      if (e.target === e.currentTarget && gesture.current?.id === e.pointerId) gesture.current = null;
    },
    // A picture in a pane must not start the browser's own drag, which would cancel the pointer.
    onDragStart(e: DragEvent<Box>) {
      own.onDragStart?.(e);
      if (gesture.current) e.preventDefault();
    },
  };
}
