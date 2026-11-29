import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";

/** Overflow (px) below which the text is just ellipsized, not scrolled. */
const THRESHOLD = 4;
const GAP_CLASS = { sm: "px-inline", md: "px-panel", lg: "px-panel-xl" } as const;
/** Share of each pass spent travelling; the keyframes hold 10% at each end, so 0.8. */
const TRAVEL_SHARE = 0.8;

export interface MarqueeProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The single line of text. */
  children: string;
  /** Scroll speed in px/s. Default 30 (`alternate`) / 40 (`loop`, where slower reads as stepping). */
  speed?: number;
  /**
   * `alternate` (default): scroll to the end and back, resting at both ends.
   * `loop`: one direction forever, text + seam + text, no rest and no jump at the seam.
   */
  mode?: "alternate" | "loop";
  /** Loop only: node drawn at the seam between the two copies (e.g. a small dot). */
  separator?: ReactNode;
  /** Loop only: space around the seam, from the spacing tokens. Default "md". */
  gap?: "sm" | "md" | "lg";
  /** Loop only: fade both clipped edges with a token-sized mask. Default false. */
  fadeEdges?: boolean;
  /** Pause while the pointer is over it (keyboard focus always pauses). Default true. */
  pauseOnHover?: boolean;
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useLayoutEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * Single-line text that shows an ellipsis when it fits or motion is reduced, and
 * scrolls (back and forth, or `mode="loop"` one way forever) only when it is clipped. A ResizeObserver decides, so
 * resizing the container starts or stops the animation live. Screen readers read
 * the text once: loop mode's duplicate copy is aria-hidden.
 * Text strategy: truncate, with the full string in `title`.
 */
const Marquee = forwardRef<HTMLDivElement, MarqueeProps>(
  ({ children, speed, mode = "alternate", separator, gap = "md", fadeEdges = false, pauseOnHover = true, className, style, ...props }, forwardedRef) => {
    const elRef = useRef<HTMLDivElement | null>(null);
    const [over, setOver] = useState(0);
    const [period, setPeriod] = useState(0);
    const loop = mode === "loop";
    const pxPerSec = Math.max(speed ?? (loop ? 40 : 30), 1);
    const reduced = useReducedMotion();

    const setRef = useCallback(
      (node: HTMLDivElement | null) => {
        elRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    useLayoutEffect(() => {
      const el = elRef.current;
      if (!el) return;
      const measure = () => {
        const inner = loop
          ? (el.querySelector("[data-marq-text]") as HTMLElement | null)
          : (el.firstElementChild as HTMLElement | null);
        const full = inner ? inner.offsetWidth : el.scrollWidth;
        setOver(Math.max(0, full - el.clientWidth));
      };
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, [children, loop]);

    const scrolling = !reduced && over > THRESHOLD;
    // The loop unit only exists once scrolling has started; measure it then (and when it changes).
    useLayoutEffect(() => {
      const unit = elRef.current?.querySelector("[data-marq-unit]") as HTMLElement | null;
      if (unit) setPeriod(unit.offsetWidth);
    }, [scrolling, children, gap, separator, loop]);
    const vars = { "--marq-dist": `${over}px`, "--marq-dur": `${loop ? period / pxPerSec : over / pxPerSec / TRAVEL_SHARE}s` } as CSSProperties;

    return (
      <div
        ref={setRef}
        title={children}
        data-scroll={scrolling}
        tabIndex={scrolling ? 0 : undefined}
        className={cn(
          "group/marquee block min-w-0 max-w-full truncate",
          scrolling && "rounded-ui-sm focus-ring",
          className,
        )}
        style={{ ...vars, ...style }}
        {...props}
      >
        {scrolling && loop ? (
          // Loop: two identical units (text + seam) in a track translated by -50%, which is exactly
          // one unit wide, so the seam is sub-pixel exact with nothing to measure. The second copy
          // and both seams are decorative and aria-hidden.
          <span className={cn("block overflow-hidden", fadeEdges && "scroll-fade-x")}>
            <span
              className={cn(
                "flex w-max animate-marquee-loop will-change-transform backface-hidden [animation-duration:var(--marq-dur)] group-focus-within/marquee:[animation-play-state:paused]",
                pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
              )}
            >
              <span data-marq-unit className="flex shrink-0 items-center whitespace-nowrap">
                <span data-marq-text>{children}</span>
                <span aria-hidden className={GAP_CLASS[gap]}>{separator}</span>
              </span>
              <span aria-hidden className="flex shrink-0 items-center whitespace-nowrap">
                <span>{children}</span>
                <span className={GAP_CLASS[gap]}>{separator}</span>
              </span>
            </span>
          </span>
        ) : scrolling ? (
          // `animate-marquee` is a theme token, so its `var(--marq-dur, 8s)` is resolved at :root
          // (where the per-instance var is unset) and every instance ran at 8s regardless of
          // distance. The explicit animation-duration below re-reads it on the element.
          <span
            className={cn(
              "inline-block animate-marquee will-change-transform backface-hidden [animation-duration:var(--marq-dur)] group-focus-within/marquee:[animation-play-state:paused]",
              pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
            )}
          >
            {children}
          </span>
        ) : (
          children
        )}
      </div>
    );
  },
);
Marquee.displayName = "Marquee";

export { Marquee };
