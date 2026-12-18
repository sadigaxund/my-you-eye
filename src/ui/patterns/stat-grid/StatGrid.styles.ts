// Literal class tables for StatGrid (Tailwind only emits classes it can read, so none are interpolated).
export type StatGridColumnCount = 1 | 2 | 3 | 4 | 5 | 6;
export type StatGridBreakpoint = "base" | "sm" | "md" | "lg" | "xl";
/** Per-breakpoint column counts; a missing breakpoint inherits the one below it. */
export type StatGridColumnMap = Partial<Record<StatGridBreakpoint, StatGridColumnCount>>;
export type StatGridGap = "tight" | "inline" | "stack" | "panel" | "1" | "2" | "2.5" | "3" | "4" | "5" | "6" | "8";

export const STAT_GRID_GAP_CLASS: Record<StatGridGap, string> = {
  tight: "gap-tight", inline: "gap-inline", stack: "gap-stack", panel: "gap-panel",
  "1": "gap-1", "2": "gap-2", "2.5": "gap-2.5", "3": "gap-3", "4": "gap-4", "5": "gap-5", "6": "gap-6", "8": "gap-8",
};

const VIEWPORT: Record<StatGridBreakpoint, Record<StatGridColumnCount, string>> = {
  base: { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4", 5: "grid-cols-5", 6: "grid-cols-6" },
  sm: { 1: "sm:grid-cols-1", 2: "sm:grid-cols-2", 3: "sm:grid-cols-3", 4: "sm:grid-cols-4", 5: "sm:grid-cols-5", 6: "sm:grid-cols-6" },
  md: { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-5", 6: "md:grid-cols-6" },
  lg: { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6" },
  xl: { 1: "xl:grid-cols-1", 2: "xl:grid-cols-2", 3: "xl:grid-cols-3", 4: "xl:grid-cols-4", 5: "xl:grid-cols-5", 6: "xl:grid-cols-6" },
};

// Container-query mirror: sm/md/lg/xl = @sm (24rem) / @md (28rem) / @lg (32rem) / @xl (36rem) of an `@container` wrapper.
const CONTAINER: Record<StatGridBreakpoint, Record<StatGridColumnCount, string>> = {
  base: VIEWPORT.base,
  sm: { 1: "@sm:grid-cols-1", 2: "@sm:grid-cols-2", 3: "@sm:grid-cols-3", 4: "@sm:grid-cols-4", 5: "@sm:grid-cols-5", 6: "@sm:grid-cols-6" },
  md: { 1: "@md:grid-cols-1", 2: "@md:grid-cols-2", 3: "@md:grid-cols-3", 4: "@md:grid-cols-4", 5: "@md:grid-cols-5", 6: "@md:grid-cols-6" },
  lg: { 1: "@lg:grid-cols-1", 2: "@lg:grid-cols-2", 3: "@lg:grid-cols-3", 4: "@lg:grid-cols-4", 5: "@lg:grid-cols-5", 6: "@lg:grid-cols-6" },
  xl: { 1: "@xl:grid-cols-1", 2: "@xl:grid-cols-2", 3: "@xl:grid-cols-3", 4: "@xl:grid-cols-4", 5: "@xl:grid-cols-5", 6: "@xl:grid-cols-6" },
};

const ORDER: StatGridBreakpoint[] = ["base", "sm", "md", "lg", "xl"];

/** Class string for a per-breakpoint column map. An absent `base` stays one column. */
export function statGridMapClass(map: StatGridColumnMap, container: boolean): string {
  const table = container ? CONTAINER : VIEWPORT;
  const out: string[] = map.base ? [] : [table.base[1]];
  for (const bp of ORDER) {
    const n = map[bp];
    if (n) out.push(table[bp][n]);
  }
  return out.join(" ");
}
