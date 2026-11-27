import { forwardRef } from "react";
import type { ForwardedRef, HTMLAttributes, ReactElement, ReactNode, Ref } from "react";
import { cn } from "../../lib/cn";
import type { SortableHandleProps } from "./SortableHandle";
import { useSortable } from "./useSortable";

export interface SortableItemState {
  index: number;
  /** A pointer drag of this item is in progress. */
  dragging: boolean;
  /** Picked up via keyboard (Space). */
  picked: boolean;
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
  /** Rendered instead of the list when `items` is empty. */
  empty?: ReactNode;
}

// Row shifting while another row is dragged. No transition under reduced motion.
const SHIFT = "transition-transform duration-[var(--duration-normal)] ease-[var(--ease-standard)] motion-reduce:transition-none";

function SortableListInner<T>(
  { items, getKey, renderItem, onReorder, getLabel, label, disabled = false, empty, className, ...props }: SortableListProps<T>,
  ref: ForwardedRef<HTMLUListElement>,
) {
  const { view, pickedKey, announcement, handlePropsFor, setRow } = useSortable({ items, getKey, getLabel, onReorder, disabled });

  if (items.length === 0) {
    return <>{empty ?? <p className="text-sm text-muted">Nothing to reorder.</p>}</>;
  }

  return (
    // `relative` anchors the sr-only live region below (AGENTS.md §3a rule 5).
    <div className="relative min-w-0">
      <ul ref={ref} aria-label={label} className={cn("flex flex-col", className)} {...props}>
        {items.map((item, i) => {
          const key = getKey(item);
          const dragging = view?.key === key;
          let dy = 0;
          if (view) {
            if (dragging) dy = view.dy;
            else if (i > view.start && i <= view.over) dy = -view.slot;
            else if (i < view.start && i >= view.over) dy = view.slot;
          }
          return (
            <li
              key={key}
              ref={setRow(key)}
              data-dragging={dragging || undefined}
              className={cn("relative min-w-0", view && !dragging && SHIFT, dragging && "z-[1]")}
              style={view && dy !== 0 ? { transform: `translateY(${dy}px)` } : undefined}
            >
              {renderItem(item, { index: i, dragging, picked: pickedKey === key, handleProps: handlePropsFor(item, i) })}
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
