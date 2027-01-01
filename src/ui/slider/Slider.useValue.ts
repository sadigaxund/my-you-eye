import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, KeyboardEvent, PointerEvent } from "react";
import { viewOf } from "../../lib/view-of";

export type SliderSnap = "step" | "release";

// Length of the settle glide after a `snap="release"` drag, in ms. Mirrors
// `--duration-fast`; a JS tween cannot animate a native range value via CSS.
const GLIDE_MS = 120;

/** `step` as a number; `null` for the native "any" keyword (no stepping). */
export function resolveStep(step: number | string | undefined, min: number, max: number): number | null {
  if (step === "any") return null;
  if (step != null && step !== "") return Number(step);
  return Math.max((max - min) / 500, 0.001);
}

/** Decimals a value needs so it can represent multiples of `step` exactly. */
export function stepPrecision(step: number): number {
  const [, frac = ""] = String(step).split(".");
  return Math.min(frac.length, 10);
}

/** Snap `raw` to the nearest `min + n * step`, clamped to the range. */
export function snapValue(raw: number, min: number, max: number, step: number | null): number {
  if (step == null || !(step > 0)) return Math.min(max, Math.max(min, raw));
  const snapped = min + Math.round((raw - min) / step) * step;
  const fixed = Number(snapped.toFixed(Math.max(stepPrecision(step), stepPrecision(min))));
  return Math.min(max, Math.max(min, fixed));
}

interface Options {
  value?: number | string | readonly string[];
  defaultValue?: number | string | readonly string[];
  min: number;
  max: number;
  step: number | null;
  snap: SliderSnap;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  onPointerDown?: (e: PointerEvent<HTMLInputElement>) => void;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
}

/**
 * Value bookkeeping for Slider: controlled/uncontrolled value, the optional
 * release-snapped drag, and the commit contract — `onValueCommit` fires once
 * per pointer release (if the value moved) and once per keyboard step. It is
 * driven by pointer + input events rather than the native `change` event,
 * whose timing differs between Chromium and Firefox.
 */
export function useSliderValue(o: Options) {
  const { min, max, step, snap } = o;
  const release = snap === "release" && step != null;
  const controlled = o.value !== undefined;
  const [inner, setInner] = useState(() => Number(o.defaultValue ?? min));
  const current = controlled ? Number(o.value) : inner;
  // Raw (unsnapped) knob position while dragging / gliding in release mode.
  const [draft, setDraft] = useState<number | null>(null);
  const dragging = useRef(false);
  const dirty = useRef(false);
  const reported = useRef(current);
  const rawRef = useRef(current);
  const frame = useRef(0);
  /** The window of the slider being dragged: its pointer and frames, not the main window's. */
  const view = useRef<Window & typeof globalThis>(undefined);
  const cb = useRef(o);
  cb.current = o;

  const stopGlide = useCallback(() => view.current?.cancelAnimationFrame(frame.current), []);
  useEffect(() => stopGlide, [stopGlide]);

  const commit = (v: number) => cb.current.onValueCommit?.(v);
  const report = (v: number) => {
    if (v === reported.current) return;
    reported.current = v;
    setInner(v);
    cb.current.onValueChange?.(v);
  };

  const glideTo = (from: number, to: number) => {
    const win = view.current ?? window;
    const reduce = win.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || from === to) { setDraft(null); return; }
    const t0 = win.performance.now(); // each window's frames run on its own clock
    const tick = (now: number) => {
      // `now` is the frame's own time, which can lie before `t0`: never draw behind the start.
      const t = Math.min(1, Math.max(0, (now - t0) / GLIDE_MS));
      setDraft(from + (to - from) * (1 - (1 - t) * (1 - t)));
      if (t < 1) frame.current = win.requestAnimationFrame(tick);
      else setDraft(null);
    };
    frame.current = win.requestAnimationFrame(tick);
  };

  const endDrag = () => {
    view.current?.removeEventListener("pointerup", endDrag);
    view.current?.removeEventListener("pointercancel", endDrag);
    if (!dragging.current) return;
    dragging.current = false;
    if (!dirty.current) { setDraft(null); return; }
    if (release) glideTo(rawRef.current, reported.current);
    commit(release ? reported.current : rawRef.current);
  };

  const onPointerDown = (e: PointerEvent<HTMLInputElement>) => {
    o.onPointerDown?.(e);
    if (e.button !== 0) return;
    stopGlide();
    dragging.current = true;
    dirty.current = false;
    reported.current = current;
    rawRef.current = draft ?? current;
    view.current = viewOf(e.currentTarget);
    view.current.addEventListener("pointerup", endDrag);
    view.current.addEventListener("pointercancel", endDrag);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = Number(e.target.value);
    rawRef.current = raw;
    o.onChange?.(e);
    if (release) {
      setDraft(raw);
      report(snapValue(raw, min, max, step));
    } else {
      reported.current = raw;
      setInner(raw);
      o.onValueChange?.(raw);
    }
    if (dragging.current) { dirty.current = true; return; }
    // Not a pointer drag (assistive tech, native keyboard step): commit now.
    if (release) setDraft(null);
    commit(release ? reported.current : raw);
  };

  // Release mode runs the native input at step="any", so the browser's own
  // keyboard stepping is replaced with the real step here.
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    o.onKeyDown?.(e);
    if (!release || e.defaultPrevented || step == null) return;
    const big = step * 10;
    const delta: Record<string, number> = {
      ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big,
    };
    let next: number;
    if (e.key === "Home") next = min;
    else if (e.key === "End") next = max;
    else if (e.key in delta) next = snapValue(current + delta[e.key], min, max, step);
    else return;
    e.preventDefault();
    stopGlide();
    setDraft(null);
    if (next === current) return;
    reported.current = next;
    setInner(next);
    cb.current.onValueChange?.(next);
    commit(next);
  };

  /** Set the value programmatically (reset): reports and commits it once. */
  const setValue = (v: number) => {
    stopGlide();
    setDraft(null);
    reported.current = v;
    setInner(v);
    cb.current.onValueChange?.(v);
    commit(v);
  };

  return {
    release,
    current,
    // What the native input shows. Controlled: the caller's value (draft wins
    // mid-drag in release mode). Uncontrolled step mode leaves the input alone.
    inputValue: release ? (draft ?? current) : controlled ? o.value : undefined,
    handlers: { onChange, onPointerDown, onKeyDown },
    setValue,
  };
}

/**
 * How many decimals to show for a given step. The fine default step above
 * makes the raw value a long float (`33.400000000000006`) — displaying
 * `String(value)` printed all of it, which both read as noise and pushed
 * the readout past the right edge of the row. The displayed precision is
 * derived from the step, so an explicit `step={1}` still reads "42", while
 * the derived fine step rounds to something a human can take in.
 *
 * This is display only: the input's own `value`/`step` are untouched, so
 * dragging stays as smooth as the step allows and the value a caller
 * receives in `onChange` is unchanged.
 */
export function decimalsForStep(step: number): number {
  if (step < 0.001) return stepPrecision(step);
  if (step >= 1) return 0;
  if (step >= 0.1) return 1;
  if (step >= 0.01) return 2;
  return 3;
}
