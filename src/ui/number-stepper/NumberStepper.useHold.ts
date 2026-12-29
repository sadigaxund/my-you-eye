import { useEffect, useRef } from "react";
import type { MouseEvent, PointerEvent } from "react";

const HOLD_DELAY_MS = 400;
const REPEAT_MS = 60;

/**
 * Press-and-hold repeat for a step button. A mouse or pen press steps at once; a touch steps on
 * the tap's `click`, so starting a page scroll on the button changes nothing. Holding repeats until
 * the limit, release, leave, blur or unmount. `step(dir)` returns false when nothing changed.
 */
export function useHoldRepeat(step: (dir: -1 | 1) => boolean) {
  const stepRef = useRef(step);
  stepRef.current = step;
  /** Whether the running press has already stepped, so its `click` must not step again. */
  const stepped = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const end = useRef(() => {
    clearTimeout(timer.current);
    window.removeEventListener("blur", end.current);
  });
  useEffect(() => end.current, []);

  return (dir: -1 | 1) => {
    const stop = end.current;
    return {
      onPointerDown: (e: PointerEvent) => {
        if (e.button !== 0) return;
        stop();
        stepped.current = false;
        if (e.pointerType !== "touch") {
          stepped.current = true;
          if (!stepRef.current(dir)) return;
        }
        const repeat = (delay: number) => {
          timer.current = setTimeout(() => {
            stepped.current = true;
            if (stepRef.current(dir)) repeat(REPEAT_MS);
          }, delay);
        };
        repeat(HOLD_DELAY_MS);
        window.addEventListener("blur", stop);
      },
      onPointerUp: stop,
      onPointerLeave: stop,
      onPointerCancel: stop,
      onBlur: stop,
      // A long press must repeat, not open the context menu.
      onContextMenu: (e: MouseEvent) => e.preventDefault(),
      // `detail === 0`: keyboard or assistive technology, which never had a press.
      onClick: (e: MouseEvent) => {
        const done = stepped.current && e.detail !== 0;
        stepped.current = false;
        if (!done) stepRef.current(dir);
      },
    };
  };
}
