import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { FocusEvent, PointerEvent } from "react";

/**
 * The tooltip's open state, and the open delay for a trigger in another window (#255). Radix runs the
 * delay on the main window's `setTimeout`, which a hidden window holds back. There the delay runs on the
 * trigger's own window and the state is set here. Nothing of Radix's trigger is called for it: what its
 * handlers refuse changes between its versions (since 1.5 a focus after a click in the MAIN window, which
 * is how the main window is usually hidden), and an app installs a newer one than this repo's lock file.
 * In the main window Radix decides, through `onOpenChange`.
 */

/** The provider's delays, which Radix does not let us read back, and when a tooltip last closed. */
interface Delays {
  delayDuration: number;
  skipDelayDuration: number;
  /** `Infinity` while one is open. */
  closedAt: { current: number };
}

// Radix's own defaults, for an app that uses Radix's provider.
const DelayContext = /* @__PURE__ */ createContext<Delays>({ delayDuration: 700, skipDelayDuration: 300, closedAt: { current: -Infinity } });

function useForeignDelay() {
  const delays = useContext(DelayContext);
  const [open, setOpen] = useState(false);
  const pending = useRef<() => void>(undefined); // set from the first move until the pointer is done
  const cancel = () => {
    pending.current?.();
    pending.current = undefined;
  };
  useEffect(() => cancel, []);

  const onOpenChange = (isOpen: boolean) => {
    delays.closedAt.current = isOpen ? Infinity : performance.now();
    setOpen(isOpen);
  };
  const openNow = () => {
    // Radix's signal that closes any other tooltip. Before the state: our own is not listening yet.
    document.dispatchEvent(new CustomEvent("tooltip.open"));
    onOpenChange(true);
  };

  return {
    open,
    onOpenChange,
    cancel,
    /** Call after the guard: takes the pointer move over from Radix in another window. */
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const doc = e.currentTarget.ownerDocument;
      const view = doc.defaultView;
      if (e.defaultPrevented || e.pointerType === "touch" || doc === document || !view) return;
      e.preventDefault();
      if (pending.current || open) return;
      if (performance.now() - delays.closedAt.current < delays.skipDelayDuration) {
        pending.current = () => {};
        return openNow();
      }
      const timer = view.setTimeout(openNow, delays.delayDuration);
      view.addEventListener("pagehide", cancel);
      pending.current = () => {
        view.clearTimeout(timer);
        view.removeEventListener("pagehide", cancel);
      };
    },
    /**
     * Call after the guard. In another window Radix's own focus handler may stay shut: it waits for a
     * `pointerup` on the main document, and looks at the last press there.
     */
    onFocus: (e: FocusEvent<HTMLElement>) => {
      if (e.defaultPrevented || e.currentTarget.ownerDocument === document) return;
      e.preventDefault();
      openNow();
    },
  };
}

export { DelayContext, useForeignDelay };
export type { Delays };
