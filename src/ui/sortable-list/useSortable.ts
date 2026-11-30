import { useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { SortableHandleProps } from "./SortableHandle";

interface Drag {
  key: string;
  start: number;
  startY: number;
  pointerId: number;
  /** Element holding pointer capture, released when the drag ends. */
  capEl: HTMLElement;
  mids: number[];
  slot: number;
  over: number; // latest target index; read at release (state may not be flushed yet)
}
export interface DragView {
  key: string;
  start: number;
  over: number;
  dy: number;
  slot: number;
}

export interface UseSortableOptions<T> {
  items: T[];
  getKey: (item: T) => string;
  getLabel?: (item: T) => string;
  onReorder: (from: number, to: number) => void;
  disabled?: boolean;
  /** Where a pointer drag may start. Default "handle". */
  dragFrom?: "handle" | "row";
}

/** Index the dragged row would land on, from the pointer-shifted centre. */
function overIndex(d: Drag, dy: number): number {
  const center = d.mids[d.start] + dy;
  let over = d.start;
  d.mids.forEach((m, j) => {
    if (j > d.start && center >= m) over = Math.max(over, j);
    if (j < d.start && center <= m) over = Math.min(over, j);
  });
  return over;
}

/** Behaviour of SortableList: pointer drag, keyboard pick-up/move/drop, announcements, focus. */
export function useSortable<T>({ items, getKey, getLabel, onReorder, disabled = false, dragFrom = "handle" }: UseSortableOptions<T>) {
  const rows = useRef(new Map<string, HTMLElement>());
  const handles = useRef(new Map<string, HTMLElement>());
  const focusKey = useRef<string | null>(null);
  const drag = useRef<Drag | null>(null);
  const origin = useRef(0);
  const [view, setView] = useState<DragView | null>(null);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  // Keyed rows are moved (not recreated) by React, which can drop focus in some
  // browsers. Put it back on the moved item's handle once the DOM has settled.
  useLayoutEffect(() => {
    if (focusKey.current !== null) {
      handles.current.get(focusKey.current)?.focus();
      focusKey.current = null;
    }
  }, [items]);

  const total = items.length;
  const nameAt = (i: number) => (getLabel ? getLabel(items[i]) : `Item ${i + 1}`);
  const where = (i: number) => `position ${i + 1} of ${total}`;
  const move = (key: string, from: number, to: number) => {
    focusKey.current = key;
    onReorder(from, to);
  };

  const endPointer = (commit: boolean) => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    try { d.capEl.releasePointerCapture(d.pointerId); } catch { /* capture already gone */ }
    const over = commit ? d.over : d.start;
    setView(null);
    if (over !== d.start) {
      move(d.key, d.start, over);
      setAnnouncement(`${nameAt(d.start)} moved to ${where(over)}.`);
    }
  };

  /** Begin a pointer drag of row `i`, capturing the pointer on `capEl`. */
  const startDrag = (key: string, i: number, startY: number, pointerId: number, capEl: HTMLElement) => {
    const mids = items.map((it) => {
      const r = rows.current.get(getKey(it))?.getBoundingClientRect();
      return r ? r.top + r.height / 2 : 0;
    });
    const own = rows.current.get(key)?.getBoundingClientRect();
    const slot = total > 1 ? Math.abs(mids[total - 1] - mids[0]) / (total - 1) : (own?.height ?? 0);
    capEl.setPointerCapture(pointerId);
    drag.current = { key, start: i, startY, pointerId, capEl, mids, slot, over: i };
    setView({ key, start: i, over: i, dy: 0, slot });
  };

  const moveDrag = (key: string, pointerId: number, clientY: number) => {
    const d = drag.current;
    if (!d || d.pointerId !== pointerId) return;
    // Keep the dragged row inside the list's extent.
    const dy = Math.min(Math.max(clientY - d.startY, d.mids[0] - d.mids[d.start]), d.mids[total - 1] - d.mids[d.start]);
    d.over = overIndex(d, dy);
    setView({ key, start: d.start, over: d.over, dy, slot: d.slot });
  };

  const handlePropsFor = (item: T, i: number): SortableHandleProps => {
    const key = getKey(item);
    const picked = pickedKey === key;
    return {
      ref: (el) => { if (el) handles.current.set(key, el); else handles.current.delete(key); },
      "aria-label": `Reorder ${nameAt(i)}`,
      "aria-pressed": picked,
      "aria-roledescription": "sortable handle",
      disabled,
      style: dragFrom === "row" ? {} : { touchAction: "none" },
      visuallyHidden: dragFrom === "row",
      // In row mode the whole row starts the drag (useRowDrag); the handle is keyboard-only.
      onPointerDown: (e) => {
        if (disabled || dragFrom === "row" || e.button !== 0) return;
        startDrag(key, i, e.clientY, e.pointerId, e.currentTarget);
      },
      onPointerMove: (e) => moveDrag(key, e.pointerId, e.clientY),
      onPointerUp: () => endPointer(true),
      onPointerCancel: () => endPointer(false),
      // Capture lost without an up/cancel (e.g. element removed): leave order unchanged.
      onLostPointerCapture: () => endPointer(false),
      onBlur: () => {
        // Tabbing away drops a picked item. Deferred: the refocus after a reorder
        // blurs-then-refocuses within the same commit and must not count.
        setTimeout(() => {
          if (pickedKey === key && handles.current.get(key) !== document.activeElement) setPickedKey(null);
        }, 0);
      },
      onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
        if (disabled) return;
        const cur = items.findIndex((it) => getKey(it) === key);
        if (cur < 0) return;
        if (e.key === "Escape") {
          if (drag.current) {
            e.preventDefault();
            endPointer(false);
          } else if (picked) {
            e.preventDefault();
            setPickedKey(null);
            if (cur !== origin.current) move(key, cur, origin.current);
            setAnnouncement(`Reorder cancelled. ${nameAt(cur)} returned to ${where(origin.current)}.`);
          }
        } else if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (picked) {
            setPickedKey(null);
            setAnnouncement(`${nameAt(cur)} dropped, ${where(cur)}.`);
          } else {
            origin.current = cur;
            setPickedKey(key);
            setAnnouncement(`${nameAt(cur)} picked up, ${where(cur)}. Arrow keys move, Space drops, Escape cancels.`);
          }
        } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          if (!picked && !e.altKey) return;
          e.preventDefault();
          const to = cur + (e.key === "ArrowUp" ? -1 : 1);
          if (to < 0 || to >= total) {
            setAnnouncement(`${nameAt(cur)} is already ${to < 0 ? "first" : "last"}, ${where(cur)}.`);
            return;
          }
          move(key, cur, to);
          setAnnouncement(`${nameAt(cur)} moved to ${where(to)}.`);
        }
      },
    };
  };

  return {
    view,
    pickedKey,
    announcement,
    handlePropsFor,
    startDrag,
    moveDrag,
    endPointer,
    setRow: (key: string) => (el: HTMLElement | null) => { if (el) rows.current.set(key, el); else rows.current.delete(key); },
  };
}
