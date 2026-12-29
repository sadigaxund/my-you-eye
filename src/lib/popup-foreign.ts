import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, Ref } from "react";
import { isForeign, usedKeyboard } from "./popup-window";

/**
 * What Radix cannot do for a popup in another window (#241), because it asks the main window's
 * `document` and `Node`: close on a press outside, move the focus into the popup, hand it back, and
 * step through a list with the arrow keys. Every part does nothing in the main window.
 */
export interface ForeignPopupOptions {
  /** The element that takes the focus back; a press on it is left to the trigger itself. */
  trigger?: () => HTMLElement | null | undefined;
  /** Close the popup the way Radix would. Leave out for a submenu: its parent closes. */
  close?: () => void;
  /** CSS selector of the rows the arrow keys step through (menus, Select). */
  items?: string;
  /** The row that takes the focus on any opening (Select's chosen option). */
  start?: string;
  /** The caller's own handlers: `preventDefault()` in one keeps the popup open. */
  onPointerDownOutside?: (event: never) => void;
  onInteractOutside?: (event: never) => void;
}

const OUTSIDE = "dismissableLayer.pointerDownOutside"; // Radix's event, so callers read the same shape
const FIELDS = "input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex='-1'])";

function useForeignPopup(content: HTMLElement | null, options: ForeignPopupOptions) {
  const latest = useRef(options);
  latest.current = options;
  const inTree = useRef(false);
  const pressedAway = useRef(false);

  useEffect(() => {
    if (!content || !isForeign(content)) return;
    const doc = content.ownerDocument;
    pressedAway.current = false;
    inTree.current = false;

    // Radix asks the main `document.activeElement` whether a focus took, so it ends up on the wrong
    // node: once it is done, put it on the chosen row, the first row (by key) or the first field.
    const focusIn = () => {
      const active = doc.activeElement;
      const { items, start } = latest.current;
      const chosen = start ? content.querySelector<HTMLElement>(start) : null;
      if (chosen) chosen.focus();
      else if (items) {
        if (usedKeyboard(doc) && (active === content || !content.contains(active))) content.querySelector<HTMLElement>(items)?.focus();
      } else if (active === content) content.querySelector<HTMLElement>(FIELDS)?.focus();
    };
    const dismiss = (target: EventTarget, originalEvent: PointerEvent) => {
      const { close, onPointerDownOutside, onInteractOutside } = latest.current;
      const outside = new (doc.defaultView ?? window).CustomEvent(OUTSIDE, { bubbles: false, cancelable: true, detail: { originalEvent } });
      const tell = (e: Event) => {
        onPointerDownOutside?.(e as never);
        onInteractOutside?.(e as never);
      };
      target.addEventListener(OUTSIDE, tell, { once: true });
      target.dispatchEvent(outside);
      if (outside.defaultPrevented) return;
      // A modal popup has switched the page's pointer events off: the focus goes back to its trigger.
      pressedAway.current = doc.body.style.pointerEvents !== "none";
      close?.();
    };
    let waiting: (() => void) | undefined;
    // Bubble phase on the document: React's own handlers (which mark presses in the popup's tree,
    // nested portals included) have run by then.
    const onPointerDown = (e: PointerEvent) => {
      const inside = inTree.current;
      inTree.current = false;
      const target = e.target as Element | null;
      // `pointer-events: none` on the popup: a modal popup lies above it and owns this press.
      if (inside || !target || !latest.current.close || content.style.pointerEvents === "none" || content.contains(target)) return;
      const trigger = latest.current.trigger?.();
      if (trigger?.hasAttribute("aria-expanded") && trigger.contains(target)) return;
      if (e.pointerType !== "touch") return dismiss(target, e);
      // A finger may be starting a scroll: wait for the tap.
      if (waiting) doc.removeEventListener("click", waiting);
      waiting = () => dismiss(target, e);
      doc.addEventListener("click", waiting, { once: true });
    };
    // Not at once: the press that opened the popup may still be on its way up to the document.
    const view = doc.defaultView ?? window;
    const listening = view.setTimeout(() => {
      doc.addEventListener("pointerdown", onPointerDown);
      focusIn();
    });
    return () => {
      view.clearTimeout(listening);
      doc.removeEventListener("pointerdown", onPointerDown);
      if (waiting) doc.removeEventListener("click", waiting);
    };
  }, [content]);

  return {
    onPointerDownCapture: () => {
      inTree.current = true;
    },
    onKeyDownCapture: (e: ReactKeyboardEvent<HTMLElement>) => {
      const { items } = latest.current;
      const list = e.currentTarget;
      const target = e.target as HTMLElement;
      // A submenu's keys bubble through React too, but its rows are not inside this element.
      if (!items || !isForeign(list) || !list.contains(target)) return;
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      const rows = Array.from(list.querySelectorAll<HTMLElement>(items));
      const at = rows.indexOf(target);
      const to = e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : e.key === "ArrowDown" ? at + 1 : at < 0 ? rows.length - 1 : at - 1;
      rows[Math.max(0, Math.min(to, rows.length - 1))]?.focus();
    },
    onCloseAutoFocus: (caller?: (e: Event) => void) => (e: Event) => {
      caller?.(e);
      if (e.defaultPrevented || !content || !isForeign(content)) return;
      e.preventDefault(); // Radix would restore the main window's focus
      const trigger = latest.current.trigger?.();
      if (!pressedAway.current && trigger && trigger.tabIndex >= 0) trigger.focus({ preventScroll: true });
    },
  };
}

/** The content's node as state, for a content with no `closeOnScroll` ref to take it from. */
function useContentNode<T extends HTMLElement>(forwarded: Ref<T>) {
  const [content, setContent] = useState<T | null>(null);
  const ref = useCallback(
    (el: T | null) => {
      setContent(el);
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [forwarded],
  );
  return [content, ref] as const;
}

const MENU_ROWS = "[role^=menuitem]:not([data-disabled])";

export { useForeignPopup, useContentNode, MENU_ROWS };
