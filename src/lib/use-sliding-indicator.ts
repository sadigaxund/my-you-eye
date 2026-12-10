import { useCallback, useEffect, useRef } from "react";

export interface SlidingIndicatorOptions {
  /** Attach the observers; `false` detaches and hides the indicator. */
  enabled: boolean;
  /** Axis the indicator travels along: `x` for a horizontal list, `y` for a vertical one. */
  axis: "x" | "y";
  /** Selector for the current item inside the container (e.g. `[data-current]`, `[data-state="active"]`). */
  currentSelector: string;
  /** Px trimmed from each end of the current item's extent along `axis`. Default 0. */
  inset?: number;
  /**
   * How the indicator takes its length along `axis`. `"scale"` (default): a 1px element stretched with
   * `scaleX/scaleY`, compositor-only, but the stretch distorts any border radius. `"size"`: translate only
   * for position, and the element's `width`/`height` is set (and transitioned) to the length, so a radius
   * stays round. Used by the `indicatorRounded` option.
   */
  resize?: "scale" | "size";
}

/** Thickness steps of a sliding indicator (its cross-axis extent), shared by NavList and Tabs. */
export type SlidingIndicatorThickness = "thin" | "default" | "thick";
/** Literal class strings (Tailwind only emits what it can read): `horizontal` bars set a height, vertical ones a width. */
export const SLIDING_INDICATOR_THICKNESS = {
  horizontal: { thin: "h-px", default: "h-0.5", thick: "h-1" },
  vertical: { thin: "w-px", default: "w-0.5", thick: "w-1" },
} as const;

/**
 * One shared indicator that glides between a list's items (NavList `indicator="slide"`, TabsList
 * `indicator="slide"`). Returns callback refs for the positioned container and for the indicator
 * element. The indicator must be `position: absolute; left/top: 0` with a 1px extent along `axis`
 * and `transform-origin` at its start: the hook sets `transform: translate(...) scale(...)` only (no
 * layout is animated, §9-style compositor-only motion) plus `opacity` (0 when no item is current).
 *
 * The current item is re-measured when the container's `data-state` / `data-current` /
 * `aria-current` attributes change (animated), and when the container or the current item resizes
 * (not animated, so the indicator tracks a label that is itself animating its width). The first
 * measurement and `prefers-reduced-motion: reduce` never animate: the indicator just moves.
 * Measuring uses bounding rects plus the container's scroll offset, so a scrollable list works.
 */
export function useSlidingIndicator<C extends HTMLElement = HTMLElement, I extends HTMLElement = HTMLElement>({
  enabled,
  axis,
  currentSelector,
  inset = 0,
  resize = "scale",
}: SlidingIndicatorOptions): { containerRef: (node: C | null) => void; indicatorRef: (node: I | null) => void } {
  const container = useRef<C | null>(null);
  const indicator = useRef<I | null>(null);
  const cleanup = useRef<(() => void) | null>(null);
  const settled = useRef(false);

  const attach = useCallback(() => {
    cleanup.current?.();
    cleanup.current = null;
    const root = container.current;
    const bar = indicator.current;
    if (!root || !bar || !enabled) return;
    let observed: Element | null = null;
    // Observing an element fires once straight away; only a real size change may re-measure, or
    // that initial notification would cancel the transition a current-item change just started.
    let lastSize = "";
    const sizeKey = () => `${root.clientWidth}x${root.clientHeight}|${observed?.getBoundingClientRect().width}x${observed?.getBoundingClientRect().height}`;
    const measure = (animate: boolean) => {
      const item = root.querySelector<HTMLElement>(currentSelector);
      if (item !== observed) {
        if (observed) ro.unobserve(observed);
        observed = item;
        if (item) ro.observe(item);
      }
      if (!item) {
        bar.style.opacity = "0";
        return;
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const run = animate && settled.current && !reduce;
      const t = "var(--duration-slow) var(--ease-standard)";
      bar.style.transition = run ? (resize === "size" ? `transform ${t}, width ${t}, height ${t}` : `transform ${t}`) : "none";
      const r = root.getBoundingClientRect();
      const i = item.getBoundingClientRect();
      const horizontal = axis === "x";
      const start = (horizontal ? i.left - r.left + root.scrollLeft : i.top - r.top + root.scrollTop) + inset;
      const size = Math.max(0, (horizontal ? i.width : i.height) - inset * 2);
      if (resize === "size") {
        bar.style.transform = horizontal ? `translateX(${start}px)` : `translateY(${start}px)`;
        bar.style[horizontal ? "width" : "height"] = `${size}px`;
      } else {
        bar.style.transform = horizontal ? `translateX(${start}px) scaleX(${size})` : `translateY(${start}px) scaleY(${size})`;
      }
      bar.style.opacity = "1";
      settled.current = true;
      lastSize = sizeKey();
    };
    const ro = new ResizeObserver(() => {
      const key = sizeKey();
      if (key === lastSize) return;
      lastSize = key;
      measure(false);
    });
    ro.observe(root);
    const mo = new MutationObserver(() => measure(true));
    mo.observe(root, { attributes: true, subtree: true, attributeFilter: ["data-state", "data-current", "aria-current"] });
    measure(false);
    cleanup.current = () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [enabled, axis, currentSelector, inset, resize]);

  const containerRef = useCallback(
    (node: C | null) => {
      container.current = node;
      attach();
    },
    [attach],
  );
  const indicatorRef = useCallback(
    (node: I | null) => {
      indicator.current = node;
      attach();
    },
    [attach],
  );
  useEffect(() => () => cleanup.current?.(), []);
  return { containerRef, indicatorRef };
}
