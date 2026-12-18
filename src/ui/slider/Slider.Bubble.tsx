import type { CSSProperties, ReactNode } from "react";
import { cn } from "../../lib/cn";

export interface SliderBubbleProps {
  /** Knob position as a 0-1 fraction of the track. */
  pct: number;
  padding?: "default" | "compact";
  /** CSS length between the thumb's top edge and the bubble; default `--spacing-tight`. */
  offset?: string;
  /** `false`: appears and disappears at once instead of fading over `--duration-fast`. */
  fade?: boolean;
  children: ReactNode;
}

/** The Tooltip-styled value label of `readout="bubble"`. Its parent is `group/slider relative` and
 *  sets `--slider-thumb`; this overlays (absolute), so it never shifts layout. */
export function SliderBubble({ pct, padding = "default", offset, fade = true, children }: SliderBubbleProps) {
  return (
    <span
      aria-hidden="true"
      style={{ "--slider-pct": pct, ...(offset ? { "--slider-bubble-gap": offset } : null) } as CSSProperties}
      className={cn(
        // Tooltip's surface. Centre = thumb/2 + (100% - thumb) * pct; sits just above the thumb.
        "pointer-events-none absolute z-[var(--z-overlay)] -translate-x-1/2 whitespace-nowrap tabular-nums rtl:translate-x-1/2",
        "start-[calc(var(--slider-thumb)/2+(100%-var(--slider-thumb))*var(--slider-pct))] bottom-[calc(50%+var(--slider-thumb)/2+var(--slider-bubble-gap,var(--spacing-tight)))]",
        "backdrop-blur-ui overflow-hidden rounded-ui-sm border border-border bg-bg text-xs text-fg shadow-lg",
        padding === "compact" ? "px-2 py-0.5" : "px-2.5 py-1",
        "opacity-0",
        fade && "transition-opacity duration-[var(--duration-fast)] motion-reduce:transition-none",
        "group-hover/slider:opacity-100 group-has-[:focus-visible]/slider:opacity-100 group-has-[:active]/slider:opacity-100",
      )}
    >
      {children}
    </span>
  );
}
