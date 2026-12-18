import { useCallback, useEffect, useRef, useState } from "react";

export interface ToastTimerOptions {
  /** Auto-dismiss delay in ms. */
  duration: number;
  /** False: do nothing (Radix owns the timer). */
  enabled: boolean;
  pauseOnHover: boolean;
  pauseOnFocus: boolean;
  pauseOnWindowBlur: boolean;
  onExpire: () => void;
}

/**
 * A plain auto-dismiss timer for one toast, used when a Toaster opts out of Radix's
 * always-pause behaviour (Radix pauses on hover, focus and window blur with no switch).
 * Each pause reason is honoured only when its option is on; with all three off nothing
 * can hold the toast. Returns a callback ref for the element whose hover/focus counts.
 * Every timer is cleared on dismiss and on unmount, so none fires afterwards.
 */
export function useToastTimer(o: ToastTimerOptions): (el: HTMLElement | null) => void {
  const [el, setEl] = useState<HTMLElement | null>(null);
  const expire = useRef(o.onExpire);
  expire.current = o.onExpire;
  const { enabled, duration, pauseOnHover, pauseOnFocus, pauseOnWindowBlur } = o;

  useEffect(() => {
    if (!enabled) return;
    let remaining = duration;
    let startedAt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const reasons = new Set<string>();
    const start = () => {
      if (timer !== undefined || reasons.size > 0) return;
      startedAt = performance.now();
      timer = setTimeout(() => {
        timer = undefined;
        expire.current();
      }, Math.max(remaining, 0));
    };
    const hold = (r: string) => {
      reasons.add(r);
      if (timer === undefined) return;
      clearTimeout(timer);
      timer = undefined;
      remaining -= performance.now() - startedAt;
    };
    const release = (r: string) => {
      reasons.delete(r);
      start();
    };
    const off: Array<() => void> = [];
    const on = (t: EventTarget, type: string, fn: () => void) => {
      t.addEventListener(type, fn);
      off.push(() => t.removeEventListener(type, fn));
    };
    if (el && pauseOnHover) {
      on(el, "pointerenter", () => hold("hover"));
      on(el, "pointerleave", () => release("hover"));
    }
    if (el && pauseOnFocus) {
      on(el, "focusin", () => hold("focus"));
      on(el, "focusout", () => release("focus"));
    }
    if (pauseOnWindowBlur) {
      on(window, "blur", () => hold("blur"));
      on(window, "focus", () => release("blur"));
    }
    start();
    return () => {
      if (timer !== undefined) clearTimeout(timer);
      off.forEach((f) => f());
    };
  }, [el, enabled, duration, pauseOnHover, pauseOnFocus, pauseOnWindowBlur]);

  return useCallback((node: HTMLElement | null) => setEl(node), []);
}
