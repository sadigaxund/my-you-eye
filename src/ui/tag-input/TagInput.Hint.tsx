import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Kbd } from "../kbd";
import { cn } from "../../lib/cn";

export interface HintSlotProps {
  /** The text input (it must be `w-full min-w-0` and own no flex sizing). */
  children: ReactNode;
  /** The current draft; the cap hides once the typed text reaches it. */
  draft: string;
  /** Whether Enter would add the draft (cap eligible). */
  show: boolean;
  /** Flex sizing of the typing line (min width), supplied by TagInput. */
  className?: string;
}

/**
 * The typing line of a TagInput that has `enterHint` (#198). The input sits in a relative box
 * and the Enter cap overlays that box's end, out of flow: showing or hiding it never moves a
 * chip or changes the field height. The cap hides when the typed text would run under it
 * (measured on an aria-hidden mirror span that carries the input's own font). Internal.
 */
export function HintSlot({ children, draft, show, className }: HintSlotProps) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const mirrorRef = useRef<HTMLSpanElement>(null);
  const capRef = useRef<HTMLSpanElement>(null);
  const [reached, setReached] = useState(false);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const mirror = mirrorRef.current;
    if (!box || !mirror || !show) return;
    const read = () => {
      const cap = capRef.current?.offsetWidth ?? 0;
      // 0.5rem breathing room between the last glyph and the cap.
      setReached(mirror.offsetWidth + 8 + cap > box.clientWidth);
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(box);
    return () => ro.disconnect();
  }, [draft, show]);

  return (
    // `relative`: anchors the absolutely positioned cap and the measuring mirror (§3a rule 5).
    <span ref={boxRef} className={cn("relative flex overflow-hidden", className)}>
      {children}
      <span ref={mirrorRef} aria-hidden="true" className="pointer-events-none invisible absolute start-0 top-0 whitespace-pre">
        {draft}
      </span>
      {show && (
        <span
          ref={capRef}
          aria-hidden="true"
          className={cn("pointer-events-none absolute end-0 top-1/2 -translate-y-1/2", reached && "invisible")}
        >
          <Kbd aria-hidden="true">↵</Kbd>
        </span>
      )}
    </span>
  );
}
