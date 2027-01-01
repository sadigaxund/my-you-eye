import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { viewOf } from "../../lib/view-of";

export interface ScrollSpyOptions {
  /** A section counts as reached once its top is less than this many px below the top of the scroll
   *  container. Keep it above the headings' scroll margin. Default 80. */
  offset?: number;
  /** The scroll container (element or ref). Default: the nearest scrolling ancestor of the first
   *  section, else the window. Also names the document to look in, for a pop-out window. */
  root?: HTMLElement | RefObject<HTMLElement | null> | null;
}

function scrollParent(element: Element): HTMLElement | null {
  const { body, documentElement } = element.ownerDocument;
  for (let node = element.parentElement; node && node !== body && node !== documentElement; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight && /auto|scroll|overlay/.test(viewOf(node).getComputedStyle(node).overflowY)) return node;
  }
  return null;
}

/** `within` is any element of the document holding the sections, for callers that have one. */
export function useSpy(ids: readonly string[], { offset = 80, root }: ScrollSpyOptions, within?: RefObject<Element | null>) {
  const [current, setCurrent] = useState<string>();
  const key = JSON.stringify(ids);

  useEffect(() => {
    const container = root && "current" in root ? root.current : (root ?? null);
    const doc = (container ?? within?.current)?.ownerDocument ?? document;
    const view = viewOf(doc.documentElement);
    const list = JSON.parse(key) as string[];
    let frame = 0;

    const measure = () => {
      frame = 0;
      const sections = list.map((id) => doc.getElementById(id)).filter((el) => el !== null);
      if (sections.length === 0) return setCurrent(undefined);
      const box = container ?? scrollParent(sections[0]);
      const scroller = box ?? doc.scrollingElement ?? doc.documentElement;
      const top = box ? box.getBoundingClientRect().top : 0;
      // At the very end the last sections can never reach the offset; the last one is what is being read.
      const atEnd = scroller.scrollTop > 0 && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1;
      const reached = atEnd ? sections[sections.length - 1] : sections.findLast((el) => el.getBoundingClientRect().top - top < offset);
      setCurrent(reached?.id);
    };
    const schedule = () => {
      frame ||= view.requestAnimationFrame(measure);
    };

    measure();
    // Capture on the document: scroll does not bubble, and this hears whichever container scrolls.
    doc.addEventListener("scroll", schedule, { capture: true, passive: true });
    view.addEventListener("resize", schedule, { passive: true });
    return () => {
      doc.removeEventListener("scroll", schedule, { capture: true });
      view.removeEventListener("resize", schedule);
      if (frame) view.cancelAnimationFrame(frame);
    };
  }, [key, offset, root, within]);

  return current;
}

/**
 * Scroll spy: the id of the section being read — the last one whose top has passed `offset`, and the
 * last one at the end of the scroll. `undefined` above the first section (and on the server).
 */
export function useScrollSpy(ids: readonly string[], options: ScrollSpyOptions = {}): string | undefined {
  return useSpy(ids, options);
}
