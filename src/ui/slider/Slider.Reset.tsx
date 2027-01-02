import { Button } from "../button";
import { cn } from "../../lib/cn";

export interface SliderResetProps {
  /** Accessible name, e.g. "Reset Bass to 0 dB". */
  label: string;
  /** True when the slider already sits at its default. */
  atDefault: boolean;
  onReset: () => void;
  /** "sm" (default): the 20px xs button. "md": 24px (`icon-sm`). */
  size?: "sm" | "md";
  className?: string;
}

// 44px wide on touch (#288), 4px of it on the track's or value's side and the rest past the end of the row. Also
// 44px high, unless the caller caps it (in the header, between this track and whatever stands above).
const RESET_TOUCH =
  "touch-target-capped [--reset-shift:calc(var(--spacing-touch-target)/2-50%-var(--spacing))] [--touch-shift-x:var(--reset-shift)] rtl:[--touch-shift-x:calc(var(--reset-shift)*-1)]";

/** The slider's reset-to-default affordance: a ghost icon Button (an undo arrow). */
export function SliderReset({ label, atDefault, onReset, size = "sm", className }: SliderResetProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size={size === "md" ? "icon-sm" : "icon-xs"}
      aria-label={label}
      title={label}
      disabled={atDefault}
      onClick={onReset}
      className={cn("ms-auto shrink-0", RESET_TOUCH, className)}
    >
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6.5h6a3.5 3.5 0 0 1 0 7H6" />
        <path d="M5.5 3.5 2.5 6.5l3 3" />
      </svg>
    </Button>
  );
}
