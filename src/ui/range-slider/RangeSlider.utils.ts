/** Pure helpers for RangeSlider — no React, no DOM. */

export function clamp(v: number, lo: number, hi: number): number {
  return Math.min(Math.max(v, lo), hi);
}

/** Decimals needed to represent `step` exactly (1 -> 0, 0.25 -> 2). */
export function decimalsOf(step: number): number {
  const s = String(step);
  const dot = s.indexOf(".");
  return dot === -1 ? 0 : s.length - dot - 1;
}

/** Snap `raw` onto the `min + n*step` lattice, without float noise. */
export function snapToStep(raw: number, min: number, max: number, step: number): number {
  if (!(step > 0)) return clamp(raw, min, max);
  const snapped = min + Math.round((raw - min) / step) * step;
  return clamp(Number(snapped.toFixed(Math.max(decimalsOf(step), decimalsOf(min)))), min, max);
}

/** Position of `v` along the range as a 0..100 percentage. */
export function toPercent(v: number, min: number, max: number): number {
  return max > min ? ((clamp(v, min, max) - min) / (max - min)) * 100 : 0;
}

export type RangeValue = [number, number];

/**
 * Move thumb `i` toward `raw`, honouring the gap to the other thumb. Returns the
 * current pair unchanged when nothing moves.
 */
export function moveThumb(
  value: RangeValue,
  i: 0 | 1,
  raw: number,
  opts: { min: number; max: number; step: number; gap: number },
): RangeValue {
  const { min, max, step, gap } = opts;
  const [a, b] = value;
  const v = snapToStep(raw, min, max, step);
  if (i === 0) {
    const next = clamp(v, min, Math.max(min, b - gap));
    return next === a ? value : [next, b];
  }
  const next = clamp(v, Math.min(max, a + gap), max);
  return next === b ? value : [a, next];
}

/** `cur + delta` clamped to the range, with float noise removed (decimals of both operands). */
export function addClamped(cur: number, delta: number, min: number, max: number): number {
  const d = Math.min(Math.max(decimalsOf(cur), decimalsOf(delta)), 10);
  return clamp(Number((cur + delta).toFixed(d)), min, max);
}
