import { forwardRef, useMemo, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "../table";
import { CellType } from "../cell-type";
import { isCellRevealKey } from "../cell-type/CellType.shared";
import type { CellTypeLabels, CellValueType, UrlReplacement } from "../cell-type";

export interface TreeListColumn {
  key: string;
  header: string;
  /** Typed cells render through CellType — same contract as DataTable. */
  type?: CellValueType;
  /** Text alignment of the column. Default `"start"`; `"start"` / `"end"` follow `dir`, `"left"` / `"right"` do not. */
  align?: "start" | "end" | "left" | "right" | "center";
}

export interface TreeListNode {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Values keyed by column.key; rendered through the column's type. */
  cells?: Record<string, unknown>;
  children?: TreeListNode[];
}

export const treeListVariants = cva("", {
  variants: {
    density: {
      compact: "",
      normal: "",
    },
  },
  defaultVariants: {
    density: "normal",
  },
});

export interface TreeListProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "onSelect">,
  VariantProps<typeof treeListVariants> {
  /** Value columns after the name column. */
  columns: TreeListColumn[];
  /** Root rows; each may have `children`. */
  nodes: TreeListNode[];
  /** Levels open on first render when uncontrolled; default 1. */
  defaultExpandedDepth?: number;
  /** Controlled set of open rows; update it from `onExpandedChange`. */
  expandedIds?: Set<string>;
  /** Called with the id of the row whose arrow was toggled, not the new set. */
  onExpandedChange?: (id: string) => void;
  /** Id of the highlighted row; controlled only. */
  selectedId?: string;
  /** Called with the node of the row the user picks. */
  onSelect?: (node: TreeListNode) => void;
  /** Keep the header at the top while the scroll container scrolls; default false. */
  stickyHeader?: boolean;
  /** Patterns that change how "url" and "tree" cells are displayed, not where links go. */
  replacements?: UrlReplacement[];
  /** Header of the first (tree) column. Default "Name". */
  nameHeader?: string;
  /** Words of the typed cells, in place of the English ones (see CellType `labels`). */
  cellLabels?: CellTypeLabels;
}

interface FlatRow {
  node: TreeListNode;
  depth: number;
  hasChildren: boolean;
  isLast: boolean;
  ancestorLines: boolean[];
  parentId?: string;
  pos: number;
  size: number;
}

function flatten(nodes: TreeListNode[], expanded: Set<string>, depth: number, ancestorLines: boolean[], acc: FlatRow[], parentId?: string): FlatRow[] {
  nodes.forEach((node, i) => {
    const isLast = i === nodes.length - 1;
    const hasChildren = !!node.children?.length;
    acc.push({ node, depth, hasChildren, isLast, ancestorLines, parentId, pos: i + 1, size: nodes.length });
    if (hasChildren && expanded.has(node.id)) flatten(node.children!, expanded, depth + 1, [...ancestorLines, !isLast], acc, node.id);
  });
  return acc;
}

// Tree × table hybrid (#26): rows expand like a tree, but each row carries
// typed columns rendered through CellType — the shape "a table whose rows
// can expand" that neither DataTable (flat) nor TreeView (label-only) covers.
// Expansion follows TreeView's model: controlled via expandedIds/onToggle or
// uncontrolled from defaultExpandedDepth.
//
// Keyboard (treegrid, rows only): one Tab stop — the selected row or the first, then the row last
// focused. Up/Down/Home/End move, Right expands or steps in, Left collapses or goes to the parent,
// Enter/Space do what a click does. Keys from a control inside a cell stay with that control.
const TreeList = forwardRef<HTMLDivElement, TreeListProps>(
  (
    { className, columns, nodes, density, defaultExpandedDepth = 1, expandedIds, onExpandedChange, selectedId, onSelect, stickyHeader, replacements, nameHeader = "Name", cellLabels, ...props },
    ref,
  ) => {
    const [internalExpanded, setInternalExpanded] = useState(() => {
      const set = new Set<string>();
      const walk = (list: TreeListNode[], depth: number) => {
        for (const n of list) {
          if (n.children?.length && depth < defaultExpandedDepth) {
            set.add(n.id);
            walk(n.children, depth + 1);
          }
        }
      };
      walk(nodes, 0);
      return set;
    });
    const expanded = expandedIds ?? internalExpanded;

    const toggle = (id: string) => {
      if (expandedIds) {
        onExpandedChange?.(id);
        return;
      }
      setInternalExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    };

    const rows = useMemo(() => flatten(nodes, expanded, 0, [], []), [nodes, expanded]);

    // The row last focused holds the Tab stop, until the app selects another one.
    const [focus, setFocus] = useState<{ id?: string; selectedId?: string }>({});
    const items = useRef(new Map<string, HTMLTableRowElement>());
    const shown = (id: string | undefined) => rows.some((r) => r.node.id === id);
    const stopId =
      focus.selectedId === selectedId && shown(focus.id) ? focus.id : shown(selectedId) ? selectedId : rows[0]?.node.id;
    const selectable = selectedId !== undefined || onSelect !== undefined;
    const focusRow = (id: string | undefined) => {
      if (id !== undefined) items.current.get(id)?.focus();
    };

    const activate = (node: TreeListNode) => {
      if (node.children?.length) toggle(node.id);
      onSelect?.(node);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTableRowElement>, index: number) => {
      if (e.target !== e.currentTarget || e.ctrlKey || e.altKey || e.metaKey) return;
      const { node, hasChildren, parentId } = rows[index];
      const open = hasChildren && expanded.has(node.id);
      if (e.key === "ArrowDown") focusRow(rows[index + 1]?.node.id);
      else if (e.key === "ArrowUp") focusRow(rows[index - 1]?.node.id);
      else if (e.key === "Home") focusRow(rows[0].node.id);
      else if (e.key === "End") focusRow(rows[rows.length - 1].node.id);
      else if (e.key === "ArrowRight") {
        if (hasChildren && !open) toggle(node.id);
        else if (open) focusRow(rows[index + 1]?.node.id);
      } else if (e.key === "ArrowLeft") {
        if (open) toggle(node.id);
        else focusRow(parentId);
      } else if (e.key === "Enter" || e.key === " ") {
        if (!e.repeat) activate(node);
      } else return;
      e.preventDefault();
    };

    return (
      <div ref={ref} className={cn("w-full overflow-x-auto", className)} {...props}>
        <Table role="treegrid" aria-label={props["aria-label"]} aria-labelledby={props["aria-labelledby"]}>
          <TableHeader sticky={stickyHeader}>
            <TableRow>
              <TableHead density={density}>{nameHeader}</TableHead>
              {columns.map((col) => (
                <TableHead key={col.key} density={density} align={col.align}>
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ node, depth, hasChildren, isLast, ancestorLines, pos, size }, index) => {
              const open = hasChildren && expanded.has(node.id);
              return (
                <TableRow
                  key={node.id}
                  ref={(el) => {
                    if (el) items.current.set(node.id, el);
                    else items.current.delete(node.id);
                  }}
                  aria-level={depth + 1}
                  aria-setsize={size}
                  aria-posinset={pos}
                  aria-expanded={hasChildren ? open : undefined}
                  aria-selected={selectable ? node.id === selectedId : undefined}
                  tabIndex={node.id === stopId ? 0 : -1}
                  onFocus={() => setFocus({ id: node.id, selectedId })}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onClick={(e) => {
                    if (!isCellRevealKey(e)) activate(node);
                  }}
                  // The ring is drawn inwards: the wrapper scrolls sideways and would clip an outer one.
                  className={cn(
                    "cursor-pointer focus-visible:outline-solid focus-visible:outline-[length:var(--focus-ring-width)] focus-visible:-outline-offset-2 focus-visible:outline-ring",
                    node.id === selectedId && "bg-surface-active",
                  )}
                >
                  <TableCell density={density}>
                    <span className="flex min-w-0 items-center gap-1.5">
                      {/* Indent guides mirror TreeItem's elbow geometry at a
                          smaller cost: per-ancestor vertical line + elbow. */}
                      {ancestorLines.map((line, i) => (
                        <span key={i} aria-hidden="true" className="relative w-3 shrink-0 self-stretch">
                          {line && <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border/60" />}
                        </span>
                      ))}
                      {depth > 0 && (
                        <span aria-hidden="true" className="relative w-3 shrink-0 self-stretch">
                          <span className="absolute left-1/2 top-0 w-px -translate-x-1/2 bg-border/60" style={{ height: isLast ? "50%" : "100%" }} />
                          <span className="absolute start-1/2 top-1/2 h-px w-1.5 -translate-y-1/2 bg-border/60" />
                        </span>
                      )}
                      {hasChildren ? (
                        <svg
                          viewBox="0 0 12 12"
                          aria-hidden="true"
                          className={cn(
                            "size-3 shrink-0 fill-none stroke-current text-muted transition-transform duration-[var(--duration-fast)]",
                            open ? "rotate-90" : "rtl:rotate-180",
                          )}
                        >
                          <path d="M4 2l4 4-4 4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <span className="size-3 shrink-0" />
                      )}
                      {node.icon && <span className="shrink-0 [&>svg]:size-3.5">{node.icon}</span>}
                      <span className="truncate text-sm text-trim-line">{node.label}</span>
                    </span>
                  </TableCell>
                  {columns.map((col) => (
                    <TableCell key={col.key} density={density} align={col.align}>
                      {node.cells?.[col.key] !== undefined ? (
                        <CellType type={col.type ?? "text"} value={node.cells[col.key]} replacements={replacements} labels={cellLabels} />
                      ) : null}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  },
);
TreeList.displayName = "TreeList";

export { TreeList };
