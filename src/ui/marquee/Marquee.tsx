import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

/** Overflow (px) below which the text is just ellipsized, not scrolled. */
const THRESHOLD = 4;
/** Seconds of rest added to the scroll time (the keyframes hold at both ends). */
const HOLD = 2.4;

export interface MarqueeProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The single line of text. */
  children: string;
  /** Scroll speed in px/s. Default 22. */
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
  ({ children, speed = 22, pauseOnHover = true, className, style, ...props }, forwardedRef) => {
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
    const vars = { "--marq-dist": `${over}px`, "--marq-dur": `${over / Math.max(speed, 1) + HOLD}s` } as CSSProperties;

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
          <span
            className={cn(
              "inline-block animate-marquee group-focus-within/marquee:[animation-play-state:paused]",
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
