import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, RefObject } from "react";
import { addClamped, clamp, snapToStep } from "../range-slider/RangeSlider.utils";

interface UseSeekOptions {
  min: number;
  max: number;
  step: number;
  keyStep?: number;
  pageStep?: number;
  value: number;
  /** false when the bar cannot be operated (disabled, or an empty range). */
  enabled: boolean;
  trackRef: RefObject<HTMLDivElement | null>;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
}

/**
 * Seek-bar interaction: a pointer press anywhere on the track starts a scrub. While
 * scrubbing the mark follows the pointer unsnapped (`live`); `onValueChange` hears the
 * snapped value; release commits exactly once. Keys (Arrows by `keyStep`, Page keys by `pageStep`) commit once per press.
 */
export function useSeek(o: UseSeekOptions) {
  const { min, max, step, value, enabled, trackRef } = o;
  const [live, setLive] = useState<number | null>(null);
  const [touch, setTouch] = useState(false);
  const drag = useRef<{ offset: number; last: number } | null>(null);
  const cb = useRef(o);
  cb.current = o;
  const cur = useRef(value);
  cur.current = value;

  const update = (clientX: number) => {
    const d = drag.current;
    const r = trackRef.current?.getBoundingClientRect();
    if (!d || !r || r.width === 0) return;
    const v = clamp(min + ((clientX - d.offset - r.left) / r.width) * (max - min), min, max);
    setLive(v);
    const s = snapToStep(v, min, max, step);
    if (s !== d.last) {
      d.last = s;
      cb.current.onValueChange?.(s);
    }
  };
  const end = () => {
    drag.current = null;
    setLive(null);
  };

  const trackHandlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      if (!enabled || e.button !== 0) return;
      const handle = (e.target as HTMLElement).closest<HTMLElement>('[role="slider"]');
      const hr = handle?.getBoundingClientRect();
      e.currentTarget.setPointerCapture(e.pointerId);
      (handle ?? e.currentTarget.querySelector<HTMLElement>('[role="slider"]'))?.focus({ preventScroll: true });
      drag.current = { offset: hr ? e.clientX - (hr.left + hr.width / 2) : 0, last: value };
      setTouch(e.pointerType === "touch");
      update(e.clientX);
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => update(e.clientX),
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      const d = drag.current;
      if (!d) return;
      update(e.clientX);
      end();
      cb.current.onValueCommit?.(d.last);
    },
    // A cancelled gesture (or lost capture without a release) reverts without committing.
    onPointerCancel: end,
    onLostPointerCapture: end,
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const { keyStep, pageStep } = cb.current;
    const c = cur.current;
    // Without keyStep/pageStep the keys snap onto the `step` grid as before. With either, the
    // result is the current value plus that exact delta, clamped (never re-snapped to `step`).
    const arrow = keyStep && keyStep > 0 ? keyStep : step;
    const big = pageStep && pageStep > 0 ? pageStep : Math.max(step, snapToStep((max - min) / 10, 0, max - min, step));
    const exact = !!(keyStep && keyStep > 0);
    const exactPage = !!(pageStep && pageStep > 0);
    const move = (d: number, ex: boolean) => (ex ? addClamped(c, d, min, max) : snapToStep(c + d, min, max, step));
    const target: Record<string, number> = {
      ArrowLeft: move(-arrow, exact), ArrowDown: move(-arrow, exact),
      ArrowRight: move(arrow, exact), ArrowUp: move(arrow, exact),
      PageDown: move(-big, exactPage), PageUp: move(big, exactPage), Home: min, End: max,
    };
    if (!(e.key in target)) return;
    e.preventDefault();
    const next = target[e.key];
    if (next === cur.current) return;
    cur.current = next;
    cb.current.onValueChange?.(next);
    cb.current.onValueCommit?.(next);
  };

  return { live, touch, trackHandlers, onKeyDown };
}
