import { useEffect } from "react";
import type { KeyboardEvent, RefObject } from "react";

/**
 * Roving tabindex for the bar's controls (one tab stop; Left/Right/Home/End move; RTL-aware), done
 * on the DOM like NavList/EditorTabBar so it survives re-renders and a mouse click keeps the
 * stop where focus really is. Disabled controls are skipped.
 */
const ITEM = "[data-selection-bar-item]:not(:disabled)";

export function useToolbarKeys(rootRef: RefObject<HTMLElement | null>) {
  // After every render: exactly one enabled control is a tab stop (the focused one, else the current, else the first).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(ITEM));
    const stop = items.find((i) => i === document.activeElement) ?? items.find((i) => i.tabIndex === 0) ?? items[0];
    for (const i of items) i.tabIndex = i === stop ? 0 : -1;
  });

  return (e: KeyboardEvent<HTMLElement>) => {
    const { key } = e;
    if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "Home" && key !== "End") return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(ITEM));
    const from = items.findIndex((i) => i === document.activeElement);
    if (from < 0) return; // a menu or tooltip owns the key
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const step = key === "ArrowRight" ? (rtl ? -1 : 1) : -1;
    const to = key === "Home" ? 0 : key === "End" ? items.length - 1 : (from + step + items.length) % items.length;
    e.preventDefault();
    items[from].tabIndex = -1;
    items[to].tabIndex = 0;
    items[to].focus();
  };
}
