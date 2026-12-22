import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

/**
 * How long the dropped order waits for `items`: from the drop, or from the moment a promise returned
 * by `onReorder` resolves (a save is often followed by a refetch that nobody awaits).
 */
const HOLD_FALLBACK_MS = 3000;

/** A dropped order that `items` has not brought yet. */
export interface Held {
  /** Key order of `items` at the drop. */
  was: string;
  /** Key order after the drop. */
  keys: string[];
  /** `onReorder` returned a promise: it, not the fallback timer, lets go. */
  promised: boolean;
}

const signature = <T,>(items: T[], getKey: (item: T) => string) => items.map(getKey).join("\n");

/**
 * Holds the dropped order until `items` changes its key order, so an app whose data follows
 * through a query cache shows no frame of the old order. `shown` is what to render.
 */
export function useHeldOrder<T>(items: T[], getKey: (item: T) => string, onRelease: () => void) {
  const [held, setHeld] = useState<Held | null>(null);
  const stale = held !== null && signature(items, getKey) !== held.was;
  // Adjusting state while rendering: the app's order wins in the same commit.
  if (stale) setHeld(null);
  const active = stale ? null : held;
  const current = useRef(active);
  useLayoutEffect(() => {
    current.current = active;
  }, [active]);

  const shown = useMemo(() => {
    if (!active) return items;
    const byKey = new Map(items.map((it) => [getKey(it), it]));
    return active.keys.flatMap((k) => byKey.get(k) ?? []);
  }, [active, items, getKey]);

  /** Let go of `mine` (if it is still the held order) and show `items` again. */
  const release = useCallback(
    (mine: Held) => {
      if (current.current !== mine) return; // `items` already brought it, or a later drop replaced it
      onRelease();
      setHeld((h) => (h === mine ? null : h));
    },
    [onRelease],
  );

  useEffect(() => {
    if (!active || active.promised) return;
    const t = setTimeout(() => {
      if (!active.promised) release(active);
    }, HOLD_FALLBACK_MS);
    return () => clearTimeout(t);
  }, [active, release]);

  /** Show `from → to` at once, then hand the move to the app. */
  const hold = (from: number, to: number, onReorder: (from: number, to: number) => unknown) => {
    const keys = items.map(getKey);
    keys.splice(to, 0, ...keys.splice(from, 1));
    const mine: Held = { was: signature(items, getKey), keys, promised: false };
    current.current = mine;
    setHeld(mine);
    let result: unknown;
    try {
      result = onReorder(from, to);
    } catch (error) {
      release(mine);
      throw error;
    }
    if (typeof (result as PromiseLike<unknown> | null | undefined)?.then !== "function") return;
    mine.promised = true;
    (result as PromiseLike<unknown>).then(
      () => setTimeout(() => release(mine), HOLD_FALLBACK_MS),
      () => release(mine),
    );
  };

  return { shown, held: active, hold };
}
