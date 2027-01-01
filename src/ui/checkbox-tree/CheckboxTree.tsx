import { forwardRef, useMemo, useRef, useState } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { Checkbox } from "../checkbox";

export interface CheckboxTreeNode {
  /** Row key AND the value onNodeToggle reports — typically a path from the data root. */
  id: string;
  name: string;
  type: "file" | "folder";
  children?: CheckboxTreeNode[];
}

export interface CheckboxTreeProps extends Omit<HTMLAttributes<HTMLUListElement>, "children"> {
  /** Root folders and files. */
  data: CheckboxTreeNode[];
  /** Ids of every currently-included FILE. Folder state is never stored —
   *  it is derived fresh from this set on every render, so it can't drift
   *  from what the rows show (the checked-set owner stays external). */
  checked: ReadonlySet<string>;
  /** Called with the toggled file or folder and its new state; add or remove the affected file ids in `checked`. */
  onNodeToggle: (node: CheckboxTreeNode, nextChecked: boolean) => void;
  /** Name of a closed folder's arrow button, given the folder name. Default "Expand {name}". */
  expandLabel?: (name: string) => string;
  /** Name of an open folder's arrow button. Default "Collapse {name}". */
  collapseLabel?: (name: string) => string;
}

type RowState = "checked" | "unchecked" | "indeterminate";

interface Row {
  node: CheckboxTreeNode;
  depth: number;
  parentId?: string;
  pos: number;
  size: number;
}

function collectFileIds(node: CheckboxTreeNode, into: string[]): string[] {
  if (node.type === "file") {
    into.push(node.id);
    return into;
  }
  for (const child of node.children ?? []) collectFileIds(child, into);
  return into;
}

function rowState(node: CheckboxTreeNode, checked: ReadonlySet<string>): RowState {
  const files = collectFileIds(node, []);
  if (files.length === 0) return "unchecked";
  const included = files.filter((id) => checked.has(id)).length;
  if (included === 0) return "unchecked";
  if (included === files.length) return "checked";
  return "indeterminate";
}

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    viewBox="0 0 8 8"
    aria-hidden="true"
    strokeWidth={1.25}
    className={cn("size-2.5 shrink-0 fill-none stroke-current text-muted transition-transform duration-[var(--duration-fast)]", open ? "rotate-90" : "rtl:rotate-180")}
  >
    <path d="M2.5 0.5l3.5 3.5-3.5 3.5" />
  </svg>
);

// Keyboard: TreeView's contract. One Tab stop; Up/Down/Home/End move between rows, Right opens a
// folder or steps into it, Left closes it or goes to the parent, Space/Enter toggle the check. The
// row (treeitem) carries the state; the arrow and checkbox inside are pointer targets only.
const CheckboxTree = forwardRef<HTMLUListElement, CheckboxTreeProps>(
  (
    { className, data, checked, onNodeToggle, expandLabel = (name) => `Expand ${name}`, collapseLabel = (name) => `Collapse ${name}`, onKeyDown, ...props },
    ref,
  ) => {
    // Expand/collapse is the only internal state; defaults to fully open.
    const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
    const [focusId, setFocusId] = useState<string>();
    const items = useRef(new Map<string, HTMLLIElement>());

    const rows = useMemo(() => {
      const out: Row[] = [];
      const walk = (nodes: CheckboxTreeNode[], depth: number, parentId?: string) => {
        nodes.forEach((node, i) => {
          out.push({ node, depth, parentId, pos: i + 1, size: nodes.length });
          if (node.children && !closed.has(node.id)) walk(node.children, depth + 1, node.id);
        });
      };
      walk(data, 0);
      return out;
    }, [data, closed]);

    const stopId = rows.some((r) => r.node.id === focusId) ? focusId : rows[0]?.node.id;
    const focusRow = (id: string | undefined) => {
      if (id !== undefined) items.current.get(id)?.focus();
    };
    const toggleOpen = (id: string) =>
      setClosed((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });

    const handleKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
      const index = rows.findIndex((r) => items.current.get(r.node.id) === e.target);
      if (index < 0) return;
      const { node, parentId } = rows[index];
      const isFolder = node.type === "folder";
      const open = isFolder && !closed.has(node.id);
      const next = rows[index + 1];
      if (e.key === "ArrowDown") focusRow(next?.node.id);
      else if (e.key === "ArrowUp") focusRow(rows[index - 1]?.node.id);
      else if (e.key === "Home") focusRow(rows[0].node.id);
      else if (e.key === "End") focusRow(rows[rows.length - 1].node.id);
      else if (e.key === "ArrowRight") {
        if (isFolder && !open) toggleOpen(node.id);
        else if (next?.parentId === node.id) focusRow(next.node.id);
      } else if (e.key === "ArrowLeft") {
        if (open) toggleOpen(node.id);
        else focusRow(parentId);
      } else if (e.key === " " || e.key === "Enter") {
        // A partly chosen folder goes to checked, as a click on its checkbox does.
        if (!e.repeat) onNodeToggle(node, rowState(node, checked) !== "checked");
      } else return;
      e.preventDefault();
    };

    // The arrow and checkbox take no focus of their own: a press on one leaves it on the row.
    const keepFocusOut = (e: React.MouseEvent) => e.preventDefault();

    return (
      <ul ref={ref} role="tree" aria-multiselectable className={cn("list-none m-0 p-0 select-none", className)} onKeyDown={handleKeyDown} {...props}>
        {rows.map(({ node, depth, pos, size }) => {
          const state = rowState(node, checked);
          const isFolder = node.type === "folder";
          const open = isFolder && !closed.has(node.id);
          return (
            <li
              key={node.id}
              ref={(el) => {
                if (el) items.current.set(node.id, el);
                else items.current.delete(node.id);
              }}
              role="treeitem"
              aria-label={node.name}
              aria-level={depth + 1}
              aria-setsize={size}
              aria-posinset={pos}
              aria-expanded={isFolder ? open : undefined}
              aria-checked={state === "indeterminate" ? "mixed" : state === "checked"}
              tabIndex={node.id === stopId ? 0 : -1}
              onFocus={() => setFocusId(node.id)}
              data-checkbox-state={state}
              className="rounded-ui-sm focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset"
            >
              <div
                className={cn(
                  "flex h-[var(--spacing-tree-row)] items-center gap-1.5 pe-2 text-sm",
                  state === "unchecked" && "opacity-55",
                )}
                style={{ paddingInlineStart: `calc(var(--grid-unit) * ${depth} + 2px)` }}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  onMouseDown={keepFocusOut}
                  onClick={
                    isFolder
                      ? () => {
                          focusRow(node.id);
                          toggleOpen(node.id);
                        }
                      : undefined
                  }
                  className={cn("flex size-4 items-center justify-center rounded-ui-sm", !isFolder && "invisible")}
                  aria-label={open ? collapseLabel(node.name) : expandLabel(node.name)}
                >
                  <ChevronIcon open={open} />
                </button>
                <Checkbox
                  checked={state === "indeterminate" ? "indeterminate" : state === "checked"}
                  tabIndex={-1}
                  aria-hidden="true"
                  onMouseDown={keepFocusOut}
                  onCheckedChange={(next) => {
                    focusRow(node.id);
                    onNodeToggle(node, next === true);
                  }}
                  aria-label={node.name}
                />
                <span className="truncate text-trim-line">{node.name}</span>
              </div>
            </li>
          );
        })}
      </ul>
    );
  },
);
CheckboxTree.displayName = "CheckboxTree";

export { CheckboxTree };
