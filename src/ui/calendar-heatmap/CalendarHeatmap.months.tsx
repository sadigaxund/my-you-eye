import type { CSSProperties } from "react";
import { cn } from "../../lib/cn";

interface Mark {
  month: number;
  /** Pulled to the last column and right-aligned (the current month, when it starts in the last two weeks). */
  end: boolean;
}

/**
 * Month labels by column: the column holding the 1st. With `endLabel`, a month that starts in the last two
 * columns is right-aligned to end on the last column, and earlier labels within 3 columns of it are dropped.
 * With `startMonth`, the first column is named too unless a label sits in it or within 3 columns of it.
 */
export function monthMarks(months: ReadonlyArray<number | null>, endLabel: boolean, startMonth: number | null = null): Map<number, Mark> {
  const list: Array<{ col: number; month: number; end: boolean }> = [];
  months.forEach((m, col) => {
    if (m !== null) list.push({ col, month: m, end: false });
  });
  const weeks = months.length;
  const last = list[list.length - 1];
  if (endLabel && last && last.col > weeks - 3) {
    list.pop();
    while (list.length && weeks - 1 - list[list.length - 1].col < 3) list.pop();
    list.push({ col: weeks - 1, month: last.month, end: true });
  }
  if (startMonth !== null && (list.length === 0 || list[0].col >= 3)) list.unshift({ col: 0, month: startMonth, end: false });
  return new Map(list.map((m) => [m.col, { month: m.month, end: m.end }]));
}

export interface MonthRowProps {
  starts: number[];
  marks: Map<number, Mark>;
  fluid: boolean;
  cols: CSSProperties;
  gap: CSSProperties | undefined;
  format: (month: number) => string;
  sizeClass: string;
  below: boolean;
}

/** The month-name strip (above the grid by default, below it for `monthLabels="below"`). Decorative: every cell already carries its date. */
export function MonthRow({ starts, marks, fluid, cols, gap, format, sizeClass, below }: MonthRowProps) {
  return (
    <div aria-hidden className={cn("h-4 gap-0.5 items-end", below && "mt-1", fluid ? "grid" : "flex")} style={fluid ? { ...cols, ...gap } : gap}>
      {starts.map((s, col) => {
        const mark = marks.get(col);
        return (
          <div key={s} className={cn("relative h-4", fluid ? "min-w-0" : "w-3 shrink-0")}>
            {mark && <span className={cn("absolute whitespace-nowrap", sizeClass, "leading-none text-muted", below ? "top-0" : "bottom-0", mark.end ? "end-0" : "start-0")}>{format(mark.month)}</span>}
          </div>
        );
      })}
    </div>
  );
}
