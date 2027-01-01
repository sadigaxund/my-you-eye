import { Fragment, memo, useRef } from "react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { ResizeHandle } from "./SplitPane.ResizeHandle";
import { resizePair, MIN_FRACTION } from "./SplitPane.fractions";

export interface SplitLeaf {
  type: "leaf";
  id: string;
  /** Opaque consumer payload handed back to renderLeaf. */
  data?: unknown;
}

export interface SplitBranch {
  type: "branch";
  id: string;
  direction: "row" | "column";
  /** Parallel fractions, one per child, summing to ~1. Children share the
   *  space LEFT OVER by the fixed-width dividers, so fractions are exact
   *  ratios rather than absolute pixels. */
  sizes: number[];
  children: SplitNode[];
}

export type SplitNode = SplitLeaf | SplitBranch;

// No ref forwarded, deliberately (AGENTS.md §2.3's domain-props exception,
// same family rationale as the charts): a tree whose root may be a consumer-
// rendered leaf has no single "the element" for a ref to land on. Size the
// pane from outside via className on branch roots / your own leaf wrapper.
export interface SplitPaneProps {
  /** Root of the pane tree: a leaf, or a row or column branch with relative `sizes`. */
  node: SplitNode;
  /**
   * Draws one pane. Give it a stable identity (`useCallback`) and a pane is not rendered again while a
   * divider moves: it is skipped as long as its leaf's `id`, `data` and `renderLeaf` are the same, so
   * content that depends on anything else must read it from context or a hook, or list it in the
   * callback's dependencies. An inline function is a new one each time and cannot be skipped.
   */
  renderLeaf: (leaf: SplitLeaf) => ReactNode;
  /** Called with a branch id and its new `sizes`; store them in `node` or nothing moves. */
  onResize: (branchId: string, sizes: number[]) => void;
  /** Called on a divider double-click; without it `onResize` gets equal sizes. */
  onEqualize?: (branchId: string) => void;
  /** Accessible name of the divider between panes `first` and `second` (1-based); default "Resize panes {first} and {second}". */
  resizeLabel?: (first: number, second: number) => string;
  /** Applied to every BRANCH root (leaves are consumer-rendered). Size the
   *  pane from outside (e.g. h-full w-full). */
  className?: string;
}

interface Ctx {
  renderLeaf: (leaf: SplitLeaf) => ReactNode;
  onResize: (branchId: string, sizes: number[]) => void;
  onEqualize?: (branchId: string) => void;
  className?: string;
  resizeLabel?: (first: number, second: number) => string;
}

// Memoised on what a pane is made of, not on the leaf object, which a tree update may recreate.
const LeafView = memo(
  function LeafView({ leaf, renderLeaf }: { leaf: SplitLeaf; renderLeaf: Ctx["renderLeaf"] }): ReactNode {
    return renderLeaf(leaf);
  },
  (a, b) => a.leaf.id === b.leaf.id && a.leaf.data === b.leaf.data && a.renderLeaf === b.renderLeaf,
);

function NodeView({ node, ctx }: { node: SplitNode; ctx: Ctx }): ReactNode {
  if (node.type === "leaf") return <LeafView leaf={node} renderLeaf={ctx.renderLeaf} />;
  return <BranchView node={node} ctx={ctx} />;
}

interface Grip {
  sizes: number[];
  /** Fraction per pointer pixel; negative when a row is mirrored (RTL). */
  perPx: number;
}

// A branch renders as nested flex row/column with a draggable divider
// between every pair of siblings (#8). Divider drags adjust the two
// adjacent fractions with both sides clamped to MIN_FRACTION; keyboard
// arrows on a handle nudge ±8/32px and double-click equalizes.
function BranchView({ node, ctx }: { node: SplitBranch; ctx: Ctx }) {
  const ref = useRef<HTMLDivElement | null>(null);
  // Sizes and scale as they were at the press: the drag delta is counted from there.
  const press = useRef<Grip | null>(null);

  const grip = (i: number): Grip | null => {
    const el = ref.current;
    if (!el) return null;
    // Children alternate pane, divider, pane: pane n is child 2n.
    const span = (n: number) => el.children[2 * n].getBoundingClientRect()[node.direction === "row" ? "width" : "height"];
    const px = span(i) + span(i + 1);
    if (px <= 0) return null;
    const mirrored = node.direction === "row" && getComputedStyle(el).direction === "rtl";
    return { sizes: node.sizes, perPx: ((node.sizes[i] + node.sizes[i + 1]) / px) * (mirrored ? -1 : 1) };
  };

  const drag = (i: number) => (deltaPx: number) => {
    // No press: a keyboard step from the sizes as they are now.
    const from = press.current ?? grip(i);
    if (!from) return;
    const next = resizePair(from.sizes, i, deltaPx * from.perPx);
    if (next) ctx.onResize(node.id, next);
  };

  return (
    <div
      ref={ref}
      data-branch-id={node.id}
      className={cn("flex min-h-0 min-w-0", node.direction === "row" ? "flex-row" : "flex-col", ctx.className)}
    >
      {node.children.map((child, i) => (
        <Fragment key={child.id}>
          {i > 0 && (
            <ResizeHandle
              direction={node.direction}
              aria-label={ctx.resizeLabel ? ctx.resizeLabel(i, i + 1) : `Resize panes ${i} and ${i + 1}`}
              onDragStart={() => {
                press.current = grip(i - 1);
              }}
              onDrag={drag(i - 1)}
              onDragEnd={() => {
                press.current = null;
              }}
              onDoubleClick={() =>
                ctx.onEqualize
                  ? ctx.onEqualize(node.id)
                  : ctx.onResize(
                      node.id,
                      node.children.map(() => 1 / node.children.length),
                    )
              }
            />
          )}
          {/* flexGrow carries the fraction; flexBasis 0 makes sibling sizes
              exact ratios of the post-divider remainder. */}
          <div
            style={{ flexGrow: Math.max(node.sizes[i], MIN_FRACTION), flexBasis: 0 }}
            className="relative flex min-h-0 min-w-0"
          >
            <NodeView node={child} ctx={ctx} />
          </div>
        </Fragment>
      ))}
    </div>
  );
}

export function SplitPane(props: SplitPaneProps) {
  return <NodeView node={props.node} ctx={props} />;
}
SplitPane.displayName = "SplitPane";
