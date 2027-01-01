import { forwardRef, useRef } from "react";
import type { ForwardedRef, HTMLAttributes, ReactElement, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import type { SortableHandleProps } from "./SortableHandle";
import { Row } from "./SortableList.Row";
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
  /** Rows in their current order; controlled. */
  items: T[];
  /** Returns a stable unique key for an item. */
  getKey: (item: T) => string;
  /**
   * Draws one row. During a drag it is called only for rows whose `state` changed; every
   * render of the parent calls it for all rows again.
   */
  renderItem: (item: T, state: SortableItemState) => ReactNode;
  /**
   * Called once per move: final indices for a pointer drag, intermediate ones for the keyboard.
   * The indices refer to `items`. The new order shows at once and stays until the key order of
   * `items` changes. With no change it goes back after 3s; return a promise (a save) to hold it
   * until then instead: a rejection restores the old order at once, a resolve gives `items` another 3s to follow. The
   * list only watches the promise, so report its error yourself. While an order is held, no
   * further move can start, because `items` does not yet match what is on screen.
   */
  onReorder: (from: number, to: number) => unknown;
  /**
   * A drag (a handle press, or a row drag passing its threshold or hold) or a keyboard pick-up
   * starts. Called before the rows are measured, and what it changes is rendered first, so an
   * app can close an open editor in a row.
   */
  onSortStart?: (key: string, index: number) => void;
  /** Handle names and announcements. Default "Item N". */
  getLabel?: (item: T) => string;
  /** Accessible name of the list. */
  label: string;
  /** Turn off pointer and keyboard reordering; default false. */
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
   * (updating as the pointer moves). Rows do not shift aside, so a long list stays calm.
   * Nothing is drawn at rest. Default true; `false` slides the rows out of the way by the
   * dragged row's height instead, with no line. The dragged row is raised in both. `SortableItemState.dropBefore/dropAfter` report
   * the same position for apps that draw their own indicator.
   */
  dropIndicator?: boolean;
  /** Rendered instead of the list when `items` is empty. */
  empty?: ReactNode;
}

interface CoreProps<T> extends SortableListProps<T> {
  listRef: ForwardedRef<HTMLUListElement>;
  /** New on every render of the parent; the core's own renders keep it. */
  parent: object;
}

function SortableCore<T>(
  { items, getKey, renderItem, onReorder, onSortStart, getLabel, label, disabled = false, dragFrom = "handle", dropIndicator = true, empty, className, listRef, parent, ...props }: CoreProps<T>,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { items: shown, view, pickedKey, announcement, api } = useSortable({ items, getKey, getLabel, onReorder, onSortStart, disabled, dragFrom });
  const { rowPropsFor } = useRowDrag({ enabled: dragFrom === "row", mounted: items.length > 0, rootRef, startDrag: api.startDrag, moveDrag: api.moveDrag, endPointer: api.endPointer });

  if (items.length === 0) {
    return <>{empty ?? <p className="text-sm text-muted">Nothing to reorder.</p>}</>;
  }

  return (
    // `relative` anchors the sr-only live region below (AGENTS.md §3a rule 5).
    <div ref={rootRef} className="relative min-w-0">
      <ul ref={listRef} aria-label={label} className={cn("flex flex-col", className)} {...props}>
        {shown.map((item, i) => {
          const key = getKey(item);
          const dragging = view?.key === key;
          const target = view !== null && !dragging && view.over !== view.start && view.over === i;
          let shift = 0;
          if (view && !dragging && !dropIndicator) {
            if (i > view.start && i <= view.over) shift = -view.slot;
            else if (i < view.start && i >= view.over) shift = view.slot;
          }
          return (
            <Row<T>
              key={key}
              rowKey={key}
              item={item}
              index={i}
              dragging={dragging}
              picked={pickedKey === key}
              dropBefore={target && view.over < view.start}
              dropAfter={target && view.over > view.start}
              shift={shift}
              shifting={view !== null && !dragging && !dropIndicator}
              dropIndicator={dropIndicator}
              disabled={disabled}
              dragFrom={dragFrom}
              renderItem={renderItem}
              getLabel={getLabel}
              api={api}
              rowPropsFor={rowPropsFor}
              parent={parent}
            />
          );
        })}
      </ul>
      <span aria-live="assertive" role="status" className="sr-only">{announcement}</span>
    </div>
  );
}

// The drag state lives in the core, so this wrapper renders only when the parent does.
function SortableListInner<T>(props: SortableListProps<T>, ref: ForwardedRef<HTMLUListElement>) {
  return <SortableCore<T> {...props} listRef={ref} parent={{}} />;
}

// forwardRef erases generics; re-assert the generic call signature (ref -> the <ul>).
const SortableListBase = forwardRef(SortableListInner);
SortableListBase.displayName = "SortableList";
const SortableList = SortableListBase as <T>(props: SortableListProps<T> & { ref?: Ref<HTMLUListElement> }) => ReactElement | null;

export { SortableList };
