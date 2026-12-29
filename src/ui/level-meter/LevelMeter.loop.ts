import { useEffect, useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import { viewOf } from "../../lib/view-of";

/** Resting bar height as a fraction of the row: small but visible. */
export const REST = 0.3;
/** Fill level (0-1) as a clip-path on the full-height bar: the bar is inset from the top and the
 *  corners are rounded to a pill, so both caps stay round at every height (a scaleY would squash
 *  them, a translate in a clip would cut the bottom cap). Paint-only: no layout, no React. */
export const lift = (v: number): string => `inset(${((1 - v) * 100).toFixed(1)}% 0 0 0 round 9999px)`;
/** Clamp a rest-height fraction to 0-1 (non-numbers fall back to REST). */
export const clampRest = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : REST);
export type BinMapping = "log" | "linear";
/** Default exponent: quiet content must not sit at the floor and loud content must not pin the ceiling. */
export const CURVE = 2;
/** Frames (~1s at 60 fps) a live meter keeps asking a getter / ref for an analyser that does not exist yet. */
const GRACE_FRAMES = 60;
const MIN_HZ = 50;
const MAX_HZ = 16000;

export const clampBars = (n: number): number => (Number.isFinite(n) ? Math.min(256, Math.max(1, Math.round(n))) : 24);
export const restBars = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Log-spaced [start, end) bin ranges (MIN_HZ..MAX_HZ), one per bar; each at least one bin wide, monotonic. */
export function binRanges(bars: number, binCount: number, sampleRate: number): Array<[number, number]> {
  const nyq = sampleRate / 2;
  const lo = Math.max(1, Math.round((MIN_HZ / nyq) * binCount));
  const hi = Math.max(lo + 1, Math.min(binCount, Math.round((MAX_HZ / nyq) * binCount)));
  const out: Array<[number, number]> = [];
  let prev = lo;
  for (let i = 0; i < bars; i++) {
    const edge = Math.round(lo * Math.pow(hi / lo, (i + 1) / bars));
    const start = Math.min(prev, binCount - 1);
    const end = Math.min(binCount, Math.max(edge, start + 1));
    out.push([start, end]);
    prev = end;
  }
  return out;
}

/** Linear [start, end) bin ranges: bar i reads exactly one bin, from `startBin` (default 1, skipping DC) upward; clamped to the last bin. */
export function linearRanges(bars: number, binCount: number, startBin: number = 1): Array<[number, number]> {
  return Array.from({ length: bars }, (_, i) => {
    const bin = Math.min(binCount - 1, startBin + i);
    return [bin, bin + 1] as [number, number];
  });
}

/** What `source` accepts: the node, or a getter / ref read when `live` turns on (and again while it is still null). */
export type MeterSource = AnalyserNode | null | undefined | (() => AnalyserNode | null | undefined) | { readonly current: AnalyserNode | null | undefined };
const isLazy = (s: MeterSource): s is Exclude<MeterSource, AnalyserNode | null | undefined> => typeof s === "function" || (!!s && !("frequencyBinCount" in s));
const readSource = (s: MeterSource): AnalyserNode | null => (isLazy(s) ? (typeof s === "function" ? s() : s.current) : s) ?? null;

/** How the level maps to a bar: exponent, gain, FFT start bin (linear mapping), how the rest height combines, real bar boxes or clipped pills. */
export interface MeterShape {
  rest: number;
  mapping: BinMapping;
  curve: number;
  gain: number;
  startBin: number;
  /** "lift": rest + (1 - rest) * level (default). "floor": max(rest, level). */
  restMode: "lift" | "floor";
  /** Real bar boxes sized with `height` (for a corner radius); false = clip-path pills. */
  boxes: boolean;
}

/** The imperative loop. Writes clip-paths (or heights) on `root`'s children; never touches React state. */
export function useMeterLoop(rootRef: RefObject<HTMLDivElement | null>, source: MeterSource, live: boolean, bars: number, shape: MeterShape): void {
  const { rest, mapping, curve, gain, startBin, restMode, boxes } = shape;
  // A getter or ref is read through this ref, so an inline `() => ...` (new identity each render) never restarts the loop.
  const latest = useRef(source);
  useLayoutEffect(() => {
    latest.current = source;
  });
  const node = isLazy(source) ? null : (source ?? null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // Each child is a column; its first child is the bar that is clipped / resized.
    const els = Array.from(root.children).map((c) => c.firstElementChild as HTMLElement);
    const draw = (v: number) => {
      const f = Math.min(1, Math.max(0, v));
      els.forEach((el) => (boxes ? (el.style.height = `${(f * 100).toFixed(2)}%`) : (el.style.clipPath = lift(f))));
    };
    const setLive = (on: boolean) => (on ? root.setAttribute("data-live", "") : root.removeAttribute("data-live"));
    const view = viewOf(root);
    const doc = root.ownerDocument;
    const mq = view.matchMedia?.("(prefers-reduced-motion: reduce)");
    let onScreen = true;
    let raf = 0;
    let src: AnalyserNode | null = null;
    let data: Uint8Array<ArrayBuffer> | null = null;
    let ranges: Array<[number, number]> = [];
    // The analyser is often created a moment after `live` turns on. A getter / ref that still gives null is asked
    // again once per frame for GRACE_FRAMES (about a second), then left alone until `live` or `source` changes:
    // bounded cost, no permanent polling.
    let grace = 0;
    const attach = (): boolean => {
      src = live ? (node ?? readSource(latest.current)) : null;
      if (!src) return false;
      data = new Uint8Array(src.frequencyBinCount);
      ranges = mapping === "linear" ? linearRanges(bars, data.length, startBin) : binRanges(bars, data.length, src.context.sampleRate);
      return true;
    };
    if (live && !attach()) grace = GRACE_FRAMES;

    const frame = () => {
      raf = view.requestAnimationFrame(frame);
      if (!src || !data) {
        if (attach()) sync();
        else if (--grace <= 0) sync();
        return;
      }
      src.getByteFrequencyData(data);
      for (let i = 0; i < els.length; i++) {
        const [a, b] = ranges[i];
        let sum = 0;
        for (let k = a; k < b; k++) sum += data[k];
        const level = Math.pow(Math.min(1, (sum / (b - a) / 255) * gain), curve);
        const v = restMode === "floor" ? Math.max(rest, level) : rest + (1 - rest) * level;
        if (boxes) els[i].style.height = `${(Math.min(1, v) * 100).toFixed(2)}%`;
        else els[i].style.clipPath = lift(v);
      }
    };
    function sync() {
      const run = live && onScreen && !doc.hidden && !mq?.matches && (!!src || grace > 0);
      if (run && !raf) raf = view.requestAnimationFrame(frame);
      setLive(run && !!src);
      if (!run) {
        if (raf) view.cancelAnimationFrame(raf);
        raf = 0;
        draw(rest);
      }
    }

    const io = typeof view.IntersectionObserver === "undefined" ? null : new view.IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    });
    io?.observe(root);
    doc.addEventListener("visibilitychange", sync);
    mq?.addEventListener?.("change", sync);
    sync();
    return () => {
      if (raf) view.cancelAnimationFrame(raf);
      io?.disconnect();
      doc.removeEventListener("visibilitychange", sync);
      mq?.removeEventListener?.("change", sync);
    };
  }, [rootRef, node, live, bars, rest, mapping, curve, gain, startBin, restMode, boxes]);
}
