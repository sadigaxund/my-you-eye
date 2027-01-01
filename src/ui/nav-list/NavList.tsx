import { createContext, forwardRef, useContext, useEffect, useRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { SLIDING_INDICATOR_THICKNESS, useSlidingIndicator } from "../../lib/use-sliding-indicator";
import type { SlidingIndicatorThickness } from "../../lib/use-sliding-indicator";
import { createRovingKeyDownHandler, ensureRovingTabStop } from "./NavList.useRoving";

export type NavListOrientation = "vertical" | "horizontal";
/** `"item"` (default): each current item draws its own accent bar. `"slide"`: the list owns ONE bar that glides to the current item. */
export type NavListIndicator = "item" | "slide";

interface NavListContextValue {
  orientation: NavListOrientation;
  itemMaxWidth?: string;
  indicator: NavListIndicator;
}

const NavListContext = createContext<NavListContextValue>({ orientation: "vertical", indicator: "item" });

export function useNavListContext() {
  return useContext(NavListContext);
}

/** On touch: rows are 32px high and touch each other, so they keep that height. */
export interface NavListProps extends HTMLAttributes<HTMLElement> {
  /** Vertical (default) or horizontal row of items. Drives layout, the
   * roving-tabindex arrow-key axis, and the accent-bar edge on items. */
  orientation?: NavListOrientation;
  /** Optional cap on every item's label width (any CSS length, e.g. "10rem"). A longer label
   *  truncates with an ellipsis and shows the full text on hover (`title`) instead of wrapping.
   *  An item's own `labelMaxWidth` wins. Default: no cap. */
  itemMaxWidth?: string;
  /** Where the current item's accent bar lives. `"item"` (default): inside each item, so it jumps.
   *  `"slide"`: the list owns one bar, measured from the current item and moved with a transform
   *  (compositor-only; honours `prefers-reduced-motion` by moving without animation). Items draw no
   *  bar of their own, so no consumer CSS has to reach into them. */
  indicator?: NavListIndicator;
  /** `indicator="slide"` only. Cross-axis thickness of the bar: `"thin"` 1px, `"default"` 2px, `"thick"` 4px. */
  indicatorThickness?: SlidingIndicatorThickness;
  /** `indicator="slide"` only. Fully rounded bar ends. The bar then animates its position and length (translate +
   *  width/height) instead of stretching a 1px element, so the radius never distorts. Default false. */
  indicatorRounded?: boolean;
  /** Encouraged: identifies the landmark, e.g. "Settings" or "Table of
   * contents", since a bare `<nav>` is otherwise indistinguishable to
   * assistive tech from any other nav region on the page. */
  "aria-label"?: string;
}

/**
 * Unfilled navigation list (#41) — `role="navigation"` + list markup and
 * `aria-current`, not `Tabs`' `role="tablist"`/`aria-selected`. For a
 * sidebar, settings rail, or scroll-spy table of contents where activating
 * an item does not switch between mutually exclusive panels.
 *
 * Roving tabindex (see `NavList.useRoving.ts`) lives on the root: one
 * `onKeyDown` here handles ArrowUp/Down (vertical) or ArrowLeft/Right
 * (horizontal), Home and End, walking `[data-nav-list-item]` in document
 * order so items nested inside `NavListGroup`s participate too. There is no
 * per-item registration — an item's own `tabIndex` is `0` when `current`,
 * `-1` otherwise; a mount-time effect (no dependency array, matching
 * EditorTabBar's ref-based approach — there is no shared hook for this in
 * the repo) promotes the first enabled item to `tabIndex=0` if nothing is
 * already current, so the list always has exactly one tab stop.
 */
const NavList = forwardRef<HTMLElement, NavListProps>(
  ({ orientation = "vertical", itemMaxWidth, indicator = "item", indicatorThickness = "default", indicatorRounded = false, className, children, onKeyDown, ...props }, ref) => {
    const listRef = useRef<HTMLUListElement>(null);
    const handleKeyDown = createRovingKeyDownHandler(orientation);

    useEffect(() => {
      ensureRovingTabStop(listRef.current);
    });

    const slide = indicator === "slide";
    const horizontal = orientation === "horizontal";
    const { containerRef, indicatorRef } = useSlidingIndicator<HTMLElement, HTMLSpanElement>({
      enabled: slide,
      axis: horizontal ? "x" : "y",
      currentSelector: "[data-nav-list-item][data-current]",
      inset: horizontal ? 8 : 4,
      resize: indicatorRounded ? "size" : "scale",
    });
    const setNav = (node: HTMLElement | null) => {
      containerRef(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };

    return (
      <nav ref={setNav} data-orientation={orientation} className={cn(slide && "relative", className)} {...props}>
        <NavListContext.Provider value={{ orientation, itemMaxWidth, indicator }}>
          <ul
            ref={listRef}
            role="list"
            onKeyDown={(event) => {
              handleKeyDown(event);
              onKeyDown?.(event);
            }}
            className={cn(
              "m-0 list-none p-0",
              orientation === "vertical"
                ? "flex flex-col gap-px"
                : "flex flex-row items-center gap-inline",
            )}
          >
            {children}
          </ul>
          {slide && (
            <span
              ref={indicatorRef}
              aria-hidden="true"
              data-nav-list-indicator=""
              className={cn(
                "pointer-events-none absolute top-0 bg-primary opacity-0",
                horizontal
                  // eslint-disable-next-line no-restricted-syntax -- reason: the bar is moved by a measured offset from the left edge
                  ? cn("bottom-0 top-auto left-0 origin-left", SLIDING_INDICATOR_THICKNESS.horizontal[indicatorThickness], !indicatorRounded && "w-px")
                  : cn("start-0 origin-top", SLIDING_INDICATOR_THICKNESS.vertical[indicatorThickness], !indicatorRounded && "h-px"),
                indicatorRounded && "rounded-full",
              )}
            />
          )}
        </NavListContext.Provider>
      </nav>
    );
  },
);
NavList.displayName = "NavList";

export { NavList };
