import { useEffect } from "react";
import type { CSSProperties, RefObject } from "react";

/** Resting bar height as a fraction of the row: small but visible. */
export const REST = 0.15;
export const REST_STYLE: CSSProperties = { transform: `scaleY(${REST})` };
const MAX_HZ = 16000;

export const clampBars = (n: number): number => (Number.isFinite(n) ? Math.min(256, Math.max(1, Math.round(n))) : 24);
export const restBars = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Log-spaced [start, end) bin ranges, one per bar; each at least one bin wide, monotonic. */
export function binRanges(bars: number, binCount: number, sampleRate: number): Array<[number, number]> {
  const hi = Math.max(2, Math.min(binCount, Math.round((MAX_HZ / (sampleRate / 2)) * binCount)));
  const out: Array<[number, number]> = [];
  let prev = 1;
  for (let i = 0; i < bars; i++) {
    const edge = Math.round(Math.pow(hi, (i + 1) / bars));
    const start = Math.min(prev, binCount - 1);
    const end = Math.min(binCount, Math.max(edge, start + 1));
    out.push([start, end]);
    prev = end;
  }
  return out;
}

/** The imperative loop. Writes transforms on `root`'s children; never touches React state. */
export function useMeterLoop(
  rootRef: RefObject<HTMLDivElement | null>,
  source: AnalyserNode | null,
  live: boolean,
  bars: number,
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const els = Array.from(root.children) as HTMLElement[];
    const setAll = (v: number) => els.forEach((el) => (el.style.transform = `scaleY(${v})`));
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let onScreen = true;
    let raf = 0;
    let data: Uint8Array<ArrayBuffer> | null = null;
    let ranges: Array<[number, number]> = [];
    if (source && live) {
      data = new Uint8Array(source.frequencyBinCount);
      ranges = binRanges(bars, data.length, source.context.sampleRate);
    }

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!source || !data) return;
      source.getByteFrequencyData(data);
      for (let i = 0; i < els.length; i++) {
        const [a, b] = ranges[i];
        let m = 0;
        for (let k = a; k < b; k++) if (data[k] > m) m = data[k];
        els[i].style.transform = `scaleY(${REST + (1 - REST) * (m / 255)})`;
      }
    };
    const sync = () => {
      const run = !!source && live && !!data && onScreen && !document.hidden && !mq?.matches;
      if (run && !raf) raf = requestAnimationFrame(frame);
      if (!run) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        setAll(REST);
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
  }, [rootRef, source, live, bars]);
}
