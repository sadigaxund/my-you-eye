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
      className={cn("ms-auto shrink-0", className)}
    >
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6.5h6a3.5 3.5 0 0 1 0 7H6" />
        <path d="M5.5 3.5 2.5 6.5l3 3" />
      </svg>
    </Button>
  );
}
