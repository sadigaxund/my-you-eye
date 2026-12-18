import type { KeyboardEvent, MouseEvent } from "react";
import { badgeVariants } from "../badge";
import type { BadgeProps } from "../badge";
import { cn } from "../../lib/cn";
import { REMOVABLE_ROOT, RemoveButton } from "../badge/Badge.RemoveButton";

export interface TagChipProps {
  value: string;
  tone?: BadgeProps["variant"];
  size: "sm" | "md";
  disabled?: boolean;
  onEdit: () => void;
  onRemove: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  /** Keeps focus in the input while the pointer works the chip. */
  keepFocus: (e: MouseEvent) => void;
}

/** One chip of a TagInput: a Badge-styled chip (`badgeVariants`) whose label is an edit button, plus Badge's own
 *  remove button (shared `RemoveButton`, skipped by Tab). Internal. */
export function TagChip({ value, tone, size, disabled, onEdit, onRemove, onKeyDown, keepFocus }: TagChipProps) {
  return (
    <span className={cn(badgeVariants({ variant: tone, size }), REMOVABLE_ROOT)}>
      <button
        type="button"
        data-chip-text
        aria-label={`Edit ${value}`}
        // truncate: a long chip is cut inside the Badge, full text in the title.
        title={value}
        disabled={disabled}
        className="block max-w-full min-w-0 cursor-pointer truncate rounded-ui-sm text-start text-trim focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:cursor-not-allowed"
        onMouseDown={keepFocus}
        onClick={onEdit}
        onKeyDown={onKeyDown}
      >
        {value}
      </button>
      <RemoveButton round={size === "md"} label={`Remove ${value}`} tabIndex={-1} disabled={disabled} onMouseDown={keepFocus} onClick={onRemove} />
    </span>
  );
}
