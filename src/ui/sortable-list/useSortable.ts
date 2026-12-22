import { useCallback, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import type { SortableHandleProps } from "./SortableHandle";
import { useHeldOrder } from "./useHeldOrder";
import { measureRows, overIndex, clampOffset, type RowBox } from "./geometry";

interface Drag {
  key: string;
  start: number;
  startY: number;
  pointerId: number;
  /** Element holding pointer capture, released when the drag ends. */
  capEl: HTMLElement;
  boxes: RowBox[];
  over: number; // latest target index; React state only follows when it changes
}
export interface DragView {
  key: string;
  start: number;
  over: number;
  /** How far the other rows move aside: the dragged row's height plus the list's gap. */
  slot: number;
}

export interface UseSortableOptions<T> {
  items: T[];
  getKey: (item: T) => string;
  getLabel?: (item: T) => string;
  onReorder: (from: number, to: number) => unknown;
  onSortStart?: (key: string, index: number) => void;
  disabled?: boolean;
  /** Where a pointer drag may start. Default "handle". */
  dragFrom?: "handle" | "row";
}

/**
 * Behaviour of SortableList: pointer drag, keyboard pick-up/move/drop, announcements, focus.
 * Everything returned in `api` keeps its identity and reads the latest render through a ref,
 * so memoised rows never hold a stale handler.
 */
export function useSortable<T>(options: UseSortableOptions<T>) {
  const { items, getKey } = options;
  const rows = useRef(new Map<string, HTMLElement>());
  const handles = useRef(new Map<string, HTMLElement>());
  const focusKey = useRef<string | null>(null);
  const drag = useRef<Drag | null>(null);
  const origin = useRef(0);
  const holding = useRef(false);
  const [view, setView] = useState<DragView | null>(null);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  // Letting go of a held order moves rows back: keep focus on the handle that had it.
  const keepFocus = useCallback(() => {
    for (const [key, el] of handles.current) if (el === document.activeElement) focusKey.current = key;
  }, []);
  const { shown, held, hold } = useHeldOrder(items, getKey, keepFocus);

  const latest = useRef({ ...options, items: shown, pickedKey, hold });
  useLayoutEffect(() => {
    latest.current = { ...options, items: shown, pickedKey, hold };
    holding.current = held !== null;
  });

  // Keyed rows are moved (not recreated) by React, which can drop focus in some
  // browsers. Put it back on the moved item's handle once the DOM has settled.
  useLayoutEffect(() => {
    if (focusKey.current !== null) {
      handles.current.get(focusKey.current)?.focus();
      focusKey.current = null;
    }
  }, [shown]);

  const [api] = useState(() => {
    const indexOf = (key: string) => latest.current.items.findIndex((it) => latest.current.getKey(it) === key);
    const nameAt = (i: number) => (latest.current.getLabel ? latest.current.getLabel(latest.current.items[i]) : `Item ${i + 1}`);
    const where = (i: number) => `position ${i + 1} of ${latest.current.items.length}`;
    const move = (key: string, from: number, to: number) => {
      focusKey.current = key;
      holding.current = true; // at once: a second move must not be computed from the old `items`
      latest.current.hold(from, to, latest.current.onReorder);
    };
    // While a dropped order is held, `items` is still the old order: indices into what is on
    // screen would not mean the same to the app, so no new move starts until it has caught up.
    const busy = () => {
      if (holding.current) setAnnouncement("Still saving the last move.");
      return holding.current;
    };
    /** Tell the app a drag or pick-up starts, and let what it changes reach the DOM. */
    const announceStart = (key: string, i: number) => {
      const { onSortStart } = latest.current;
      if (onSortStart) flushSync(() => onSortStart(key, i));
    };
    const offset = (key: string, dy: number) => {
      const el = rows.current.get(key);
      if (el) el.style.transform = dy ? `translateY(${dy}px)` : "";
    };

    const endPointer = (commit: boolean) => {
      const d = drag.current;
      if (!d) return;
      drag.current = null;
      try { d.capEl.releasePointerCapture(d.pointerId); } catch { /* capture already gone */ }
      offset(d.key, 0);
      setView(null);
      const from = indexOf(d.key);
      const to = commit ? d.over : d.start;
      if (from >= 0 && to !== d.start && to !== from) {
        setAnnouncement(`${nameAt(from)} moved to ${where(to)}.`);
        move(d.key, from, to);
      }
    };

    /** Begin a pointer drag of the row, capturing the pointer on `capEl`. */
    const startDrag = (key: string, startY: number, pointerId: number, capEl: HTMLElement) => {
      if (busy() || indexOf(key) < 0) return;
      announceStart(key, indexOf(key));
      const start = indexOf(key);
      const cap = capEl.isConnected ? capEl : handles.current.get(key);
      if (start < 0 || !cap) return;
      const boxes = measureRows(latest.current.items.map((it) => rows.current.get(latest.current.getKey(it))));
      cap.setPointerCapture(pointerId);
      drag.current = { key, start, startY, pointerId, capEl: cap, boxes, over: start };
      const own = boxes[start];
      setView({ key, start, over: start, slot: own.height + own.gap });
    };

    const moveDrag = (pointerId: number, clientY: number) => {
      const d = drag.current;
      if (!d || d.pointerId !== pointerId) return;
      const dy = clampOffset(d.boxes, d.start, clientY - d.startY);
      offset(d.key, dy); // straight to the DOM: a move renders nothing
      const over = overIndex(d.boxes, d.start, dy);
      if (over === d.over) return;
      d.over = over;
      setView((v) => v && { ...v, over });
    };

    const onKeyDown = (key: string, e: KeyboardEvent<HTMLElement>) => {
      if (latest.current.disabled) return;
      const cur = indexOf(key);
      if (cur < 0) return;
      const picked = latest.current.pickedKey === key;
      if (e.key === "Escape") {
        if (drag.current) {
          e.preventDefault();
          endPointer(false);
        } else if (picked) {
          e.preventDefault();
          setPickedKey(null);
          if (cur !== origin.current) {
            if (busy()) return;
            move(key, cur, origin.current);
          }
          setAnnouncement(`Reorder cancelled. ${nameAt(cur)} returned to ${where(origin.current)}.`);
        }
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (picked) {
          setPickedKey(null);
          setAnnouncement(`${nameAt(cur)} dropped, ${where(cur)}.`);
        } else {
          announceStart(key, cur);
          const at = indexOf(key);
          if (at < 0) return;
          origin.current = at;
          setPickedKey(key);
          setAnnouncement(`${nameAt(at)} picked up, ${where(at)}. Arrow keys move, Space drops, Escape cancels.`);
        }
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        if (!picked && !e.altKey) return;
        e.preventDefault();
        const to = cur + (e.key === "ArrowUp" ? -1 : 1);
        if (to < 0 || to >= latest.current.items.length) {
          setAnnouncement(`${nameAt(cur)} is already ${to < 0 ? "first" : "last"}, ${where(cur)}.`);
          return;
        }
        if (busy()) return;
        setAnnouncement(`${nameAt(cur)} moved to ${where(to)}.`);
        move(key, cur, to);
      }
    };

    /** The `handleProps` bag of one row. */
    const handleProps = (key: string, label: string, picked: boolean, disabled: boolean, dragFrom: "handle" | "row"): SortableHandleProps => ({
      ref: (el) => { if (el) handles.current.set(key, el); else handles.current.delete(key); },
      "aria-label": `Reorder ${label}`,
      "aria-pressed": picked,
      "aria-roledescription": "sortable handle",
      disabled,
      style: dragFrom === "row" ? {} : { touchAction: "none" },
      visuallyHidden: dragFrom === "row",
      // In row mode the whole row starts the drag (useRowDrag); the handle is keyboard-only.
      onPointerDown: (e) => {
        if (disabled || dragFrom === "row" || e.button !== 0) return;
        startDrag(key, e.clientY, e.pointerId, e.currentTarget);
      },
      onPointerMove: (e) => moveDrag(e.pointerId, e.clientY),
      onPointerUp: () => endPointer(true),
      onPointerCancel: () => endPointer(false),
      // Capture lost without an up/cancel (e.g. element removed): leave order unchanged.
      onLostPointerCapture: () => endPointer(false),
      onBlur: () => {
        // Tabbing away drops a picked item. Deferred: the refocus after a reorder
        // blurs-then-refocuses within the same commit and must not count.
        const wasPicked = latest.current.pickedKey === key;
        setTimeout(() => {
          if (wasPicked && handles.current.get(key) !== document.activeElement) setPickedKey(null);
        }, 0);
      },
      onKeyDown: (e) => onKeyDown(key, e),
    });

    return {
      startDrag,
      moveDrag,
      endPointer,
      handleProps,
      setRow: (key: string, el: HTMLElement | null) => { if (el) rows.current.set(key, el); else rows.current.delete(key); },
    };
  });

  return { items: shown, view, pickedKey, announcement, api };
}
