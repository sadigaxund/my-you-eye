import { forwardRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, HTMLAttributes, MouseEvent, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { viewOf } from "../../lib/view-of";

/** Overflow (px) below which the text is just ellipsized, not scrolled. */
const THRESHOLD = 4;
const GAP_CLASS = { sm: "px-inline", md: "px-panel", lg: "px-panel-xl" } as const;
/** Share of each pass spent travelling; the keyframes hold 10% at each end, so 0.8. */
const TRAVEL_SHARE = 0.8;
const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex='-1'])";

/** Focusing a target that is scrolled out of view makes the browser scroll the clipped box; undo it on leave. */
function resetScroll(root: HTMLElement) {
  root.scrollLeft = 0;
  const clip = root.querySelector<HTMLElement>("[data-marq-clip]");
  if (clip) clip.scrollLeft = 0;
}

export interface MarqueeProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * The single line: a string, or inline nodes with several targets (the artists of a song, breadcrumb steps).
   * Nodes get no `title` (pass your own), each link is one Tab stop, and the line pauses while the pointer
   * or the focus is inside. Keep them inline and one line high.
   */
  children: ReactNode;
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
 * the text once: loop mode's duplicate copy is aria-hidden and inert (a click on it is passed to
 * the same target in the real copy).
 * Text strategy: truncate, with the full string in `title` when the content is a string.
 */
const Marquee = forwardRef<HTMLDivElement, MarqueeProps>(
  ({ children, speed, mode = "alternate", separator, gap = "md", fadeEdges = false, pauseOnHover = true, className, style, onBlur, title, ...props }, forwardedRef) => {
    const elRef = useRef<HTMLDivElement | null>(null);
    const [over, setOver] = useState(0);
    const [period, setPeriod] = useState(0);
    const [hasTargets, setHasTargets] = useState(false);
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
        const inner = el.querySelector<HTMLElement>("[data-marq-text]");
        const full = inner ? inner.offsetWidth : el.scrollWidth;
        setOver(Math.max(0, full - el.clientWidth));
        setHasTargets(el.querySelector(FOCUSABLE) !== null);
      };
      measure();
      const ro = new (viewOf(el).ResizeObserver)(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }, [children, loop]);

    const scrolling = !reduced && over > THRESHOLD;
    // The loop unit only exists once scrolling has started; measure it then (and when it changes).
    useLayoutEffect(() => {
      const unit = elRef.current?.querySelector("[data-marq-unit]") as HTMLElement | null;
      if (unit) setPeriod(unit.offsetWidth);
    }, [scrolling, children, gap, separator, loop]);
    // The second loop copy is inert, so a press on it lands on the track: hand it to the twin one period back.
    const onTrackClick = (e: MouseEvent<HTMLElement>) => {
      const unit = e.currentTarget.querySelector("[data-marq-unit]");
      if (!unit || unit.contains(e.target as Node) || !e.detail) return;
      const x = e.clientX - unit.getBoundingClientRect().width;
      const twin = [...unit.querySelectorAll<HTMLElement>(FOCUSABLE)].find((t) =>
        [...t.getClientRects()].some((r) => x >= r.left && x <= r.right && e.clientY >= r.top && e.clientY <= r.bottom));
      if (!twin) return;
      e.stopPropagation();
      twin.click();
    };
    const vars = { "--marq-dist": `${over}px`, "--marq-dur": `${loop ? period / pxPerSec : over / pxPerSec / TRAVEL_SHARE}s` } as CSSProperties;

    return (
      <div
        ref={setRef}
        title={title ?? (typeof children === "string" ? children : undefined)}
        data-scroll={scrolling}
        // Plain content needs a stop of its own to be paused by keyboard; links inside already are stops.
        tabIndex={scrolling && !hasTargets ? 0 : undefined}
        onBlur={(e) => {
          onBlur?.(e);
          if (!e.currentTarget.contains(e.relatedTarget)) resetScroll(e.currentTarget);
        }}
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
          <span data-marq-clip="" className={cn("block overflow-hidden", fadeEdges && "scroll-fade-x")}>
            <span
              onClick={hasTargets ? onTrackClick : undefined}
              className={cn(
                "flex w-max animate-marquee-loop will-change-transform backface-hidden [animation-duration:var(--marq-dur)] group-focus-within/marquee:[animation-play-state:paused]",
                pauseOnHover && "group-hover/marquee:[animation-play-state:paused]",
              )}
            >
              <span data-marq-unit className="flex shrink-0 items-center whitespace-nowrap">
                <span data-marq-text>{children}</span>
                <span aria-hidden className={GAP_CLASS[gap]}>{separator}</span>
              </span>
              <span aria-hidden inert className="flex shrink-0 items-center whitespace-nowrap">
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
            data-marq-text=""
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
