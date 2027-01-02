import { useEffect, useRef } from "react";
import type { FocusEvent, PointerEvent } from "react";
import { viewOf } from "../../lib/view-of";

/**
 * Keeps a Tooltip shut when its trigger's own press (or an overlay the press opened) hands
 * control back (#156, #171). Radix opens on focus and on the first pointer move after a
 * pointerleave; both fire spuriously after a menu/popover closes (focus returns to the trigger,
 * and the modal layer's pointer-events lock made the browser "leave" a trigger the pointer never
 * left). Handlers call `preventDefault()`, which Radix's composed handlers respect.
 *
 * - focus opens only for keyboard focus (`:focus-visible`), never on `(hover: none)` devices;
 * - after a pointerdown on the trigger, pointer moves stay shut until the pointer is geometrically
 *   outside the trigger (document pointermove vs its rect) or out of the window, and focus stays shut until a key is
 *   pressed (so focus returned after an outside click never opens it);
 * - after an Esc closed it, focus stays shut until the next key: one press can close the tooltip and
 *   the popover its trigger opened (#219), and the focus handed back must not bring the tooltip back.
 */
const useTooltipGuard = () => {
  const shut = useRef(false); // pointermove must not open (until the pointer leaves the trigger rect)
  const pointerMode = useRef(false); // focus must not open (until a key is pressed)
  const release = useRef<() => void>(() => {});
  useEffect(() => () => release.current(), []);
  return {
    onEscapeKeyDown: (escape: globalThis.KeyboardEvent) => {
      release.current();
      pointerMode.current = true;
      const doc = (escape.target as Node | null)?.ownerDocument ?? document;
      const done = (ev?: globalThis.KeyboardEvent) => {
        if (ev === escape) return;
        pointerMode.current = false;
        doc.removeEventListener("keydown", done, true);
        release.current = () => {};
      };
      release.current = done;
      doc.addEventListener("keydown", done, true);
    },
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      const el = e.currentTarget;
      const doc = el.ownerDocument;
      release.current();
      shut.current = pointerMode.current = true;
      const move = (ev: globalThis.PointerEvent) => {
        const r = el.getBoundingClientRect();
        if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) {
          shut.current = false;
          doc.removeEventListener("pointermove", move);
        }
      };
      // Straight out of the window from a button near its edge: no move outside the button is ever seen.
      // Nothing was entered then, unlike the "leave" a modal layer causes, which enters the page.
      const out = (ev: globalThis.PointerEvent) => {
        if (ev.relatedTarget) return;
        shut.current = false;
        doc.removeEventListener("pointerout", out);
      };
      const done = () => {
        shut.current = pointerMode.current = false;
        doc.removeEventListener("pointerout", out);
        doc.removeEventListener("pointermove", move);
        doc.removeEventListener("keydown", done, true);
        release.current = () => {};
      };
      release.current = done;
      doc.addEventListener("pointermove", move);
      doc.addEventListener("pointerout", out);
      doc.addEventListener("keydown", done, true);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      if (shut.current) e.preventDefault();
    },
    onFocus: (e: FocusEvent<HTMLElement>) => {
      // `target`, not `currentTarget`: a trigger may wrap the focused control (SegmentedControl's label around its radio).
      if (pointerMode.current || viewOf(e.target as Node).matchMedia("(hover: none)").matches || !(e.target as Element).matches(":focus-visible")) e.preventDefault();
    },
  };
};

export { useTooltipGuard };
