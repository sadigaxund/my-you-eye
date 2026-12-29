// Pure axis math for RangePlot: domain, 0-1 position and ticks for linear / log scales.
import { measureTextWidth, niceTicks } from "../patterns/chart-frame";

export type RangeScale = "linear" | "log";

export interface Axis {
  lo: number;
  hi: number;
  ticks: number[];
  /** Maps a value to 0-1 along the axis, or null when it cannot be placed (e.g. <= 0 on a log axis). */
  pos: (v: number) => number | null;
}

const usable = (scale: RangeScale, v: number): boolean => Number.isFinite(v) && (scale === "linear" || v > 0);

/** 1-2-5 ticks inside [lo, hi]; plain powers of ten once the span covers 3+ decades. */
function logTicks(lo: number, hi: number): number[] {
  const decades = Math.log10(hi / lo);
  const mults = decades >= 3 ? [1] : [1, 2, 5];
  const out: number[] = [];
  for (let e = Math.floor(Math.log10(lo)); e <= Math.ceil(Math.log10(hi)); e++) {
    for (const m of mults) {
      const t = Number((m * 10 ** e).toPrecision(12));
      if (t >= lo * (1 - 1e-9) && t <= hi * (1 + 1e-9)) out.push(t);
    }
  }
  return out;
}

export function buildAxis(scale: RangeScale, values: number[], domain?: [number, number], ticks?: number[]): Axis {
  const ok = values.filter((v) => usable(scale, v));
  let lo: number;
  let hi: number;
  if (domain && usable(scale, domain[0]) && usable(scale, domain[1]) && domain[0] < domain[1]) {
    [lo, hi] = domain;
  } else if (ok.length === 0) {
    [lo, hi] = scale === "log" ? [1, 10] : [0, 1];
  } else if (scale === "log") {
    lo = 10 ** Math.floor(Math.log10(Math.min(...ok)));
    hi = 10 ** Math.ceil(Math.log10(Math.max(...ok)));
    if (hi <= lo) hi = lo * 10;
  } else {
    const t = niceTicks(Math.max(...ok), 5, Math.min(...ok, 0));
    [lo, hi] = [t[0], t[t.length - 1]];
  }
  const pos = (v: number): number | null => {
    if (!usable(scale, v)) return null;
    const f = scale === "log" ? Math.log(v / lo) / Math.log(hi / lo) : (v - lo) / (hi - lo);
    return Math.min(1, Math.max(0, f));
  };
  const list = ticks ?? (scale === "log" ? logTicks(lo, hi) : niceTicks(hi, 5, lo));
  return { lo, hi, pos, ticks: list.filter((t) => usable(scale, t) && t >= lo && t <= hi) };
}

// Literal class tables (the Tailwind scanner needs whole class names).
export const DOT_BG = {
  "chart-1": "bg-chart-1", "chart-2": "bg-chart-2", "chart-3": "bg-chart-3", "chart-4": "bg-chart-4",
  "chart-5": "bg-chart-5", "chart-6": "bg-chart-6", "chart-7": "bg-chart-7", "chart-8": "bg-chart-8",
  primary: "bg-primary", muted: "bg-muted", success: "bg-success", warning: "bg-warning", danger: "bg-danger",
} as const;
export const RING_BORDER = {
  "chart-1": "border-chart-1", "chart-2": "border-chart-2", "chart-3": "border-chart-3", "chart-4": "border-chart-4",
  "chart-5": "border-chart-5", "chart-6": "border-chart-6", "chart-7": "border-chart-7", "chart-8": "border-chart-8",
  primary: "border-primary", muted: "border-muted", success: "border-success", warning: "border-warning", danger: "border-danger",
} as const;

/** The range line at 45% of the tone (`range="soft"`). */
export const DOT_BG_SOFT = {
  "chart-1": "bg-chart-1/45", "chart-2": "bg-chart-2/45", "chart-3": "bg-chart-3/45", "chart-4": "bg-chart-4/45",
  "chart-5": "bg-chart-5/45", "chart-6": "bg-chart-6/45", "chart-7": "bg-chart-7/45", "chart-8": "bg-chart-8/45",
  primary: "bg-primary/45", muted: "bg-muted/45", success: "bg-success/45", warning: "bg-warning/45", danger: "bg-danger/45",
} as const;

export const HALO_RING = {
  "chart-1": "ring-4 ring-chart-1/20", "chart-2": "ring-4 ring-chart-2/20", "chart-3": "ring-4 ring-chart-3/20", "chart-4": "ring-4 ring-chart-4/20",
  "chart-5": "ring-4 ring-chart-5/20", "chart-6": "ring-4 ring-chart-6/20", "chart-7": "ring-4 ring-chart-7/20", "chart-8": "ring-4 ring-chart-8/20",
  primary: "ring-4 ring-primary/20", muted: "ring-4 ring-muted/20", success: "ring-4 ring-success/20", warning: "ring-4 ring-warning/20", danger: "ring-4 ring-danger/20",
} as const;

/** Drops ticks whose labels would touch (greedy from the left; the last tick always survives). */
export function thinTicks(ticks: number[], pos: (v: number) => number | null, text: (v: number) => string, trackPx: number, fontPx: number): number[] {
  if (!(trackPx > 0) || ticks.length < 3) return ticks;
  const font = `${fontPx}px Inter, system-ui, sans-serif`;
  const box = (t: number): [number, number] => {
    const w = measureTextWidth(text(t), font);
    const c = (pos(t) ?? 0) * trackPx;
    return [c - w / 2, c + w / 2];
  };
  const gap = fontPx;
  const kept: number[] = [];
  let edge = -Infinity;
  for (const t of ticks) {
    const [l, r] = box(t);
    if (l >= edge + gap) { kept.push(t); edge = r; }
  }
  const last = ticks[ticks.length - 1];
  if (kept[kept.length - 1] !== last) {
    while (kept.length > 1 && box(kept[kept.length - 1])[1] + gap > box(last)[0]) kept.pop();
    kept.push(last);
  }
  return kept;
}
