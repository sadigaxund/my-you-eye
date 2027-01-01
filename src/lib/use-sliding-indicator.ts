import { useCallback, useEffect, useRef } from "react";
import { viewOf } from "./view-of";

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

/** Properties that cannot move or resize an item: an animation made only of these is not a geometry animation. */
const PAINT_ONLY = new Set([
  "offset", "computedOffset", "easing", "composite",
  "opacity", "color", "backgroundColor", "background", "backgroundImage", "borderColor", "borderTopColor",
  "borderRightColor", "borderBottomColor", "borderLeftColor", "outlineColor", "outline", "boxShadow",
  "filter", "backdropFilter", "fill", "stroke", "textDecorationColor", "visibility", "caretColor", "accentColor",
]);

/** Finite, running animations under `root` that may change an item's box (excluding the indicator itself). */
function geometryAnimations(root: HTMLElement, bar: HTMLElement): Animation[] {
  if (typeof root.getAnimations !== "function") return [];
  return root.getAnimations({ subtree: true }).filter((a) => {
    const fx = a.effect as KeyframeEffect | null;
    const target = fx?.target;
    if (!fx || !target || target === bar || bar.contains(target)) return false;
    if (a.playState === "idle" || a.playState === "finished") return false;
    const t = fx.getComputedTiming();
    if (!Number.isFinite(t.endTime as number)) return false;
    return fx.getKeyframes().some((k) => Object.keys(k).some((p) => !PAINT_ONLY.has(p)));
  });
}

/** The timing of the animation that runs on the item itself (longest wins), or null when only siblings animate. */
function ownTiming(anims: Animation[], item: HTMLElement) {
  let best: { duration: number; delay: number; easing: string } | null = null;
  for (const a of anims) {
    const fx = a.effect as KeyframeEffect;
    if (!fx.target || !item.contains(fx.target)) continue;
    const t = fx.getComputedTiming();
    const d = Number(t.duration);
    if (!Number.isFinite(d) || (best && d <= best.duration)) continue;
    best = { duration: d, delay: Number(t.delay) || 0, easing: fx.getTiming().easing ?? "ease" };
  }
  return best;
}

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
    const rootKey = () => `${root.clientWidth}x${root.clientHeight}`;
    const sizeKey = () => `${rootKey()}|${observed?.getBoundingClientRect().width}x${observed?.getBoundingClientRect().height}`;
    // A glide toward the item's END box is running: the item's own animation resizes it every frame,
    // and those ResizeObserver callbacks must neither cancel the glide nor re-measure.
    let gliding = 0;
    let glideToken = 0;
    let target = { start: 0, size: 0 };
    const place = (start: number, size: number, horizontal: boolean) => {
      target = { start, size };
      if (resize === "size") {
        bar.style.transform = horizontal ? `translateX(${start}px)` : `translateY(${start}px)`;
        bar.style[horizontal ? "width" : "height"] = `${size}px`;
      } else {
        bar.style.transform = horizontal ? `translateX(${start}px) scaleX(${size})` : `translateY(${start}px) scaleY(${size})`;
      }
    };
    const box = (item: HTMLElement) => {
      const r = root.getBoundingClientRect();
      const i = item.getBoundingClientRect();
      const horizontal = axis === "x";
      return {
        horizontal,
        start: (horizontal ? i.left - r.left + root.scrollLeft : i.top - r.top + root.scrollTop) + inset,
        size: Math.max(0, (horizontal ? i.width : i.height) - inset * 2),
      };
    };
    // The item's box once every given animation has finished: seek each to its end, read, restore
    // synchronously (no finish event can fire in between).
    const endBox = (item: HTMLElement, anims: Animation[]) => {
      const saved = anims.map((a) => a.currentTime);
      anims.forEach((a) => {
        a.currentTime = a.effect?.getComputedTiming().endTime ?? 0;
      });
      const b = box(item);
      anims.forEach((a, k) => {
        a.currentTime = saved[k];
      });
      return b;
    };
    const measure = (animate: boolean) => {
      const item = root.querySelector<HTMLElement>(currentSelector);
      if (item !== observed) {
        if (observed) ro.unobserve(observed);
        observed = item;
        if (item) ro.observe(item);
      }
      if (!item) {
        gliding = 0;
        bar.style.opacity = "0";
        return;
      }
      const reduce = viewOf(root).matchMedia("(prefers-reduced-motion: reduce)").matches;
      const run = animate && settled.current && !reduce;
      const token = ++glideToken;
      gliding = 0;
      // Geometry animations running anywhere under the container (the item's or a sibling's): the
      // item's END box is what the bar must glide to, on the item's own timing when it has one.
      const anims = animate && settled.current ? geometryAnimations(root, bar) : [];
      let b: ReturnType<typeof box>;
      let timing: { duration: number; delay: number; easing: string } | null = null;
      if (anims.length) {
        b = endBox(item, anims);
        timing = ownTiming(anims, item);
        gliding = token;
      } else {
        b = box(item);
      }
      const dur = timing ? `${timing.duration}ms ${timing.easing} ${timing.delay}ms` : "var(--duration-slow) var(--ease-standard)";
      bar.style.transition = run ? (resize === "size" ? `transform ${dur}, width ${dur}, height ${dur}` : `transform ${dur}`) : "none";
      place(b.start, b.size, b.horizontal);
      bar.style.opacity = "1";
      settled.current = true;
      lastSize = sizeKey();
      if (gliding === token) {
        // When every animation under the container is done, one last check: snap if the item
        // did not land where the end box said (content changed mid-glide).
        const done = () => {
          if (gliding !== token) return;
          gliding = 0;
          const cur = root.querySelector<HTMLElement>(currentSelector);
          if (!cur) return;
          const n = box(cur);
          if (Math.abs(n.start - target.start) > 0.5 || Math.abs(n.size - target.size) > 0.5) {
            bar.style.transition = "none";
            place(n.start, n.size, n.horizontal);
          }
          lastSize = sizeKey();
        };
        void Promise.allSettled(anims.map((a) => a.finished)).then(done);
      }
    };
    const ro = new (viewOf(root).ResizeObserver)(() => {
      const key = sizeKey();
      if (key === lastSize) return;
      if (gliding) {
        // The item's own animation also resizes a content-sized container every frame. Re-read the END
        // box: unchanged means ignore; moved means a real container/window resize, so jump to the new end
        // box (no transition) and keep ignoring the animation's own frames.
        lastSize = key;
        const cur = root.querySelector<HTMLElement>(currentSelector);
        const anims = cur ? geometryAnimations(root, bar) : [];
        if (cur && anims.length) {
          const e = endBox(cur, anims);
          if (Math.abs(e.start - target.start) > 0.5 || Math.abs(e.size - target.size) > 0.5) {
            bar.style.transition = "none";
            place(e.start, e.size, e.horizontal);
          }
          return;
        }
        gliding = 0;
      }
      lastSize = key;
      measure(false);
    });
    ro.observe(root);
    const mo = new (viewOf(root).MutationObserver)(() => measure(true));
    mo.observe(root, { attributes: true, subtree: true, attributeFilter: ["data-state", "data-current", "aria-current"] });
    // A change of `dir` above the list moves the items without resizing or re-marking any of them.
    const turned = new (viewOf(root).MutationObserver)(() => measure(false));
    for (let el: Element | null = root; el; el = el.parentElement) turned.observe(el, { attributes: true, attributeFilter: ["dir"] });
    measure(false);
    cleanup.current = () => {
      turned.disconnect();
      ro.disconnect();
      mo.disconnect();
    };
  }, [enabled, axis, currentSelector, inset, resize]);

  // A caller often passes a fresh ref function every render (NavList's `setNav`), which React answers
  // with `old(null)` then `new(node)` on the SAME node. Re-attaching then would drop the observers
  // after the commit's attribute change was already missed and snap the indicator with `measure(false)`.
  // So a `null` call is ignored (the unmount cleanup below does the detaching) and the same node
  // coming back is a no-op.
  const attachedWith = useRef<typeof attach | null>(null);
  const bind = useCallback(
    (slot: "container" | "indicator", node: HTMLElement | null) => {
      const target = slot === "container" ? container : indicator;
      if (node === null) return;
      if (target.current === node && attachedWith.current === attach) return;
      target.current = node as never;
      attachedWith.current = attach;
      attach();
    },
    [attach],
  );
  const containerRef = useCallback((node: C | null) => bind("container", node), [bind]);
  const indicatorRef = useCallback((node: I | null) => bind("indicator", node), [bind]);
  // Strict Mode runs mount -> cleanup -> mount without re-calling the refs: re-attach on the effect too.
  useEffect(() => {
    attach();
    return () => {
      cleanup.current?.();
      cleanup.current = null;
    };
  }, [attach]);
  return { containerRef, indicatorRef };
}
