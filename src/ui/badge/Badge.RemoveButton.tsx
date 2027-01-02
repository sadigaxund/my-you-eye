import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button";

/** Classes for a Badge root that hosts a remove button: the root drops overflow-hidden (it
 *  would clip the 24px hit area and focus ring); the label slot carries containment instead. */
export const REMOVABLE_ROOT = "gap-1 overflow-visible";

// Hit area: the visible button stays 20px; a 24px ::after square (centred) is the target. On touch an app whose
// chips stand apart can lift it with --chip-remove-touch (#288).
// Negative y margins keep the height at the chip's min-h; text-inherit + a currentColor hover
// tint work on every variant and tone.
const REMOVE_BUTTON =
  "relative -my-1 -me-1.5 shrink-0 text-inherit after:absolute after:left-1/2 after:top-1/2 after:size-6 after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] pointer-coarse:after:size-[var(--chip-remove-touch,calc(var(--spacing)*6))]";

/** Hover colour of the x button: `tint` is the chip's own colour at 15%, `strong` at 20% (Badge picks it
 *  on soft chips); `danger` and `soft` use the danger / fg-soft tokens (`danger` also turns the glyph red). */
export type RemoveHover = "tint" | "strong" | "danger" | "soft";
const HOVER: Record<RemoveHover, string> = {
  tint: "hover:bg-current/15",
  strong: "hover:bg-current/20",
  danger: "hover:bg-danger/15 hover:text-danger-text",
  soft: "hover:bg-fg-soft",
};

export interface RemoveButtonProps {
  /** Replaces the default 8px stroke x; it brings its own size class or takes the button's icon size. */
  icon?: ReactNode;
  hover?: RemoveHover;
  /** Hover/focus shape: 4px (`rounded-ui-sm`) unless the chip is `sm`, whose button keeps the ghost radius. */
  round?: boolean;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tabIndex?: number;
  onMouseDown?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
}

/** The x button of a removable chip. The single implementation behind Badge `onRemove` and
 *  TagInput chips, so the two cannot drift. Internal (not exported from the package). */
export function RemoveButton({ icon, hover = "tint", round, label, onClick, disabled, tabIndex, onMouseDown, className }: RemoveButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      tabIndex={tabIndex}
      disabled={disabled}
      className={cn(REMOVE_BUTTON, round && "rounded-ui-sm", HOVER[hover], className)}
      onMouseDown={onMouseDown}
      onClick={onClick}
    >
      {icon ?? (
        <svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round">
          <path d="M1 1l6 6M7 1l-6 6" />
        </svg>
      )}
    </Button>
  );
}
