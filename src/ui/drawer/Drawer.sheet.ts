import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { addSample, recentSpeed, startSheetExit, type Sample, type SheetExit } from "./Drawer.exit";

/** Swipe-to-dismiss thresholds for the bottom sheet. */
const CLOSE_DISTANCE = 96; // px
const MIN_FLICK_DISTANCE = 24; // px
const CLOSE_VELOCITY = 0.6; // px/ms
/** Content mode: travel before the gesture is classified as a vertical drag or left alone. */
const LOCK_DISTANCE = 6; // px
/** Content mode: how much larger dy must be than |dx| to count as "mostly vertical". */
const VERTICAL_BIAS = 1.2;

/** A press here is a click / the control's own gesture, never a sheet drag. */
const NO_DRAG =
  "button, a, input, select, textarea, label, [role='button'], [role='slider'], [role='switch'], [role='checkbox'], [contenteditable]:not([contenteditable='false']), [data-no-drag]";
/** Content mode: buttons, links and labels may start a drag (the click is swallowed once locked);
 *  controls that run their own gesture or take typing stay out. */
const NO_DRAG_CONTENT =
  "input, select, textarea, [role='slider'], [role='switch'], [role='checkbox'], [contenteditable]:not([contenteditable='false']), [data-no-drag]";

/** One-shot capture-phase click guard: the click that follows a locked drag's pointerup must not
 *  press the control under the finger (pointer capture does not suppress it in every browser).
 *  Removed by the first click, or by a short timer so it can never eat a later tap. */
function swallowNextClick(): void {
  const off = () => {
    document.removeEventListener("click", eat, true);
    clearTimeout(timer);
  };
  const eat = (ev: Event) => {
    if (!ev.isTrusted) return; // the exit's programmatic close click must get through
    ev.stopPropagation();
    ev.preventDefault();
    off();
  };
  const timer = setTimeout(off, 120);
  document.addEventListener("click", eat, true);
}

export interface SheetContextValue {
  side: "left" | "right" | "bottom";
  /** Pointer handlers for drag areas (grab handle, header); undefined when swipe is off or dragArea is "content". */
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
 * Content mode only: false when something between `target` and the sheet owns the gesture,
 * i.e. a scroll container that is not at its top (it must scroll), or an element that opted
 * out of browser panning with `touch-action: none` (sliders, canvases: they run their own drag).
 */
function mayDragFrom(target: HTMLElement, sheet: HTMLElement): boolean {
  for (let n: HTMLElement | null = target; n; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (n !== sheet && cs.touchAction === "none") return false;
    const scrolls = /auto|scroll|overlay/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1;
    if (scrolls && n.scrollTop > 0) return false;
    if (n === sheet) break;
  }
  return true;
}

interface Gesture { x: number; y: number; id: number; locked: boolean; samples: Sample[] }

/**
 * Drags `contentRef`'s element down by writing `--sheet-dy` directly on the
 * DOM (no React re-render per move). On release it either runs the exit from the
 * dragged offset at the finger's speed and then calls `close` (see Drawer.exit.ts;
 * with reduced motion `close` runs at once and the CSS exit plays), or snaps back
 * with a short transition.
 *
 * `content: false` (header/handle): the gesture starts on pointer down; the handle
 * has `touch-action: none` so the browser never competes for it.
 *
 * `content: true` (anywhere in the sheet): the gesture is only a candidate on pointer
 * down. After LOCK_DISTANCE px it becomes a sheet drag if it is mostly vertical and downward;
 * otherwise it is dropped and the content behaves natively. `touch-action` cannot be changed
 * mid-gesture, so panning is left enabled and, once locked, `attach`'s non-passive
 * `touchmove` listener cancels the browser's pan (touchmove is still cancelable before the
 * browser's own scroll slop is exceeded, and a scroll container at its top has nothing to
 * scroll downward anyway).
 */
export function useSheetDrag(
  contentRef: { current: HTMLElement | null },
  close: () => void,
  content = false,
  { overlayRef, onReset }: { overlayRef?: { current: HTMLElement | null }; onReset?: () => void } = {},
) {
  const exit = useRef<SheetExit | null>(null);
  /** True while a swiped sheet is on its way out. */
  const isLeaving = useCallback(() => !!exit.current?.el.isConnected, []);
  const cancelExit = useCallback(() => exit.current?.reset(), []);
  useEffect(() => cancelExit, [cancelExit]);
  const g = useRef<Gesture | null>(null);
  const node = useRef<HTMLElement | null>(null);
  const guard = useRef((ev: TouchEvent) => {
    if (g.current?.locked && ev.cancelable) ev.preventDefault();
  });

  /** Ref callback target: installs the touchmove guard on the sheet element. */
  const attach = useCallback((el: HTMLElement | null) => {
    node.current?.removeEventListener("touchmove", guard.current);
    node.current = el;
    el?.addEventListener("touchmove", guard.current, { passive: false });
  }, []);

  const lock = (el: HTMLElement, target: HTMLElement, e: ReactPointerEvent<HTMLElement>, s: Gesture) => {
    s.locked = true;
    el.style.transition = "none";
    el.style.userSelect = "none";
    target.setPointerCapture(e.pointerId);
  };

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const el = contentRef.current;
      if (!el || e.button > 0 || isLeaving()) return;
      const target = e.target as HTMLElement;
      if (target.closest(content ? NO_DRAG_CONTENT : NO_DRAG)) return;
      const samples = [{ y: e.clientY, t: e.timeStamp }]; // event time: a busy page delivers late
      const s: Gesture = { x: e.clientX, y: e.clientY, id: e.pointerId, locked: false, samples };
      if (content) {
        if (!mayDragFrom(target, el)) return;
        g.current = s;
        return;
      }
      g.current = s;
      lock(el, e.currentTarget, e, s);
    },
    [contentRef, content, isLeaving],
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLElement>) => {
      const s = g.current;
      const el = contentRef.current;
      if (!s || !el || s.id !== e.pointerId) return;
      addSample(s.samples, e.clientY, e.timeStamp);
      const dy = e.clientY - s.y;
      if (!s.locked) {
        const dx = e.clientX - s.x;
        if (Math.hypot(dx, dy) < LOCK_DISTANCE) return;
        if (dy > 0 && dy > Math.abs(dx) * VERTICAL_BIAS) lock(el, e.currentTarget, e, s);
        else g.current = null; // horizontal or upward: the content owns this gesture
        if (!g.current) return;
      }
      el.style.setProperty("--sheet-dy", `${Math.max(0, dy)}px`);
    },
    [contentRef],
  );

  const finish = useCallback(
    (e: ReactPointerEvent<HTMLElement>, cancelled: boolean) => {
      const s = g.current;
      const el = contentRef.current;
      if (!s || s.id !== e.pointerId || !el) return;
      g.current = null;
      if (!s.locked) return;
      el.style.userSelect = "";
      const dist = e.clientY - s.y;
      addSample(s.samples, e.clientY, e.timeStamp);
      const speed = recentSpeed(s.samples);
      if (!cancelled && (dist > CLOSE_DISTANCE || (dist > MIN_FLICK_DISTANCE && speed > CLOSE_VELOCITY))) {
        el.style.transition = "";
        if (content) swallowNextClick();
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return close();
        exit.current = startSheetExit(el, overlayRef?.current ?? null, Math.max(0, dist), Math.max(0, speed), close, () => {
          exit.current = null;
          onReset?.();
        });
        return;
      }
      // Snap back.
      if (content && !cancelled) swallowNextClick();
      // Reduced motion jumps back and sends no `transitionend` to clear the inline transition.
      const jump = matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.style.transition = jump ? "" : "transform var(--duration-normal) var(--ease-out)";
      el.style.setProperty("--sheet-dy", "0px");
      if (jump) return;
      el.addEventListener("transitionend", () => (el.style.transition = ""), { once: true });
    },
    [contentRef, close, content, overlayRef, onReset],
  );

  return {
    attach,
    isLeaving,
    cancelExit,
    dragProps: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e: ReactPointerEvent<HTMLElement>) => finish(e, false),
      onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => finish(e, true),
    } satisfies NonNullable<SheetContextValue["dragProps"]>,
  };
}

type Handlers = Record<string, ((e: never) => void) | undefined>;
/** Chains the sheet's gesture handlers after a caller's handlers of the same name, so passing
 *  e.g. `onPointerDown` to DrawerContent or DrawerHeader adds to the swipe instead of replacing it. */
export function withDrag<P extends object>(drag: Handlers | undefined, props: P): P {
  if (!drag) return props;
  const out = { ...props } as Record<string, unknown>;
  const own = props as unknown as Handlers;
  for (const [k, fn] of Object.entries(drag)) {
    const user = own[k];
    out[k] = user && fn ? (e: never) => { user(e); fn(e); } : fn ?? user;
  }
  return out as P;
}
