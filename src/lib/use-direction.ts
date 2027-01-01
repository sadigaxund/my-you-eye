import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import type { Ref } from "react";
import { viewOf } from "./view-of";

export type Direction = "ltr" | "rtl";

// One observer per document, shared by everything that follows its direction.
const watchers = /* @__PURE__ */ new WeakMap<Document, { listeners: Set<() => void>; observer: MutationObserver }>();

function watch(doc: Document, listener: () => void): () => void {
  let entry = watchers.get(doc);
  if (!entry) {
    const listeners = new Set<() => void>();
    const observer = new ((doc.defaultView ?? window).MutationObserver)(() => listeners.forEach((run) => run()));
    const options = { attributes: true, attributeFilter: ["dir"] };
    observer.observe(doc.documentElement, options);
    if (doc.body) observer.observe(doc.body, options);
    watchers.set(doc, (entry = { listeners, observer }));
  }
  const held = entry;
  held.listeners.add(listener);
  return () => {
    held.listeners.delete(listener);
    if (held.listeners.size) return;
    held.observer.disconnect();
    watchers.delete(doc);
  };
}

/**
 * For the Radix parts that write their own `dir` (`"ltr"` unless told otherwise, which turns a
 * right-to-left page back): the direction the element inherits, read after mount, so the first
 * render is the same as on the server. Returns `"rtl"` or nothing; left to right leaves Radix alone.
 * It is read from the PARENT, because the element itself carries the `dir` Radix gave it.
 *
 * A change of `dir` on `<html>` or `<body>` is followed; a change on another container is picked up
 * when `revision` changes (an opening popup).
 */
export function useInheritedDirection<T extends Element>(forwarded: Ref<T> | undefined, revision?: unknown) {
  const [node, setNode] = useState<T | null>(null);
  const [direction, setDirection] = useState<Direction>();
  // `null` is ignored: an inline ref of the caller's detaches and attaches on every render.
  const ref = useCallback(
    (next: T | null) => {
      if (next) setNode(next);
      if (typeof forwarded === "function") forwarded(next);
      else if (forwarded) forwarded.current = next;
    },
    [forwarded],
  );
  useLayoutEffect(() => {
    if (!node) return;
    const read = () => {
      const parent = node.parentElement;
      setDirection(parent && viewOf(node).getComputedStyle(parent).direction === "rtl" ? "rtl" : undefined);
    };
    read();
    return watch(node.ownerDocument, read);
  }, [node, revision]);
  return [ref, direction] as const;
}

/** A Radix root with no element of its own (Select, DropdownMenu, ContextMenu): its trigger reads
 *  the direction for it. */
export const TriggerDirectionContext = /* @__PURE__ */ createContext<{ report: (direction: Direction | undefined) => void; revision: unknown } | undefined>(undefined);

/** In the trigger, under `TriggerDirectionContext`: returns the ref to put on it. */
export function useReportDirection<T extends Element>(forwarded: Ref<T> | undefined) {
  const context = useContext(TriggerDirectionContext);
  const [ref, direction] = useInheritedDirection(forwarded, context?.revision);
  const report = context?.report;
  useLayoutEffect(() => report?.(direction), [report, direction]);
  return ref;
}

/** State for such a root: what its trigger found, re-read each time it opens. */
export function useRootDirection(onOpenChange: ((open: boolean) => void) | undefined) {
  const [inherited, report] = useState<Direction>();
  const [opens, setOpens] = useState(0);
  const context = useMemo(() => ({ report, revision: opens }), [opens]);
  return {
    inherited,
    context,
    onOpenChange: (open: boolean) => {
      if (open) setOpens((n) => n + 1);
      onOpenChange?.(open);
    },
  };
}
