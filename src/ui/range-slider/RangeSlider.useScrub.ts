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
  /** Step of the draggable marker (keys, snapping, its label). Default `step`. */
  markerStep?: number;
  onMarkerCommit?: (value: number) => void;
  /** Called once on release (same value as `onMarkerCommit`) when a press began on the bare track. */
  onSeek?: (value: number) => void;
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
  const mStep = o.markerStep ?? step;
  const [hover, setHover] = useState<{ value: number } | null>(null);
  const [dragV, setDragV] = useState<number | null>(null);
  const [kbV, setKbV] = useState<number | null>(null);
  const [touch, setTouch] = useState(false);
  const press = useRef<{ x0: number; moved: boolean; touch: boolean; offset: number; track: boolean } | null>(null);
  const dragRef = useRef<number | null>(null);
  const kbRef = useRef<number | null>(null);
  const commitRef = useRef(o.onMarkerCommit);
  commitRef.current = o.onMarkerCommit;
  const seekRef = useRef(o.onSeek);
  seekRef.current = o.onSeek;
  const settle = useSettle(300);

  const handleOn = !!markerDraggable && marker != null;
  // The label previews where a click would put the marker, so it snaps like the marker does.
  const snap = (clientX: number) => snapToStep(valueAt(clientX), min, max, handleOn ? mStep : step);
  const setDrag = (v: number | null) => { dragRef.current = v; setDragV(v); };
  // Marker drag: the handle follows the pointer unsnapped (like the thumbs), the reported value snaps.
  const [rawV, setRawV] = useState<number | null>(null);
  const dragTo = (clientX: number, offset: number) => {
    setRawV(clamp(valueAt(clientX - offset), min, max));
    setDrag(snapToStep(valueAt(clientX - offset), min, max, mStep));
  };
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
    setRawV(null);
    try { e?.currentTarget.releasePointerCapture(e.pointerId); } catch { /* capture already gone */ }
  };

  const cur = rawV ?? kbV ?? marker ?? min;
  const markerHandlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      if (disabled || e.button !== 0) return;
      e.stopPropagation(); // never a track seek
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.focus();
      const r = e.currentTarget.getBoundingClientRect();
      // Keep the grab offset so an off-centre grab never jumps.
      press.current = { x0: e.clientX, moved: false, touch: e.pointerType === "touch", offset: e.clientX - (r.left + r.width / 2), track: false };
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      const p = press.current;
      if (!p) return;
      if (!p.moved && Math.abs(e.clientX - p.x0) < DRAG_THRESHOLD) return;
      p.moved = true;
      setTouch(p.touch);
      dragTo(e.clientX, p.offset);
    },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      const p = press.current;
      if (p?.moved) dragTo(e.clientX, p.offset);
      const v = dragRef.current;
      press.current = null;
      setDrag(null);
      setRawV(null);
      if (p?.moved && v !== null) {
        // The label keeps describing the marker until the pointer moves again.
        if (hoverOn && !p.touch) setHover({ value: v });
        commitRef.current?.(v);
        if (p.track) seekRef.current?.(v);
      }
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
      const big = Math.max(mStep, snapToStep((max - min) / 10, 0, max - min, mStep));
      const delta: Record<string, number> = {
        ArrowLeft: -mStep * 5, ArrowDown: -mStep * 5, ArrowRight: mStep * 5, ArrowUp: mStep * 5,
        PageDown: -big, PageUp: big,
      };
      if (!(e.key in delta)) return;
      e.preventDefault();
      const next = snapToStep(clamp((kbRef.current ?? marker ?? min) + delta[e.key], min, max), min, max, mStep);
      setKb(next);
      settle.schedule("marker", settleKb);
    },
  };

  // A press on the bare track: the marker jumps to the pointer and the same gesture goes on as a
  // marker drag (capture moves to the handle). Returns false when there is no draggable marker.
  const pressTrack = (e: PointerEvent<HTMLDivElement>): boolean => {
    const h = e.currentTarget.querySelector<HTMLElement>("[data-marker-handle]");
    if (!handleOn || !h) return false;
    h.setPointerCapture(e.pointerId);
    h.focus({ preventScroll: true });
    const touch = e.pointerType === "touch";
    press.current = { x0: e.clientX, moved: true, touch, offset: 0, track: true };
    setTouch(touch);
    dragTo(e.clientX, 0);
    return true;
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
    handleOn,
    pressTrack,
  };
}
