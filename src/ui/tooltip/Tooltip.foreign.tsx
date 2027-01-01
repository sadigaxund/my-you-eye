import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { FocusEvent, PointerEvent } from "react";
import { Trigger } from "@radix-ui/react-tooltip";

/**
 * The open delay for a trigger in another window (#255). Radix runs it on the main window's
 * `setTimeout`, which a hidden window holds back. There the delay runs on the trigger's own window,
 * and the opening still goes through Radix: a second trigger that draws nothing is handed its focus
 * handler, which opens at once. The main window is left entirely to Radix.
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

const OpenNow = ({ onFocus, done }: { onFocus?: (e: FocusEvent) => void; done: () => void }) => {
  const ran = useRef(false); // once per mount, also under StrictMode's double effects
  useLayoutEffect(() => {
    if (ran.current) return;
    ran.current = true;
    onFocus?.({ defaultPrevented: false } as FocusEvent);
    done();
  }, []);
  return null;
};

function useForeignDelay() {
  const delays = useContext(DelayContext);
  const [opening, setOpening] = useState(false);
  const pending = useRef<() => void>(undefined); // set from the first move until the pointer is done
  const cancel = () => {
    pending.current?.();
    pending.current = undefined;
  };
  useEffect(() => cancel, []);

  return {
    cancel,
    /** Call after the guard: takes the pointer move over from Radix in another window. */
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const doc = e.currentTarget.ownerDocument;
      const view = doc.defaultView;
      if (e.defaultPrevented || e.pointerType === "touch" || doc === document || !view) return;
      e.preventDefault();
      if (pending.current) return;
      if (performance.now() - delays.closedAt.current < delays.skipDelayDuration) {
        pending.current = () => {};
        return setOpening(true);
      }
      const timer = view.setTimeout(() => setOpening(true), delays.delayDuration);
      view.addEventListener("pagehide", cancel);
      pending.current = () => {
        view.clearTimeout(timer);
        view.removeEventListener("pagehide", cancel);
      };
    },
    /**
     * Call after the guard. Radix waits for a `pointerup` on the main document, which a press in
     * another window never sends, so after one click its own focus handler would stay shut.
     */
    onFocus: (e: FocusEvent<HTMLElement>) => {
      if (!e.defaultPrevented && e.currentTarget.ownerDocument !== document) setOpening(true);
    },
    onOpenChange: (isOpen: boolean) => {
      delays.closedAt.current = isOpen ? Infinity : performance.now();
    },
    opener: opening && (
      <Trigger asChild>
        <OpenNow done={() => setOpening(false)} />
      </Trigger>
    ),
  };
}

export { DelayContext, useForeignDelay };
export type { Delays };
