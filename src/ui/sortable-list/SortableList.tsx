import { forwardRef, useRef } from "react";
import type { ForwardedRef, HTMLAttributes, ReactElement, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import type { SortableHandleProps } from "./SortableHandle";
import { useSortable } from "./useSortable";
import { useRowDrag } from "./useRowDrag";

export interface SortableItemState {
  index: number;
  /** A pointer drag of this item is in progress. */
  dragging: boolean;
  /** Picked up via keyboard (Space). */
  picked: boolean;
  /** A pointer drag is hovering over this row and will drop BEFORE it (the line is drawn on its top edge). */
  dropBefore: boolean;
  /** A pointer drag is hovering over this row and will drop AFTER it (the line is drawn on its bottom edge). */
  dropAfter: boolean;
  /** Spread onto the element that starts a drag (use SortableHandle). */
  handleProps: SortableHandleProps;
}

export interface SortableListProps<T> extends Omit<HTMLAttributes<HTMLUListElement>, "children" | "aria-label"> {
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T, state: SortableItemState) => ReactNode;
  /** Called once per move: final indices for a pointer drag, intermediate ones for the keyboard. */
  onReorder: (from: number, to: number) => void;
  /** Handle names and announcements. Default "Item N". */
  getLabel?: (item: T) => string;
  /** Accessible name of the list. */
  label: string;
  disabled?: boolean;
  /**
   * Where a pointer drag starts. "handle" (default): the `handleProps` element only.
   * "row": anywhere on the row (mouse after a ~5px move, touch after a ~400ms hold; a quick
   * swipe still scrolls). Buttons, links, inputs, menu items and `data-no-row-drag` elements
   * never start a drag. The handle stays as a keyboard control, visually hidden until focused.
   */
  dragFrom?: "handle" | "row";
  /**
   * Show where a pointer drag will land: an accent-colour insertion line at the drop point
   * (updating as the pointer moves) and a raised dragged row. Rows do not shift aside, so a
   * long list stays calm. Nothing is drawn at rest. Default true; `false` restores the older
   * look (rows slide out of the way, no line). `SortableItemState.dropBefore/dropAfter` report
   * the same position for apps that draw their own indicator.
   */
  dropIndicator?: boolean;
  /** Rendered instead of the list when `items` is empty. */
  empty?: ReactNode;
}

// Row shifting while another row is dragged. No transition under reduced motion.
const SHIFT = "transition-transform duration-[var(--duration-normal)] ease-[var(--ease-standard)] motion-reduce:transition-none";

function SortableListInner<T>(
  { items, getKey, renderItem, onReorder, getLabel, label, disabled = false, dragFrom = "handle", dropIndicator = true, empty, className, ...props }: SortableListProps<T>,
  ref: ForwardedRef<HTMLUListElement>,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { view, pickedKey, announcement, handlePropsFor, setRow, startDrag, moveDrag, endPointer } = useSortable({ items, getKey, getLabel, onReorder, disabled, dragFrom });
  const { rowPropsFor } = useRowDrag({ enabled: dragFrom === "row", rootRef, startDrag, moveDrag, endPointer });

  if (items.length === 0) {
    return <>{empty ?? <p className="text-sm text-muted">Nothing to reorder.</p>}</>;
  }

  return (
    // `relative` anchors the sr-only live region below (AGENTS.md §3a rule 5).
    <div ref={rootRef} className="relative min-w-0">
      <ul ref={ref} aria-label={label} className={cn("flex flex-col", className)} {...props}>
        {items.map((item, i) => {
          const key = getKey(item);
          const dragging = view?.key === key;
          let dy = 0;
          const target = view !== null && !dragging && view.over !== view.start && view.over === i;
          const dropBefore = target && view.over < view.start;
          const dropAfter = target && view.over > view.start;
          if (view) {
            if (dragging) dy = view.dy;
            else if (dropIndicator) dy = 0;
            else if (i > view.start && i <= view.over) dy = -view.slot;
            else if (i < view.start && i >= view.over) dy = view.slot;
          }
          return (
            <li
              key={key}
              ref={setRow(key)}
              data-dragging={dragging || undefined}
              data-drop={dropBefore ? "before" : dropAfter ? "after" : undefined}
              className={cn(
                "relative min-w-0",
                dragFrom === "row" && !disabled && "cursor-grab select-none [-webkit-touch-callout:none]",
                dragFrom === "row" && dragging && "cursor-grabbing",
                view && !dragging && !dropIndicator && SHIFT,
                dragging && "z-[1]",
                // Raised dragged row (the rendered row, so its own radius shapes the shadow).
                dragging && dropIndicator && "[&>*]:shadow-elevated",
                // Insertion line on the target row's edge, above the dragged row (z-[2]).
                (dropBefore || dropAfter) && dropIndicator && cn("z-[2] after:pointer-events-none after:absolute after:inset-x-0 after:h-0.5 after:rounded-full after:bg-primary after:content-['']", dropBefore ? "after:top-0 after:-translate-y-1/2" : "after:bottom-0 after:translate-y-1/2"),
              )}
              {...rowPropsFor(key, i, disabled)}
              style={view && dy !== 0 ? { transform: `translateY(${dy}px)` } : undefined}
            >
              {renderItem(item, { index: i, dragging, picked: pickedKey === key, dropBefore, dropAfter, handleProps: handlePropsFor(item, i) })}
            </li>
          );
        })}
      </ul>
      <span aria-live="assertive" role="status" className="sr-only">{announcement}</span>
    </div>
  );
}

// forwardRef erases generics; re-assert the generic call signature (ref -> the <ul>).
const SortableListBase = forwardRef(SortableListInner);
SortableListBase.displayName = "SortableList";
const SortableList = SortableListBase as <T>(props: SortableListProps<T> & { ref?: Ref<HTMLUListElement> }) => ReactElement | null;

export { SortableList };
