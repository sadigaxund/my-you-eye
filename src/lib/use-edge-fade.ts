import { useCallback, useRef } from "react";
import { viewOf } from "./view-of";

/** Hidden distance (px) from which an edge counts as faded; less is fractional scroll noise. */
const TOLERANCE = 1;

/**
 * Position-aware edge fade for a horizontal scroller. Returns a callback ref for the scrolling
 * element; it sets `data-fade-start` / `data-fade-end` on that element (present = more content
 * lies past that edge) and the `edge-fade-x` CSS class (globals.css) turns them into a mask.
 *
 * "start"/"end" are logical: they follow `direction` (RTL mirrors). The attributes are written
 * straight to the DOM (no React state, no re-render while scrolling) and refreshed on scroll,
 * on resize of the scroller or any of its children, and on child-list changes. An edge only
 * counts as scrollable-past when at least 1px beyond the gutter and that side's `scroll-padding`
 * is hidden, so snap scrolling with scroll-padding never leaves a false start fade.
 *
 * Each fade is only as wide as that hidden distance, capped at `--fade-edge`, so it grows with
 * the scrolling instead of jumping in: written inline as `--_fade-s` / `--_fade-e` (unrounded).
 *
 * Pass `enabled = false` to detach and clear the attributes and widths.
 */
export function useEdgeFade<T extends HTMLElement>(enabled = true): (node: T | null) => void {
  const cleanup = useRef<(() => void) | null>(null);
  return useCallback(
    (el: T | null) => {
      cleanup.current?.();
      cleanup.current = null;
      if (!el || !enabled) return;
      const update = () => {
        const cs = viewOf(el).getComputedStyle(el);
        // Distance scrolled from the logical start (scrollLeft is <= 0 in RTL, in every modern engine).
        const dist = Math.abs(el.scrollLeft);
        const rest = el.scrollWidth - el.clientWidth - dist;
        const pad = (v: string) => (v.endsWith("px") ? parseFloat(v) || 0 : 0);
        // A reserved-but-hidden scrollbar gutter (scrollbar-gutter: stable, overflow-y hidden) shrinks
        // clientWidth without shrinking the scroll range, so it would read as phantom hidden content.
        const hiddenY = cs.overflowY === "hidden" || cs.overflowY === "clip";
        const borders = pad(cs.borderLeftWidth) + pad(cs.borderRightWidth);
        const gutter = hiddenY ? Math.max(0, el.offsetWidth - el.clientWidth - borders) : 0;
        // Hidden content past each edge, not counting the gutter and scroll-padding.
        const set = (attr: string, name: string, hidden: number) => {
          el.toggleAttribute(attr, hidden >= TOLERANCE);
          el.style.setProperty(name, `min(${Math.max(0, hidden)}px, var(--fade-edge))`);
        };
        set("data-fade-start", "--_fade-s", dist - gutter - pad(cs.scrollPaddingInlineStart));
        set("data-fade-end", "--_fade-e", rest - gutter - pad(cs.scrollPaddingInlineEnd));
      };
      const ro = new (viewOf(el).ResizeObserver)(update);
      const watch = () => {
        ro.disconnect();
        ro.observe(el);
        for (const child of Array.from(el.children)) ro.observe(child);
      };
      const mo = new (viewOf(el).MutationObserver)(() => {
        watch();
        update();
      });
      watch();
      mo.observe(el, { childList: true });
      el.addEventListener("scroll", update, { passive: true });
      update();
      cleanup.current = () => {
        el.removeEventListener("scroll", update);
        ro.disconnect();
        mo.disconnect();
        el.removeAttribute("data-fade-start");
        el.removeAttribute("data-fade-end");
        el.style.removeProperty("--_fade-s");
        el.style.removeProperty("--_fade-e");
      };
    },
    [enabled],
  );
}
