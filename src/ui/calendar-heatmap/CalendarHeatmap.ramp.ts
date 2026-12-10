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
