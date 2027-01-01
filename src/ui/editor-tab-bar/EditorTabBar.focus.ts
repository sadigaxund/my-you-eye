import { useLayoutEffect, useRef, useState } from "react";
import type { EditorTab } from "./EditorTabBar";

/**
 * Roving focus of the tab strip. The Tab stop is the tab that holds focus, whether or not the app has
 * selected it yet; once focus leaves the bar it is the active tab again, or the first one. Focus is
 * only ever moved in answer to a key: never on mount or when `activeId` changes from outside.
 */
export function useTabFocus(tabs: EditorTab[], activeId: string | undefined) {
  const barRef = useRef<HTMLDivElement | null>(null);
  const nodes = useRef(new Map<string, HTMLDivElement>());
  const [focusedId, setFocusedId] = useState<string>();
  // The tab Delete was pressed on, until the app removes it.
  const pending = useRef<{ id: string; index: number; wasActive: boolean } | null>(null);

  const has = (id: string | undefined) => tabs.some((t) => t.id === id);
  const stopId = has(focusedId) ? focusedId : has(activeId) ? activeId : tabs[0]?.id;

  useLayoutEffect(() => {
    const closed = pending.current;
    if (!closed || has(closed.id)) return;
    pending.current = null;
    const bar = barRef.current;
    if (!bar) return;
    // The app may have put focus elsewhere itself (an editor, a dialog): leave it there.
    const { activeElement, body } = bar.ownerDocument;
    if (activeElement && activeElement !== body && !bar.contains(activeElement)) return;
    // The app's new active tab if the closed one was active, else the tab now in its place.
    const next = (closed.wasActive && has(activeId) ? activeId : undefined) ?? tabs[Math.min(closed.index, tabs.length - 1)]?.id;
    const target = next === undefined ? undefined : nodes.current.get(next);
    if (target) target.focus();
    else bar.focus();
  });

  return {
    barRef,
    stopId,
    tabRef: (id: string) => (node: HTMLDivElement | null) => {
      if (node) nodes.current.set(id, node);
      else nodes.current.delete(id);
    },
    focusTab: (id: string) => nodes.current.get(id)?.focus(),
    entered: (id: string) => {
      if (pending.current?.id !== id) pending.current = null;
      setFocusedId(id);
    },
    left: () => setFocusedId(undefined),
    closing: (index: number) => {
      pending.current = { id: tabs[index].id, index, wasActive: tabs[index].id === activeId };
    },
  };
}
