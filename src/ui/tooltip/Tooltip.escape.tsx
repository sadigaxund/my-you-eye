import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Trigger, Content } from "@radix-ui/react-tooltip";

/**
 * A tooltip never uses up an Esc (#219). Radix's tooltip content is a dismissable layer, and only
 * the highest layer hears Escape, so a dialog under an open tooltip is deaf to the first press.
 * A window capture listener runs before any layer's document listener: it closes the tooltip
 * synchronously, so the layer underneath is listening when the same event reaches the document.
 *
 * - The close is Radix's own (`CloseNow`), so `onOpenChange` and the provider's skip delay behave
 *   as usual. The exit animation is switched off, or the content would stay mounted, as a layer.
 * - One `flushSync` is enough: unmounting the layer also updates state from its ref, a synchronous
 *   update that takes the other layers' re-render (scheduled by Radix) along with it.
 */

// A second trigger that draws nothing and takes no ref: all it gets from Radix is the
// trigger's click handler, which closes the enclosing tooltip.
const CloseNow = ({ onClick, done }: { onClick?: (e: MouseEvent) => void; done: () => void }) => {
  const ran = useRef(false); // once per mount, also under StrictMode's double effects
  useLayoutEffect(() => {
    if (ran.current) return;
    ran.current = true;
    onClick?.({ defaultPrevented: false } as MouseEvent);
    done();
  }, []);
  return null;
};

type ContentProps = React.ComponentPropsWithoutRef<typeof Content>;

const EscapeContent = forwardRef<React.ComponentRef<typeof Content>, ContentProps>(
  ({ onEscapeKeyDown, ...props }, ref) => {
    const [node, setNode] = useState<HTMLDivElement | null>(null);
    const [closing, setClosing] = useState(false);
    const caller = useRef(onEscapeKeyDown);
    caller.current = onEscapeKeyDown;
    const handled = useRef<KeyboardEvent | null>(null);

    const setRefs = useCallback(
      (el: HTMLDivElement | null) => {
        setNode(el);
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      },
      [ref],
    );

    useEffect(() => {
      const view = node?.ownerDocument.defaultView;
      if (!node || !view) return;
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Escape" || e.defaultPrevented) return;
        handled.current = e;
        caller.current?.(e);
        if (e.defaultPrevented) return; // the caller keeps the tooltip
        const animation = node.style.animation;
        node.style.animation = "none";
        flushSync(() => setClosing(true));
        if (node.isConnected) node.style.animation = animation;
      };
      view.addEventListener("keydown", onKeyDown, true);
      return () => view.removeEventListener("keydown", onKeyDown, true);
    }, [node]);

    return (
      <>
        <Content
          ref={setRefs}
          {...props}
          // Radix calls this only if the layer is still there; never a second time for one press.
          onEscapeKeyDown={(e) => { if (handled.current !== e) caller.current?.(e); }}
        />
        {closing && (
          <Trigger asChild>
            <CloseNow done={() => setClosing(false)} />
          </Trigger>
        )}
      </>
    );
  },
);
EscapeContent.displayName = "TooltipEscapeContent";

export { EscapeContent };
