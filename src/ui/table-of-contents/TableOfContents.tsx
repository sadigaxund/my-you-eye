import { forwardRef, useCallback, useRef } from "react";
import { NavList, NavListItem, type NavListProps } from "../nav-list";
import { useSpy, type ScrollSpyOptions } from "./useScrollSpy";

export interface TableOfContentsProps extends Omit<NavListProps, "children" | "orientation">, ScrollSpyOptions {
  /** The sections, in document order, e.g. from `markdownHeadings(content)`. Each `id` must be an
   *  element on the page; `level` (1-6) sets the indent. Empty renders nothing. */
  headings: readonly { id: string; text: string; level?: number }[];
}

/** Indent per level below the shallowest one in the list, capped at three steps. */
const INDENT = [undefined, "ps-6", "ps-9", "ps-12"];

/**
 * A contents list with a scroll spy: `NavList` links to `#id`, the section being read marked
 * `aria-current="true"`. A router that owns the URL hash can intercept the click (`onClick`).
 */
const TableOfContents = forwardRef<HTMLElement, TableOfContentsProps>(
  ({ headings, offset, root, indicator = "slide", "aria-label": label = "Table of contents", ...props }, ref) => {
    const navRef = useRef<HTMLElement | null>(null);
    const current = useSpy(headings.map((h) => h.id), { offset, root }, navRef);
    const setRef = useCallback(
      (node: HTMLElement | null) => {
        navRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    if (headings.length === 0) return null;
    const top = Math.min(...headings.map((h) => h.level ?? 1));

    return (
      <NavList ref={setRef} indicator={indicator} itemMaxWidth="100%" aria-label={label} {...props}>
        {headings.map((h) => (
          <NavListItem
            key={h.id}
            href={`#${h.id}`}
            current={h.id === current}
            currentType="true"
            className={INDENT[Math.min((h.level ?? 1) - top, INDENT.length - 1)]}
          >
            {h.text}
          </NavListItem>
        ))}
      </NavList>
    );
  },
);
TableOfContents.displayName = "TableOfContents";

export { TableOfContents };
