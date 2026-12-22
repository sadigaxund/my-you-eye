import { memo, useCallback } from "react";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../../lib/cn";
import type { SortableItemState } from "./SortableList";
import type { useSortable } from "./useSortable";
import type { useRowDrag } from "./useRowDrag";

// Row shifting while another row is dragged. No transition under reduced motion.
const SHIFT = "transition-transform duration-[var(--duration-normal)] ease-[var(--ease-standard)] motion-reduce:transition-none";

interface ContentProps<T> {
  item: T;
  rowKey: string;
  index: number;
  dragging: boolean;
  picked: boolean;
  dropBefore: boolean;
  dropAfter: boolean;
  disabled: boolean;
  dragFrom: "handle" | "row";
  renderItem: (item: T, state: SortableItemState) => ReactNode;
  getLabel?: (item: T) => string;
  api: ReturnType<typeof useSortable<T>>["api"];
  /** New on every render of the parent (not on the list's own), so `renderItem` output is never stale. */
  parent: object;
}

function ContentInner<T>({ item, rowKey, index, dragging, picked, dropBefore, dropAfter, disabled, dragFrom, renderItem, getLabel, api }: ContentProps<T>) {
  const label = getLabel ? getLabel(item) : `Item ${index + 1}`;
  const handleProps = api.handleProps(rowKey, label, picked, disabled, dragFrom);
  return <>{renderItem(item, { index, dragging, picked, dropBefore, dropAfter, handleProps })}</>;
}
const Content = /* @__PURE__ */ memo(ContentInner) as typeof ContentInner;

export interface RowProps<T> extends ContentProps<T> {
  /** Offset of a row moved aside (`dropIndicator={false}`). The dragged row's own is written to the DOM. */
  shift: number;
  /** Another row is being dragged and this one may move aside. */
  shifting: boolean;
  dropIndicator: boolean;
  rowPropsFor: ReturnType<typeof useRowDrag>["rowPropsFor"];
}

function RowInner<T>({ shift, shifting, dropIndicator, rowPropsFor, ...content }: RowProps<T>): ReactElement {
  const { rowKey, dragging, dropBefore, dropAfter, disabled, dragFrom, api } = content;
  const ref = useCallback((el: HTMLLIElement | null) => api.setRow(rowKey, el), [api, rowKey]);
  return (
    <li
      ref={ref}
      data-dragging={dragging || undefined}
      data-drop={dropBefore ? "before" : dropAfter ? "after" : undefined}
      className={cn(
        "relative min-w-0",
        dragFrom === "row" && !disabled && "cursor-grab select-none [-webkit-touch-callout:none]",
        dragFrom === "row" && dragging && "cursor-grabbing",
        shifting && SHIFT,
        // Raised dragged row (the rendered row, so its own radius shapes the shadow).
        dragging && "z-[1] [&>*]:shadow-elevated",
        // Insertion line on the target row's edge, above the dragged row (z-[2]).
        (dropBefore || dropAfter) && dropIndicator && cn("z-[2] after:pointer-events-none after:absolute after:inset-x-0 after:h-0.5 after:rounded-full after:bg-primary after:content-['']", dropBefore ? "after:top-0 after:-translate-y-1/2" : "after:bottom-0 after:translate-y-1/2"),
      )}
      {...rowPropsFor(rowKey, dragFrom === "row", disabled)}
      // Never set for the dragged row: React then leaves the transform written during the drag alone.
      style={shift !== 0 ? { transform: `translateY(${shift}px)` } : undefined}
    >
      <Content {...content} />
    </li>
  );
}

export const Row = /* @__PURE__ */ memo(RowInner) as typeof RowInner;
