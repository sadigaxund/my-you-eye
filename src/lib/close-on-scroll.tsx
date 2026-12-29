import { createContext, forwardRef, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent, MutableRefObject, Ref } from "react";

/**
 * `closeOnScroll` for popups (#220): close when an ancestor of the trigger scrolls (the document
 * included), never for a scroll inside the popup or in an unrelated container.
 *
 * Each popup Root provides a holder its Trigger (or Anchor) writes its element into. The content
 * closes through Radix's own path by rendering a `CloseClick` inside `Popover.Close` or a menu
 * `Item`, so controlled `onOpenChange` fires once, like any other close.
 */
const TriggerContext = /* @__PURE__ */ createContext<MutableRefObject<HTMLElement | null> | null>(null);

/** The Root's holder for its trigger element; give it to `TriggerContext.Provider`. */
const useTriggerHolder = () => useRef<HTMLElement | null>(null);

/** A ref for a Trigger / Anchor: notes the element in the Root's holder and forwards it. An anchor
 *  never replaces a trigger: the trigger is what takes the focus back. */
function useTriggerRef<T extends HTMLElement>(forwarded: Ref<T>, anchor = false) {
  const holder = useContext(TriggerContext);
  return useCallback(
    (el: T | null) => {
      if (holder && el && !(anchor && holder.current?.isConnected)) holder.current = el;
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [holder, forwarded, anchor],
  );
}

function useCloseOnScroll<T extends HTMLElement>(enabled: boolean, forwarded: Ref<T>) {
  const holder = useContext(TriggerContext);
  const [content, setContent] = useState<T | null>(null);
  const [closing, setClosing] = useState(false);
  const byScroll = useRef(false);

  const ref = useCallback(
    (el: T | null) => {
      setContent(el);
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [forwarded],
  );

  useEffect(() => {
    // Also once the popup is gone, or the next one would mount its `CloseClick` and close at once.
    setClosing(false);
    if (!content) return;
    byScroll.current = false;
    const view = content.ownerDocument.defaultView;
    if (!enabled || !view) return;
    const onScroll = (e: Event) => {
      const scrolled = e.target;
      if (!(scrolled instanceof view.Node) || content.contains(scrolled)) return;
      const trigger = holder?.current;
      if (scrolled !== content.ownerDocument && !(trigger && scrolled.contains(trigger))) return;
      byScroll.current = true;
      setClosing(true);
    };
    view.addEventListener("scroll", onScroll, true);
    return () => view.removeEventListener("scroll", onScroll, true);
  }, [content, enabled, holder]);

  /** Radix would focus the trigger and so scroll the page back to it: do it with `preventScroll`. */
  const onCloseAutoFocus = (caller?: (e: Event) => void) => (e: Event) => {
    caller?.(e);
    if (e.defaultPrevented || !byScroll.current) return;
    const trigger = holder?.current;
    if (!trigger || trigger.tabIndex < 0) return; // Radix restores the previous focus without scrolling
    e.preventDefault();
    trigger.focus({ preventScroll: true });
  };

  return {
    ref,
    closing,
    onCloseAutoFocus,
    /** The mounted content, its trigger, and a way to close it: for `useForeignPopup`. */
    content,
    trigger: () => holder?.current,
    close: () => setClosing(true),
  };
}

/**
 * Child of `<Close asChild>` or `<Item asChild>`: clicks once, which closes the popup. A menu item
 * needs a real element (`element`); `Popover.Close` only needs its click handler.
 */
const CloseClick = /* @__PURE__ */ forwardRef<HTMLDivElement, { onClick?: (e: MouseEvent) => void; element?: boolean }>(
  function CloseClick({ onClick, element, ...props }, ref) {
    const node = useRef<HTMLDivElement | null>(null);
    const ran = useRef(false);
    useLayoutEffect(() => {
      if (ran.current) return;
      ran.current = true;
      // A menu item's select flushes React itself, which it cannot do from inside this effect.
      if (element) queueMicrotask(() => node.current?.click());
      else onClick?.({ defaultPrevented: false } as MouseEvent);
    }, []);
    if (!element) return null;
    return (
      <div
        {...props}
        hidden
        onClick={(e) => { e.stopPropagation(); onClick?.(e); }}
        ref={(el) => {
          node.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
      />
    );
  },
);

export { TriggerContext, useTriggerHolder, useTriggerRef, useCloseOnScroll, CloseClick };
