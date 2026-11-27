import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

/** Overflow (px) below which the text is just ellipsized, not scrolled. */
const THRESHOLD = 4;
/** Share of each pass spent travelling; the keyframes hold 10% at each end, so 0.8. */
const TRAVEL_SHARE = 0.8;

export interface MarqueeProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The single line of text. */
  children: string;
  /** Scroll speed in px/s. Default 30. */
  speed?: number;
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
 * scrolls back and forth only when it is clipped. A ResizeObserver decides, so
 * resizing the container starts or stops the animation live. The text exists once
 * in the DOM (no duplicated loop copy), so screen readers read it once.
 * Text strategy: truncate, with the full string in `title`.
 */
const Marquee = forwardRef<HTMLDivElement, MarqueeProps>(
  ({ children, speed = 30, pauseOnHover = true, className, style, ...props }, forwardedRef) => {
    const elRef = useRef<HTMLDivElement | null>(null);
    const [over, setOver] = useState(0);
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
        const inner = el.firstElementChild as HTMLElement | null;
        const full = inner ? inner.offsetWidth : el.scrollWidth;
        setOver(Math.max(0, full - el.clientWidth));
      };
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, [children]);

    const scrolling = !reduced && over > THRESHOLD;
    const vars = { "--marq-dist": `${over}px`, "--marq-dur": `${over / Math.max(speed, 1) / TRAVEL_SHARE}s` } as CSSProperties;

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
        {scrolling ? (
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
