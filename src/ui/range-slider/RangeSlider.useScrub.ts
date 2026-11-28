import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, RefObject } from "react";
import { clamp, snapToStep } from "./RangeSlider.utils";
import { useSettle } from "./RangeSlider.useSettle";

export interface UseScrubOptions {
  min: number;
  max: number;
  step: number;
  disabled: boolean;
  marker?: number | null;
  hoverValue?: boolean | ((value: number) => string | null);
  markerDraggable?: boolean;
  onMarkerCommit?: (value: number) => void;
  valueAt: (clientX: number) => number;
  trackRef: RefObject<HTMLDivElement | null>;
}

export interface ScrubLabel {
  value: number;
  note: string | null;
  touch: boolean;
}

const DRAG_THRESHOLD = 3; // px of travel before a press on the marker counts as a drag

/**
 * Seek affordances for RangeSlider: a hover label (mouse/pen) and a draggable,
 * keyboard-operable marker handle. All state is local; the parent only hears about
 * the final `onMarkerCommit`.
 */
export function useScrub(o: UseScrubOptions) {
  const { min, max, step, disabled, marker, hoverValue, markerDraggable, valueAt } = o;
  const [hover, setHover] = useState<{ value: number } | null>(null);
  const [dragV, setDragV] = useState<number | null>(null);
  const [kbV, setKbV] = useState<number | null>(null);
  const [touch, setTouch] = useState(false);
  const press = useRef<{ x0: number; moved: boolean; touch: boolean } | null>(null);
  const dragRef = useRef<number | null>(null);
  const kbRef = useRef<number | null>(null);
  const commitRef = useRef(o.onMarkerCommit);
  commitRef.current = o.onMarkerCommit;
  const settle = useSettle(300);

  const snap = (clientX: number) => snapToStep(valueAt(clientX), min, max, step);
  const setDrag = (v: number | null) => { dragRef.current = v; setDragV(v); };
  const setKb = (v: number | null) => { kbRef.current = v; setKbV(v); };
  const note = (v: number) => (typeof hoverValue === "function" ? hoverValue(v) : null);

  // --- hover label (track level) ---------------------------------------------------
  const hoverOn = !!hoverValue && !disabled;
  const trackHandlers = hoverOn
    ? {
        onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
          if (e.pointerType === "touch") return;
          const value = snap(e.clientX);
          setHover((h) => (h && h.value === value ? h : { value }));
        },
        onPointerLeave: () => setHover(null),
      }
    : {};

  // --- marker handle ---------------------------------------------------------------
  const settleKb = () => {
    const v = kbRef.current;
    if (v === null) return;
    setKb(null);
    commitRef.current?.(v);
  };
  const cancelPress = (e?: PointerEvent<HTMLDivElement>) => {
    press.current = null;
    setDrag(null);
    try { e?.currentTarget.releasePointerCapture(e.pointerId); } catch { /* capture already gone */ }
  };

  const cur = dragV ?? kbV ?? marker ?? min;
  const markerHandlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      if (disabled || e.button !== 0) return;
      e.stopPropagation(); // never a track seek
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.focus();
      press.current = { x0: e.clientX, moved: false, touch: e.pointerType === "touch" };
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const p = press.current;
      if (!p) return;
      if (!p.moved && Math.abs(e.clientX - p.x0) < DRAG_THRESHOLD) return;
      p.moved = true;
      setTouch(p.touch);
      setDrag(snap(e.clientX));
    },
    onPointerUp: () => {
      const p = press.current;
      const v = dragRef.current;
      press.current = null;
      setDrag(null);
      if (p?.moved && v !== null) commitRef.current?.(v);
    },
    onPointerCancel: cancelPress,
    onLostPointerCapture: () => cancelPress(),
    onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      if (e.key === "Escape") {
        if (press.current) { e.preventDefault(); cancelPress(); }
        else if (kbRef.current !== null) { e.preventDefault(); settle.cancel(); setKb(null); }
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        settle.cancel();
        const v = kbRef.current ?? marker;
        setKb(null);
        if (v != null) commitRef.current?.(v);
        return;
      }
      const big = Math.max(step, snapToStep((max - min) / 10, 0, max - min, step));
      const delta: Record<string, number> = {
        ArrowLeft: -step * 5, ArrowDown: -step * 5, ArrowRight: step * 5, ArrowUp: step * 5,
        PageDown: -big, PageUp: big,
      };
      if (!(e.key in delta)) return;
      e.preventDefault();
      const next = snapToStep(clamp((kbRef.current ?? marker ?? min) + delta[e.key], min, max), min, max, step);
      setKb(next);
      settle.schedule("marker", settleKb);
    },
  };

  const label: ScrubLabel | null =
    dragV !== null ? { value: dragV, note: note(dragV), touch } :
    hoverOn && hover ? { value: hover.value, note: note(hover.value), touch: false } : null;

  return {
    trackHandlers,
    markerHandlers,
    label,
    dragging: dragV !== null,
    markerValue: cur,
    handleOn: !!markerDraggable && marker != null,
  };
}
