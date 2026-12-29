import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { ReactNode, Ref } from "react";

/**
 * Popups follow their trigger into another window (#241). The Root keeps the `<body>` of the
 * trigger's document and the popup portals there. In the main window that stays `undefined`, so
 * Radix portals to `document.body` as usual and nothing re-renders.
 */
interface PopupWindow {
  /** The trigger's `<body>` when it is in another document, else undefined (Radix's default). */
  body: HTMLElement | undefined;
  /** Give this node's document to the popup. */
  note: (node: Node) => void;
}

const PopupWindowContext = /* @__PURE__ */ createContext<PopupWindow | null>(null);

/** Not `document`, which is the window the library's code runs in. */
const isForeign = (node: Node) => node.ownerDocument !== document;

/** Whether the last thing done in another window was a key press. Watched from the first popup trigger in it. */
const lastInput = /* @__PURE__ */ new WeakMap<Document, boolean>();
const usedKeyboard = (doc: Document) => lastInput.get(doc) === true;

function watchInput(doc: Document) {
  if (lastInput.has(doc)) return;
  lastInput.set(doc, false);
  doc.addEventListener("keydown", () => lastInput.set(doc, true), true);
  doc.addEventListener("pointerdown", () => lastInput.set(doc, false), true);
}

function usePopupWindowState(): PopupWindow {
  const [body, setBody] = useState<HTMLElement>();
  const note = useCallback((node: Node) => {
    const doc = node.ownerDocument;
    const foreign = !!doc && isForeign(node);
    if (foreign) watchInput(doc);
    setBody(foreign ? doc.body : undefined);
  }, []);
  return useMemo(() => ({ body, note }), [body, note]);
}

/** Interactions that can precede an opening: a node the app moved to another window is read again. */
const AGAIN = ["pointerover", "pointerdown", "focusin", "keydown"];

/** A ref for a trigger or anchor: notes its window, and forwards the node. */
function useWindowRef<T extends HTMLElement>(forwarded: Ref<T> | undefined, popup?: PopupWindow) {
  const context = useContext(PopupWindowContext);
  const note = (popup ?? context)?.note;
  const release = useRef<() => void>(undefined);
  return useCallback(
    (el: T | null) => {
      release.current?.();
      release.current = undefined;
      if (el && note) {
        const read = () => note(el);
        read();
        for (const type of AGAIN) el.addEventListener(type, read, true);
        release.current = () => AGAIN.forEach((type) => el.removeEventListener(type, read, true));
      }
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [note, forwarded],
  );
}

/** Put around a Radix Root whose Trigger uses `useWindowRef` and whose content uses `PopupPortal`. */
function PopupWindowProvider({ children }: { children: ReactNode }) {
  return <PopupWindowContext.Provider value={usePopupWindowState()}>{children}</PopupWindowContext.Provider>;
}

/** A Radix `Portal` aimed at the window of the Root's trigger. */
function PopupPortal({ portal: Portal, children }: { portal: React.ComponentType<{ container?: HTMLElement; children?: ReactNode }>; children: ReactNode }) {
  return <Portal container={useContext(PopupWindowContext)?.body}>{children}</Portal>;
}

export { PopupWindowProvider, PopupPortal, useWindowRef, usePopupWindowState, isForeign, usedKeyboard };
