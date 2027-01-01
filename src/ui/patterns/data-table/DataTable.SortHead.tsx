import { cn } from "../../../lib/cn";
import { TableHead } from "../../table";
import type { DataTableColumn } from "./DataTable";

/** Which column a DataTable's rows are sorted by, and which way. */
export interface DataTableSort {
  key: string;
  direction: "asc" | "desc";
}

interface SortHeadProps {
  column: { key: string; header: string; align?: DataTableColumn["align"] };
  density: "compact" | "normal" | null | undefined;
  sort: DataTableSort | null | undefined;
  onSortChange: ((sort: DataTableSort) => void) | undefined;
}

// Both arrows (quiet) while the column is not sorted: the sign that it can be, with no hover needed.
function SortIcon({ direction }: { direction: DataTableSort["direction"] | undefined }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className={cn("size-icon-sm shrink-0 fill-none stroke-current", direction ? "text-fg" : "opacity-dim")}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {direction === "asc" ? (
        <path d="M6 10V2M2.5 5.5L6 2l3.5 3.5" />
      ) : direction === "desc" ? (
        <path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" />
      ) : (
        <path d="M3.5 4.5L6 2l2.5 2.5M3.5 7.5L6 10l2.5-2.5" />
      )}
    </svg>
  );
}

// The button takes over the cell's padding, so the whole header is the press area and the text sits
// where a plain header's does. The arrow follows the label; in a right-aligned column it leads, so
// the label keeps the numbers' right edge. A centred label gets a blank of the arrow's size opposite.
export function SortHead({ column, density, sort, onSortChange }: SortHeadProps) {
  const { key, header, align = "start" } = column;
  const direction = sort?.key === key ? sort.direction : undefined;
  const atEnd = align === "right" || align === "end";
  const icon = <SortIcon direction={direction} />;
  return (
    <TableHead density={density} align={align} className="p-0" aria-sort={direction && (direction === "asc" ? "ascending" : "descending")}>
      <button
        type="button"
        onClick={() => onSortChange?.({ key, direction: direction === "asc" ? "desc" : "asc" })}
        className={cn(
          "flex w-full min-w-0 cursor-pointer items-center gap-1 rounded-ui-sm hover:text-fg",
          "focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset",
          density === "compact" ? "p-2" : "p-3",
          atEnd ? "justify-end" : align === "center" ? "justify-center" : "justify-start",
          // "left" and "right" are physical: under RTL the row still runs left to right.
          (align === "left" || align === "right") && "rtl:flex-row-reverse",
        )}
      >
        {atEnd && icon}
        {align === "center" && <span aria-hidden="true" className="size-icon-sm shrink-0" />}
        <span className="min-w-0 truncate" title={header}>{header}</span>
        {!atEnd && icon}
      </button>
    </TableHead>
  );
}
