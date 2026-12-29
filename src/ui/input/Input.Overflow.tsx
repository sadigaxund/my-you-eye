import { useEffect, useLayoutEffect, useRef } from "react";
import { viewOf } from "../../lib/view-of";

// The drawn copy of a field's value (#232). Loaded only when Input's `overflow` is "fade" or "glide".
// The real input stays as it is; while it is not focused and its value does not fit, this copy lies
// exactly over its text (same box, padding and font, read from the input) and the input's own text is
// transparent (Input.tsx's `data-overflow` classes). Everything is written to the DOM directly: the
// value may change without a render (uncontrolled, form reset, `ref.current.value = ...`).
const GLIDE_PX_PER_S = 70;
const GLIDE_DELAY_MS = 600;
const GLIDE_HOLD_MS = 900;
/** Types whose visible text is the value itself; any other type behaves as "clip". */
const TEXT_TYPES = ["text", "search", "url", "email", "tel"];
const COPIED = [
  "fontFamily", "fontSize", "fontWeight", "fontStyle", "fontStretch", "fontVariant", "fontFeatureSettings",
  "fontVariationSettings", "letterSpacing", "wordSpacing", "textTransform", "textIndent", "textShadow",
  "textRendering", "lineHeight", "color", "opacity", "direction", "textAlign",
  "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
  "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth",
] as const;

export interface InputOverflowProps {
  input: HTMLInputElement | null;
  glide: boolean;
}

interface Copy {
  sync: () => void;
}

/** Wires one input to its copy; returns `sync` (call after anything that may change the text) and a cleanup. */
function attach(input: HTMLInputElement, box: HTMLSpanElement, glide: boolean): Copy & { detach: () => void } {
  const view = viewOf(input);
  const doc = input.ownerDocument;
  const clip = box.firstElementChild as HTMLSpanElement;
  const text = clip.firstElementChild as HTMLSpanElement;
  let last: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let later: ReturnType<typeof setTimeout> | undefined;
  let runs: Animation[] = [];

  const stop = () => {
    clearTimeout(timer);
    runs.forEach((r) => r.cancel());
    runs = [];
  };
  const overflow = () => text.offsetWidth - clip.clientWidth;

  const run = () => {
    const over = overflow();
    if (over <= 0 || runs.some((r) => r.playState === "running") || doc.activeElement === input) return;
    if (view.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof text.animate !== "function") return;
    stop();
    const move = (over / GLIDE_PX_PER_S) * 1000;
    const duration = 2 * move + GLIDE_HOLD_MS;
    const there = view.getComputedStyle(input).direction === "rtl" ? over : -over;
    const frames = (from: Keyframe, to: Keyframe): Keyframe[] => [
      { ...from, offset: 0, easing: "ease-in-out" },
      { ...to, offset: move / duration },
      { ...to, offset: (move + GLIDE_HOLD_MS) / duration, easing: "ease-in-out" },
      { ...from, offset: 1 },
    ];
    runs = [
      text.animate(frames({ transform: "translateX(0px)" }, { transform: `translateX(${there}px)` }), duration),
      // The fade slides off the box as the text arrives at its end, so the last letters are readable.
      clip.animate(frames({ maskSize: "100% 100%" }, { maskSize: "calc(100% + var(--input-overflow-fade)) 100%" }), duration),
    ];
  };

  const sync = () => {
    const { value } = input;
    const changed = value !== last;
    last = value;
    if (changed) stop();
    const usable = value !== "" && TEXT_TYPES.includes(input.type);
    text.textContent = usable ? value : "";
    let fits = true;
    if (usable) {
      const style = view.getComputedStyle(input);
      for (const key of COPIED) box.style[key] = style[key];
      const at = input.getBoundingClientRect();
      const from = box.parentElement!.getBoundingClientRect();
      // Undo an ancestor's `scale` (a dialog zooming in), which the rects include.
      const ratio = input.offsetWidth ? at.width / input.offsetWidth : 1;
      const scale = Math.abs(ratio - 1) < 0.02 ? 1 : ratio;
      box.style.left = `${(at.left - from.left) / scale}px`;
      box.style.top = `${(at.top - from.top) / scale}px`;
      box.style.width = `${at.width / scale}px`;
      box.style.height = `${at.height / scale}px`;
      const rtl = style.direction === "rtl";
      clip.style.maskImage = `linear-gradient(to ${rtl ? "left" : "right"}, black calc(100% - var(--input-overflow-fade)), transparent)`;
      clip.style.maskPosition = rtl ? "right" : "left";
      // A search field keeps room for its clear button (1em wide, 2px before it).
      clip.style.marginInlineEnd = input.type === "search" ? "calc(1em + 2px)" : "";
      fits = overflow() <= 0;
    }
    input.toggleAttribute("data-overflow", !fits);
    box.style.visibility = fits ? "hidden" : "visible";
    if (fits) stop();
    else if (changed && glide && doc.activeElement !== input) {
      clearTimeout(timer);
      timer = setTimeout(run, GLIDE_DELAY_MS);
    }
  };

  // A press during a glide: scroll the input to where the copy is, so the caret lands where clicked.
  const press = () => {
    if (!runs.length) return;
    const shift = new view.DOMMatrix(view.getComputedStyle(text).transform).m41;
    stop();
    input.scrollLeft = -shift;
  };
  const soon = (ms: number) => {
    clearTimeout(later);
    later = setTimeout(sync, ms);
  };
  const reset = (e: Event) => {
    if (e.target === input.form) soon(0); // the event fires before the values are restored
  };
  const listeners: [string, () => void][] = [
    ["input", sync], ["change", sync], ["blur", sync], ["focus", stop], ["pointerdown", press],
    // Computed styles read mid-transition are the old ones (reduced motion gives every change a
    // 0.01ms transition; a theme switch restyles this way): read again when it ends.
    ["transitionend", sync], ["transitioncancel", sync],
    ...(glide ? ([["pointerenter", run]] as [string, () => void][]) : []),
  ];
  listeners.forEach(([type, fn]) => input.addEventListener(type, fn));
  doc.addEventListener("reset", reset, true);
  doc.fonts?.addEventListener("loadingdone", sync);

  // `input.value = x` fires no event: wrap the element's own setter (React's tracker, if any).
  const own = Object.getOwnPropertyDescriptor(input, "value");
  const base = own ?? Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype, "value")!;
  Object.defineProperty(input, "value", {
    configurable: true,
    enumerable: base.enumerable,
    get: () => base.get!.call(input) as string,
    set: (v: string) => {
      base.set!.call(input, v);
      sync();
    },
  });

  const size = typeof view.ResizeObserver === "undefined" ? null : new view.ResizeObserver(sync);
  size?.observe(input);
  // Theme, font and direction switches restyle the input without resizing it.
  const root = new view.MutationObserver(() => {
    sync();
    soon(100); // once more, for styles that were still on their way
  });
  root.observe(doc.documentElement, { attributes: true });

  const detach = () => {
    stop();
    clearTimeout(later);
    size?.disconnect();
    root.disconnect();
    listeners.forEach(([type, fn]) => input.removeEventListener(type, fn));
    doc.removeEventListener("reset", reset, true);
    doc.fonts?.removeEventListener("loadingdone", sync);
    if (own) Object.defineProperty(input, "value", own);
    else delete (input as { value?: string }).value;
    input.removeAttribute("data-overflow");
  };
  return { sync, detach };
}

export default function InputOverflow({ input, glide }: InputOverflowProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const copy = useRef<Copy | null>(null);
  useLayoutEffect(() => {
    if (!input || !ref.current) return;
    const attached = attach(input, ref.current, glide);
    copy.current = attached;
    attached.sync();
    return () => {
      copy.current = null;
      attached.detach();
    };
  }, [input, glide]);
  // Any re-render of the Input may have changed the value, the classes or the slots' padding.
  useEffect(() => copy.current?.sync());
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none invisible absolute z-[1] box-border flex flex-col justify-center border-solid border-transparent transition-none peer-focus:invisible! peer-autofill:invisible! forced-colors:hidden"
    >
      <span className="block shrink-0 overflow-hidden whitespace-pre transition-none [mask-repeat:no-repeat]">
        <span className="block w-max min-w-full transition-none" />
      </span>
    </span>
  );
}
