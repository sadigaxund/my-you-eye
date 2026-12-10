import { useEffect } from "react";
import type { RefObject } from "react";

/** Resting bar height as a fraction of the row: small but visible. */
export const REST = 0.3;
/** Fill level (0-1) as a clip-path on the full-height bar: the bar is inset from the top and the
 *  corners are rounded to a pill, so both caps stay round at every height (a scaleY would squash
 *  them, a translate in a clip would cut the bottom cap). Paint-only: no layout, no React. */
export const lift = (v: number): string => `inset(${((1 - v) * 100).toFixed(1)}% 0 0 0 round 9999px)`;
/** Clamp a rest-height fraction to 0-1 (non-numbers fall back to REST). */
export const clampRest = (v: number): number => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : REST);
export type BinMapping = "log" | "linear";
/** Quiet content must not sit at the floor and loud content must not pin the ceiling. */
const CURVE = 2;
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

/** Linear [start, end) bin ranges: bar i reads exactly one bin, from bin 1 (skipping DC) upward; clamped to the last bin. */
export function linearRanges(bars: number, binCount: number): Array<[number, number]> {
  return Array.from({ length: bars }, (_, i) => {
    const bin = Math.min(binCount - 1, i + 1);
    return [bin, bin + 1] as [number, number];
  });
}

/** The imperative loop. Writes clip-paths on `root`'s children; never touches React state. */
export function useMeterLoop(
  rootRef: RefObject<HTMLDivElement | null>,
  source: AnalyserNode | null,
  live: boolean,
  bars: number,
  rest: number = REST,
  mapping: BinMapping = "log",
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // Each child is a column; its first child is the bar that is clipped.
    const els = Array.from(root.children).map((c) => c.firstElementChild as HTMLElement);
    const setAll = (v: number) => els.forEach((el) => (el.style.clipPath = lift(v)));
    const setLive = (on: boolean) => (on ? root.setAttribute("data-live", "") : root.removeAttribute("data-live"));
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let onScreen = true;
    let raf = 0;
    let data: Uint8Array<ArrayBuffer> | null = null;
    let ranges: Array<[number, number]> = [];
    if (source && live) {
      data = new Uint8Array(source.frequencyBinCount);
      ranges = mapping === "linear" ? linearRanges(bars, data.length) : binRanges(bars, data.length, source.context.sampleRate);
    }

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!source || !data) return;
      source.getByteFrequencyData(data);
      for (let i = 0; i < els.length; i++) {
        const [a, b] = ranges[i];
        let sum = 0;
        for (let k = a; k < b; k++) sum += data[k];
        const level = Math.pow(sum / (b - a) / 255, CURVE);
        els[i].style.clipPath = lift(rest + (1 - rest) * level);
      }
    };
    const sync = () => {
      const run = !!source && live && !!data && onScreen && !document.hidden && !mq?.matches;
      if (run && !raf) raf = requestAnimationFrame(frame);
      setLive(run);
      if (!run) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        setAll(rest);
      }
    };

    const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      sync();
    });
    io?.observe(root);
    document.addEventListener("visibilitychange", sync);
    mq?.addEventListener?.("change", sync);
    sync();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      mq?.removeEventListener?.("change", sync);
    };
  }, [rootRef, source, live, bars, rest, mapping]);
}
