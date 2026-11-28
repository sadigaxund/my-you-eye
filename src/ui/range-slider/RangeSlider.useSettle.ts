import { useCallback, useEffect, useRef } from "react";

/**
 * Debounce for "the user is done" events. `schedule(key, fn)` (re)starts one timer;
 * scheduling under a different key first flushes the pending call of the old key, so
 * switching thumbs never swallows a commit. `flush` fires now, `cancel` drops it.
 */
export function useSettle(delay = 300) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<{ key: string; fn: () => void } | null>(null);

  const clear = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };
  const flush = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    const p = pending.current;
    pending.current = null;
    p?.fn();
  }, []);
  const cancel = useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    pending.current = null;
  }, []);
  const schedule = (key: string, fn: () => void) => {
    if (pending.current && pending.current.key !== key) flush();
    clear();
    pending.current = { key, fn };
    timer.current = setTimeout(flush, delay);
  };
  useEffect(() => cancel, [cancel]);
  return { schedule, flush, cancel };
}
