/** "always": a picker's search field takes the focus on opening. "fine-pointer": not on a touch screen. */
export type SearchFocus = "always" | "fine-pointer";

/**
 * Read at the moment a picker opens: should the search field stay unfocused? On a touch screen focusing it
 * raises the on-screen keyboard, which covers half of the list that was just opened.
 */
export function skipsSearchFocus(mode: SearchFocus): boolean {
  return mode === "fine-pointer" && typeof window !== "undefined" && !!window.matchMedia?.("(hover: none)").matches;
}

/** A printable key pressed while the LIST has the focus belongs to the search field (a tablet with a keyboard). */
export const isTyping = (e: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean }): boolean =>
  e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey;
