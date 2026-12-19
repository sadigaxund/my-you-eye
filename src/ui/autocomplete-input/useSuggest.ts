import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";

export interface UseSuggestOptions {
  /** Caller-supplied async source. Called with "" on focus. No fetching lives in the library. */
  suggest?: (query: string) => Promise<string[]>;
  /** Current text of the field; suggestions equal to it (case-insensitive) are hidden. */
  text: string;
  /** Values never shown (for example the chips already in a TagInput). */
  exclude?: readonly string[];
  debounceMs?: number;
  maxSuggestions?: number;
  /** False: never ask for "" (focus, cleared text); the list opens while text is typed or on ArrowDown. Default true. */
  suggestOnEmpty?: boolean;
}

export interface UseSuggest {
  items: string[];
  activeIndex: number;
  open: boolean;
  setActiveIndex: (i: number) => void;
  /** Call from the field's onFocus. */
  focus: () => void;
  /** Call from the field's onBlur. Drops any in-flight response. */
  blur: () => void;
  /** Call whenever the text changes: reopens the list and refetches (debounced). */
  touch: (text: string) => void;
  /** Hide the list until the next text change or ArrowDown. */
  dismiss: () => void;
  /** ArrowUp/ArrowDown/Escape handling; returns true when the key was consumed. */
  navKey: (e: KeyboardEvent) => boolean;
}

/**
 * Debounced, focus-gated, stale-safe suggestion state shared by
 * AutocompleteInput and TagInput. A response is applied only if it is the
 * latest request AND the field is still focused. Internal: not exported.
 */
export function useSuggest({ suggest, text, exclude, debounceMs = 150, maxSuggestions = 10, suggestOnEmpty = true }: UseSuggestOptions): UseSuggest {
  const [raw, setRaw] = useState<string[]>([]);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const focusedRef = useRef(false);
  const seq = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const suggestRef = useRef(suggest);
  suggestRef.current = suggest;

  const request = useCallback((query: string, delay: number) => {
    clearTimeout(timer.current);
    const id = ++seq.current; // supersedes every earlier request
    if (!suggestRef.current) return;
    const run = () => {
      suggestRef.current?.(query).then(
        (res) => {
          if (id !== seq.current || !focusedRef.current) return;
          setRaw(res);
          setActiveIndex(-1);
        },
        () => {},
      );
    };
    if (delay > 0) timer.current = setTimeout(run, delay);
    else run();
  }, []);

  useEffect(() => () => { clearTimeout(timer.current); seq.current++; }, []);

  const items = useMemo(() => {
    const lower = text.trim().toLowerCase();
    const skip = new Set((exclude ?? []).map((v) => v.toLowerCase()));
    const out: string[] = [];
    for (const s of raw) {
      const l = s.toLowerCase();
      if (l === lower || skip.has(l) || out.some((o) => o.toLowerCase() === l)) continue;
      out.push(s);
      if (out.length >= maxSuggestions) break;
    }
    return out;
  }, [raw, text, exclude, maxSuggestions]);

  const open = focused && !dismissed && items.length > 0;
  const active = activeIndex < items.length ? activeIndex : -1;

  const focus = useCallback(() => {
    focusedRef.current = true;
    setFocused(true);
    setDismissed(false);
    if (suggestOnEmpty) request("", 0);
    else setRaw([]); // nothing until text is typed or ArrowDown asks for it
  }, [request, suggestOnEmpty]);

  const blur = useCallback(() => {
    focusedRef.current = false;
    seq.current++; // a response still in flight is stale now
    clearTimeout(timer.current);
    setFocused(false);
    setActiveIndex(-1);
  }, []);

  const touch = useCallback((next: string) => {
    setDismissed(false);
    setActiveIndex(-1);
    if (!suggestOnEmpty && !next.trim()) {
      clearTimeout(timer.current);
      seq.current++; // an answer for the old text must not reopen the list
      setRaw([]);
      return;
    }
    request(next, debounceMs);
  }, [request, debounceMs, suggestOnEmpty]);

  const dismiss = useCallback(() => setDismissed(true), []);

  const navKey = (e: KeyboardEvent): boolean => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (items.length === 0) {
        if (suggestOnEmpty || !suggest || e.key !== "ArrowDown") return false;
        e.preventDefault();
        setDismissed(false);
        request(text.trim() ? text : "", 0);
        return true;
      }
      e.preventDefault();
      if (!open) { setDismissed(false); return true; }
      const delta = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex(active < 0 ? (delta > 0 ? 0 : items.length - 1) : (active + delta + items.length) % items.length);
      return true;
    }
    if (e.key === "Escape" && open) {
      // Keep an enclosing Dialog open: the list absorbs this Escape.
      e.preventDefault();
      e.stopPropagation();
      setDismissed(true);
      setActiveIndex(-1);
      return true;
    }
    return false;
  };

  return { items, activeIndex: active, open, setActiveIndex, focus, blur, touch, dismiss, navKey };
}

export const suggestOptionId = (listId: string, i: number): string => `${listId}-opt-${i}`;
