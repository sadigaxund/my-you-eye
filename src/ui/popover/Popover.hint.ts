import { cloneElement, createContext, isValidElement, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactElement, Ref } from "react";

/**
 * `kind="hint"` (#251). The app says it once, on `PopoverContent`: the content, which React renders
 * also while the popover is shut, tells the Root, and the Root tells the trigger.
 */
interface Hint {
  /** The content is a hint. */
  hint: boolean;
  /** The hint's id while it is open. */
  id: string | undefined;
  setHint: (hint: boolean) => void;
  setId: (id: string | undefined) => void;
}

const HintContext = /* @__PURE__ */ createContext<Hint | null>(null);

function useHintState(): Hint {
  const [hint, setHint] = useState(false);
  const [id, setId] = useState<string>();
  return useMemo(() => ({ hint, id, setHint, setId }), [hint, id]);
}

type TriggerProps = { asChild?: boolean; children?: React.ReactNode; "aria-describedby"?: string; "aria-haspopup"?: React.AriaAttributes["aria-haspopup"] };

/** For a hint: no `aria-haspopup="dialog"`, and the text joins the caller's own description. Else the props as given. */
function useHintTrigger<P extends TriggerProps>(props: P): P {
  const state = useContext(HintContext);
  if (!state?.hint) return props;
  // With `asChild` the child's own attribute would win over ours, so it is joined and written back.
  const child = props.asChild && isValidElement(props.children) ? (props.children as ReactElement<TriggerProps>) : null;
  const own = child?.props["aria-describedby"];
  const described = [props["aria-describedby"], own, state.id].filter(Boolean).join(" ") || undefined;
  return {
    ...props,
    "aria-haspopup": props["aria-haspopup"], // undefined takes Radix's "dialog" off
    "aria-describedby": described,
    // The key is enough: `aria-describedby={undefined}` on the child wins too.
    ...(child && "aria-describedby" in child.props ? { children: cloneElement(child, { "aria-describedby": described }) } : {}),
  };
}

type AutoFocus = ((event: Event) => void) | undefined;

/** The content's side: declares the kind, reports its id while open, and leaves the focus where it is. */
function useHintContent<T extends HTMLElement>(hint: boolean, forwarded: Ref<T>) {
  const state = useContext(HintContext);
  const { setHint, setId } = state ?? {};
  useLayoutEffect(() => setHint?.(hint), [setHint, hint]);
  const observer = useRef<MutationObserver | null>(null);
  const node = useRef<T | null>(null);
  const ref = useCallback(
    (el: T | null) => {
      observer.current?.disconnect();
      node.current = el;
      if (hint && setId) {
        const read = () => setId(el?.dataset.state === "open" ? el.id : undefined);
        read();
        if (el) {
          observer.current = new MutationObserver(read);
          observer.current.observe(el, { attributeFilter: ["data-state", "id"] });
        }
      }
      if (typeof forwarded === "function") forwarded(el);
      else if (forwarded) forwarded.current = el;
    },
    [hint, setId, forwarded],
  );

  return {
    ref,
    onOpenAutoFocus: (caller: AutoFocus) => (e: Event) => {
      caller?.(e);
      e.preventDefault();
    },
    /** Focus that is somewhere (the button, or wherever Tab went) stays there. */
    onCloseAutoFocus: (caller: AutoFocus) => (e: Event) => {
      caller?.(e);
      const doc = (e.target as Node | null)?.ownerDocument ?? document;
      if (doc.activeElement && doc.activeElement !== doc.body) e.preventDefault();
    },
  };
}

export { HintContext, useHintState, useHintTrigger, useHintContent };
