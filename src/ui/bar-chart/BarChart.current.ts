/** Resolves BarChart's `current` to one index: a number is the index itself, a string the first
 *  category (then the first long name) that equals it. -1 = none. */
export function currentIndex(current: string | number | undefined, categories: string[], names?: string[]): number {
  if (typeof current === "number") return current;
  if (current === undefined) return -1;
  const i = categories.indexOf(current);
  return i >= 0 ? i : (names?.indexOf(current) ?? -1);
}
