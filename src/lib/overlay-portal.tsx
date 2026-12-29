import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Shared by Dialog and Drawer (#240): Overlay and Content in ONE body portal.
 *
 * Radix's `Dialog.Portal` portals each of them separately, so when a dialog reopens while its
 * content is still leaving, the overlay (already gone) is appended again AFTER the content and
 * covers it. As siblings in one portal, React keeps the overlay before the content. Each still has
 * its own Presence from the Dialog context, so enter and exit animations work as before.
 * Renders nothing until mounted, so there is no `document` access on the server.
 */
export function OverlayPortal({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useLayoutEffect(() => setMounted(true), []);
  return mounted ? createPortal(children, document.body) : null;
}

type OutsideEvent = CustomEvent<{ originalEvent: Event }>;
type OutsideHandler<E> = ((event: E) => void) | undefined;

interface OutsidePressOptions {
  /** True while every outside press must be ignored (a swiped sheet on its way out). */
  ignore?: () => boolean;
  /** Called when the content's `data-state` flips to `"open"` again on the same node. */
  onReopen?: () => void;
}

/**
 * Ignores an "outside" press that began before the content (re)opened: the tap that reopens a
 * sheet which is still leaving, or (touch) a press whose `click` Radix only handles after the
 * reopen. Such a press reaches neither the dismissal nor the caller's handlers.
 */
export function useOutsidePressGuard({ ignore, onReopen }: OutsidePressOptions = {}) {
  const openedAt = useRef(0);
  const node = useRef<HTMLElement | null>(null);
  const observer = useRef<MutationObserver | null>(null);
  const callbacks = useRef({ ignore, onReopen });
  callbacks.current = { ignore, onReopen };

  /** Notes a (re)open from the observed `data-state` records. The content never unmounted, so
   *  Radix does not auto-focus again: bring the focus back from the trigger to the panel. */
  const read = useCallback((records: MutationRecord[]) => {
    if (!records.length || node.current?.getAttribute("data-state") !== "open") return;
    openedAt.current = performance.now();
    if (!node.current.contains(document.activeElement)) node.current.focus({ preventScroll: true });
    callbacks.current.onReopen?.();
  }, []);

  const ref = useCallback(
    (el: HTMLElement | null) => {
      observer.current?.disconnect();
      if (!el) return;
      // A caller's inline ref re-runs this on every render: only a new node counts as opening.
      if (el !== node.current) openedAt.current = performance.now();
      node.current = el;
      observer.current = new MutationObserver(read);
      observer.current.observe(el, { attributeFilter: ["data-state"] });
    },
    [read],
  );

  return useMemo(() => {
    const isStale = (event: OutsideEvent) => {
      read(observer.current?.takeRecords() ?? []); // a reopen the observer has not delivered yet
      return !!callbacks.current.ignore?.() || event.detail.originalEvent.timeStamp < openedAt.current;
    };
    const guard =
      <E extends OutsideEvent>(caller: OutsideHandler<E>) =>
      (event: E) => {
        if (isStale(event)) event.preventDefault();
        else caller?.(event);
      };
    /** Presses that began before now no longer count. */
    const touch = () => void (openedAt.current = performance.now());
    return { ref, guard, touch };
  }, [ref, read]);
}
