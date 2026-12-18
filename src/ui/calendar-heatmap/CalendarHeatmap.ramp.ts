// Intensity = the primary colour at rising opacity, so the top level is always the strongest
// against the surface in light AND dark, in every theme (a lightness ramp inverts its contrast
// in dark). Literal classes so the Tailwind scanner sees each one. Key = number of steps
// (the empty level is drawn separately).
export const RAMPS: Record<number, string[]> = {
  1: ["bg-primary"],
  2: ["bg-primary/45", "bg-primary"],
  3: ["bg-primary/35", "bg-primary/65", "bg-primary"],
  4: ["bg-primary/30", "bg-primary/50", "bg-primary/75", "bg-primary"],
  5: ["bg-primary/25", "bg-primary/40", "bg-primary/55", "bg-primary/75", "bg-primary"],
  6: ["bg-primary/20", "bg-primary/35", "bg-primary/50", "bg-primary/65", "bg-primary/80", "bg-primary"],
  7: ["bg-primary/20", "bg-primary/30", "bg-primary/45", "bg-primary/60", "bg-primary/75", "bg-primary/90", "bg-primary"],
};

/** Weekday labels: "alternate" every other row (default), "all", "none", or the weekdays to name (0 = Sunday). */
export type WeekdayLabels = "alternate" | "all" | "none" | ReadonlyArray<number>;

export function showsWeekday(mode: WeekdayLabels, row: number, first: number): boolean {
  if (mode === "all") return true;
  if (mode === "none") return false;
  if (mode === "alternate") return (row + first) % 2 === 1;
  return mode.includes((row + first) % 7);
}

export type CalendarHeatmapLabelSize = "xs" | "2xs";
export type CalendarHeatmapCellRadius = "cell" | "none" | "sm" | "md" | "full";

// Literal classes so the scanner sees each one. "2xs" is the 11px label step (`--text-calendar-heatmap-sm`; the `length:` hint keeps tailwind-merge from filing it as a colour).
export const LABEL_SIZE: Record<CalendarHeatmapLabelSize, string> = { xs: "text-xs", "2xs": "text-[length:var(--text-calendar-heatmap-sm)]" };
// The legend swatch follows the label: 12px at "xs" (the cell size), 10px at "2xs".
export const SWATCH_SIZE: Record<CalendarHeatmapLabelSize, string> = { xs: "size-3", "2xs": "size-2.5" };
// Weekday-name column width incl. its 4px end padding: 36px at 12px text, 32px at 11px.
export const LABEL_COL: Record<CalendarHeatmapLabelSize, string> = { xs: "w-9", "2xs": "w-8" };
export const CELL_RADIUS: Record<CalendarHeatmapCellRadius, string> = { cell: "rounded-cell", none: "rounded-none", sm: "rounded-ui-sm", md: "rounded-ui", full: "rounded-full" };

/** Colour steps INCLUDING the empty one, and the explicit opacities when `levels` is an array (clamped 0-1; first = empty step). */
export function resolveLevels(levels: number | ReadonlyArray<number>): { steps: number; opacities: number[] | null } {
  if (typeof levels === "number") return { steps: Math.min(8, Math.max(2, Number.isFinite(levels) ? Math.round(levels) : 5)) - 1, opacities: null };
  const o = levels.slice(0, 8).map((v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0));
  while (o.length < 2) o.push(1);
  return { steps: o.length - 1, opacities: o };
}

/** The primary colour at `opacity` (dynamic value, so an inline colour-mix of the token rather than a class). */
export const primaryAt = (opacity: number): string => `color-mix(in oklab, var(--color-primary) ${Math.round(opacity * 1000) / 10}%, transparent)`;
