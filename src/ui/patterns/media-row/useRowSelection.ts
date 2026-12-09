import { useCallback, useEffect, useRef } from "react";
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";

/** Touch: how long a finger must rest on a row before it starts selecting. */
export const ROW_SELECT_HOLD_MS = 500;
/** Touch: movement before the hold completes means "scroll", not "select". */
export const ROW_SELECT_TOUCH_SLOP = 8;
/** The click that ends a long-press / drag-pick is swallowed for this long. */
const SWALLOW_MS = 400;

export interface UseRowSelectionOptions {
  /** Row ids in display order (ranges are taken along it). */
  ids: readonly string[];
  selected: ReadonlySet<string>;
  /** The whole next selection. Selection bookkeeping only: nothing else is stored by the hook. */
  onSelectedChange: (next: Set<string>) => void;
  /** Touch hold before selecting starts. Default 500ms (SortableList's row drag arms at 400ms; see below). */
  holdMs?: number;
}

/** Props to spread on one `MediaRow` (`{...rowProps(id)}`). */
export interface RowSelectionRowProps {
  selectable: boolean;
  selecting: boolean;
  selected: boolean;
  onSelectedChange: (selected: boolean, event: MouseEvent<HTMLElement>) => void;
  className: string;
  "data-selection-id": string;
  onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  onClickCapture: (e: MouseEvent<HTMLElement>) => void;
  onContextMenu: (e: MouseEvent<HTMLElement>) => void;
}

export interface RowSelection {
  /** At least one row is picked: the list is in selection mode. Picking the last one off ends it. */
  selecting: boolean;
  count: number;
  total: number;
  allSelected: boolean;
  rowProps: (id: string) => RowSelectionRowProps;
  /** Spread on the list wrapper (`{...listProps}`): Esc clears the selection and the pick drag can stop the page scrolling. */
  listProps: { ref: (el: HTMLElement | null) => void; onKeyDown: (e: KeyboardEvent<HTMLElement>) => void };
  clear: () => void;
  selectAll: () => void;
}

const ROW = "[data-selection-id]";
const rangeOf = (ids: readonly string[], a: string, b: string): string[] => {
  const i = ids.indexOf(a);
  const j = ids.indexOf(b);
  if (i < 0 || j < 0) return [b];
  return ids.slice(Math.min(i, j), Math.max(i, j) + 1);
};

/**
 * Gestures for a selectable `MediaRow` list. Spread `rowProps(id)` on each row and `listProps` on
 * the wrapper:
 *
 * - click / tap while selecting toggles (MediaRow does this itself); the checkbox on a row's cover
 *   starts selecting with the mouse;
 * - Shift+click picks the range from the last toggled row; Ctrl/Cmd+click toggles a row, and starts
 *   selecting even when nothing is picked yet (the click is swallowed, `onSelect` does not fire);
 * - touch: hold a row ~500ms to pick it, keep the finger down and drag over other rows to pick the
 *   range from the held row. The page does not scroll during that pick drag (non-passive
 *   `touchmove`, armed only once the hold completed); a quick swipe still scrolls;
 * - Esc (focus in the list) clears.
 *
 * With `SortableList dragFrom="row"`: both use a touch hold. Row drag arms at 400ms and wins when
 * the finger moves after that; a hold that stays still until 500ms starts selecting instead (the
 * row-drag press then never became a drag). While selecting, pass `disabled={selecting}` to the
 * SortableList so rows are not reordered by accident; its handle stays the way to reorder otherwise.
 */
export function useRowSelection({ ids, selected, onSelectedChange, holdMs = ROW_SELECT_HOLD_MS }: UseRowSelectionOptions): RowSelection {
  const latest = useRef({ ids, selected, onSelectedChange });
  latest.current = { ids, selected, onSelectedChange };
  const anchor = useRef<string | null>(null);
  const press = useRef<{ phase: "idle" | "pending" | "picking"; id: number; x: number; y: number; from: string; base: Set<string>; timer: number; swallowUntil: number; cleanup: () => void }>({
    phase: "idle", id: -1, x: 0, y: 0, from: "", base: new Set(), timer: 0, swallowUntil: 0, cleanup: () => {},
  });
  useEffect(() => () => press.current.cleanup(), []);
  const listEl = useRef<HTMLElement | null>(null);
  const block = useCallback((ev: TouchEvent) => { if (press.current.phase === "picking" && ev.cancelable) ev.preventDefault(); }, []);

  const set = (next: Set<string>) => latest.current.onSelectedChange(next);

  const toggle = (id: string, on: boolean, e: MouseEvent<HTMLElement>) => {
    const { ids: all, selected: cur } = latest.current;
    const next = new Set(cur);
    if (e.shiftKey && anchor.current && all.includes(anchor.current)) {
      for (const k of rangeOf(all, anchor.current, id)) next.add(k);
    } else {
      if (on) next.add(id);
      else next.delete(id);
      anchor.current = id;
    }
    set(next);
  };

  const rowProps = (id: string): RowSelectionRowProps => ({
    selectable: true,
    selecting: selected.size > 0,
    selected: selected.has(id),
    onSelectedChange: (on, e) => toggle(id, on, e),
    className: "select-none [-webkit-touch-callout:none]",
    "data-selection-id": id,
    onClickCapture: (e) => {
      const p = press.current;
      if (performance.now() < p.swallowUntil) {
        p.swallowUntil = 0;
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      // Modifier-click on a row's main area starts (or extends) selecting; plain clicks keep their meaning.
      if (latest.current.selected.size === 0 && (e.ctrlKey || e.metaKey || e.shiftKey) && (e.target as Element).closest("[data-row-main]")) {
        e.stopPropagation();
        e.preventDefault();
        toggle(id, true, e);
      }
    },
    onContextMenu: (e) => {
      if (press.current.phase !== "idle") e.preventDefault(); // a touch hold must not open the native menu
    },
    onPointerDown: (e) => {
      const p = press.current;
      if (e.pointerType !== "touch" || e.button !== 0 || p.phase !== "idle") return;
      const hit = (e.target as Element).closest('button, a, input, select, textarea, [role="button"], [role="menuitem"], [data-no-row-select]');
      if (hit && hit.closest(ROW) === e.currentTarget && !hit.hasAttribute("data-row-main")) return;
      Object.assign(p, { phase: "pending", id: e.pointerId, x: e.clientX, y: e.clientY, from: id });
      const stop = () => {
        window.clearTimeout(p.timer);
        p.phase = "idle";
        p.cleanup = () => {};
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onEnd);
        window.removeEventListener("pointercancel", onEnd);
      };
      const onMove = (ev: globalThis.PointerEvent) => {
        if (ev.pointerId !== p.id) return;
        if (p.phase === "pending") {
          if (Math.hypot(ev.clientX - p.x, ev.clientY - p.y) > ROW_SELECT_TOUCH_SLOP) stop(); // a swipe: scroll
          return;
        }
        const over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>(ROW)?.dataset.selectionId;
        if (!over) return;
        const next = new Set(p.base);
        for (const k of rangeOf(latest.current.ids, p.from, over)) next.add(k);
        set(next);
      };
      const onEnd = (ev: globalThis.PointerEvent) => {
        if (ev.pointerId !== p.id) return;
        const picked = p.phase === "picking";
        stop();
        if (picked) p.swallowUntil = performance.now() + SWALLOW_MS;
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onEnd);
      window.addEventListener("pointercancel", onEnd);
      p.cleanup = stop;
      p.timer = window.setTimeout(() => {
        if (p.phase !== "pending") return;
        p.phase = "picking";
        p.base = new Set(latest.current.selected).add(p.from);
        anchor.current = p.from;
        set(new Set(p.base));
        navigator.vibrate?.(10);
      }, holdMs);
    },
  });

  // The list element carries ONE non-passive touchmove listener (registered up front: the browser decides
  // at touchstart whether a touchmove may be cancelled). It cancels only while a pick drag is live.
  const listRef = useCallback((el: HTMLElement | null) => {
    listEl.current?.removeEventListener("touchmove", block);
    listEl.current = el;
    el?.addEventListener("touchmove", block, { passive: false });
  }, []);

  const clear = useCallback(() => latest.current.onSelectedChange(new Set()), []);
  const selectAll = useCallback(() => latest.current.onSelectedChange(new Set(latest.current.ids)), []);
  const listProps = {
    ref: listRef,
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.key === "Escape" && latest.current.selected.size > 0 && !e.defaultPrevented) clear();
    },
  };

  return {
    selecting: selected.size > 0,
    count: selected.size,
    total: ids.length,
    allSelected: ids.length > 0 && ids.every((k) => selected.has(k)),
    rowProps,
    listProps,
    clear,
    selectAll,
  };
}
