import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../lib/cn";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../../table";
import { CellType } from "../../cell-type";
import { ScrollArea } from "../../scroll-area";
import type { CellTypeLabels, CellValueType, UrlReplacement } from "../../cell-type";
import { isCellRevealKey } from "../../cell-type/CellType.shared";
import { SortHead } from "./DataTable.SortHead";
import type { DataTableSort } from "./DataTable.SortHead";

type StatusVariant = "neutral" | "success" | "warning" | "danger" | "info";

export interface DataTableColumn {
  key: string;
  header: string;
  type?: CellValueType;
  /** Text alignment of the column. Default `"start"`; `"start"` / `"end"` follow `dir`, `"left"` / `"right"` do not. */
  align?: "start" | "end" | "left" | "right" | "center";
  /** Relative width hint for table-fixed layout. Omit for equal share of remaining space. */
  width?: "xs" | "sm" | "md" | "lg" | "xl";
  badgeVariant?: "neutral" | "primary" | "success" | "warning" | "danger";
  badgeStyle?: "solid" | "soft";
  statusVariant?: StatusVariant | ((value: unknown) => StatusVariant);
  statusPulse?: boolean;
  /** Make the header a button that asks for sorting by this column (see `onSortChange`). */
  sortable?: boolean;
}

const COLUMN_WIDTH_SCALE: Record<NonNullable<DataTableColumn["width"]>, string> = {
  xs: "8%",
  sm: "12%",
  md: "18%",
  lg: "26%",
  xl: "34%",
};

export interface DataTableProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof dataTableVariants> {
  /** Column definitions in display order. */
  columns: DataTableColumn[];
  /** Row objects, each cell read by its column's `key`. */
  rows: Record<string, unknown>[];
  /** Keep the header at the top while the scroll container scrolls; default false. */
  stickyHeader?: boolean;
  /** Patterns that change how "url" and "tree" cells are displayed, not where links go. */
  replacements?: UrlReplacement[];
  /** "fixed" locks columns to width hints/equal share (default). "auto" sizes columns
   *  to content and enables horizontal scroll — use for rows with divergent content
   *  widths (e.g. a type smoke test) where fixed columns would clip legitimate content. */
  layout?: "fixed" | "auto";
  /** Stable React key for a row. Provide it whenever `rows` can be reordered,
   *  filtered, or spliced — without it rows are keyed by index, so React reuses
   *  the wrong DOM (and any cell state inside it) after the array shifts. */
  rowKey?: (row: Record<string, unknown>, index: number) => string | number;
  /** Row-level click (open-detail pattern). Clicks on interactive descendants
   *  (buttons, links, inputs) inside the row never trigger it. Keyboard users
   *  reach the same destination through focusable controls in the row — keep
   *  at least one real button/link per row when rows are clickable. */
  onRowClick?: (row: Record<string, unknown>, e: React.MouseEvent<HTMLTableRowElement>) => void;
  /** Per-row action controls rendered in a trailing cell (#25) — icon buttons,
   *  menus. Return real controls; they own their own handlers/confirm flows. */
  renderActions?: (row: Record<string, unknown>) => React.ReactNode;
  /** Column header for the actions cell. Default "Actions". */
  actionsHeader?: string;
  /** Width of the trailing actions column under layout="fixed" (any CSS width:
   *  "10%", "8rem"). Unset, the column shares the leftover space equally. */
  actionsWidth?: string;
  /** Rendered in place of rows when `rows` is empty. Opt-in: when omitted, an
   *  empty table renders the header only, as before. */
  emptyState?: ReactNode;
  /** The column and direction `rows` are sorted by. The table shows it; it never reorders rows. */
  sort?: DataTableSort | null;
  /** A sortable header was pressed: sort `rows` yourself and pass the new `sort` back. */
  onSortChange?: (sort: DataTableSort) => void;
  /** Words of the typed cells, in place of the English ones (see CellType `labels`). */
  cellLabels?: CellTypeLabels;
}

const INTERACTIVE_SELECTOR = "button,a,input,select,textarea,label,[role='button'],[role='menuitem']";

const dataTableVariants = cva("", {
  variants: {
    variant: {
      default: "",
      striped: "",
    },
    density: {
      compact: "",
      normal: "",
    },
  },
  defaultVariants: {
    variant: "default",
    density: "normal",
  },
});

const DataTable = forwardRef<HTMLDivElement, DataTableProps>(
  ({ className, columns, rows, variant, density, stickyHeader, replacements, layout = "fixed", rowKey, onRowClick, renderActions, actionsHeader = "Actions", actionsWidth, emptyState, sort, onSortChange, cellLabels, ...props }, ref) => {
    const hasActions = Boolean(renderActions);
    // `density` is intentionally NOT forwarded to Table/TableRow — that variant
    // was a no-op there (see TODO.md A2) and was removed. TableHead/TableCell
    // are the real owners of row density; it reaches them below.
    // ScrollArea (not an extra rounded/overflow-hidden wrapper) is the element
    // that should carry any rounding a consumer wants, so its own overflow-auto
    // box owns both the clip radius and the scrollbar — see ScrollArea's own
    // comment for why a separate ancestor wrapper mis-renders the corner.
    return (
      <ScrollArea ref={ref} className={cn("w-full", className)} {...props}>
        <Table
          variant={variant}
          className={layout === "fixed" ? "table-fixed" : "table-auto"}
        >
          {layout === "fixed" && (
            <colgroup>
              {columns.map((col) => (
                <col key={col.key} style={col.width ? { width: COLUMN_WIDTH_SCALE[col.width] } : undefined} />
              ))}
              {hasActions && <col style={actionsWidth ? { width: actionsWidth } : undefined} />}
            </colgroup>
          )}
          <TableHeader sticky={stickyHeader}>
            <TableRow>
              {columns.map((col) =>
                col.sortable ? (
                  <SortHead key={col.key} column={col} density={density} sort={sort} onSortChange={onSortChange} />
                ) : (
                  <TableHead key={col.key} density={density} align={col.align}>
                    {col.header}
                  </TableHead>
                ),
              )}
              {hasActions && <TableHead density={density} align="right">{actionsHeader}</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && emptyState ? (
              <TableRow>
                <TableCell
                  density={density}
                  colSpan={columns.length + (hasActions ? 1 : 0)}
                  align="center"
                >
                  {emptyState}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, i) => (
              <TableRow
                key={rowKey ? rowKey(row, i) : i}
                className={onRowClick ? "cursor-pointer" : undefined}
                onClick={
                  onRowClick
                    ? (e) => {
                        // Clicks that land on a real control inside the row
                        // belong to that control, not the row.
                        // Cut text and pictures are the exception: see isCellRevealKey.
                        const control = (e.target as HTMLElement).closest(INTERACTIVE_SELECTOR);
                        if ((control && !control.hasAttribute("data-cell-reveal")) || isCellRevealKey(e)) return;
                        onRowClick(row, e);
                      }
                    : undefined
                }
              >
                {columns.map((col) => (
                  <TableCell key={col.key} density={density} align={col.align}>
                    <CellType
                      type={col.type}
                      value={row[col.key]}
                      badgeVariant={col.badgeVariant}
                      badgeStyle={col.badgeStyle}
                      statusVariant={typeof col.statusVariant === "function" ? col.statusVariant(row[col.key]) : col.statusVariant}
                      statusPulse={col.statusPulse}
                      replacements={replacements}
                      labels={cellLabels}
                    />
                  </TableCell>
                ))}
                {hasActions && (
                  <TableCell density={density} align="right">
                    {renderActions!(row)}
                  </TableCell>
                )}
              </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </ScrollArea>
    );
  },
);
DataTable.displayName = "DataTable";

export { DataTable, dataTableVariants };
