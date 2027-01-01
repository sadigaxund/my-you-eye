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
  /** Briefly set when the user tried to add this value again (#198): an outline edge plus a
   *  small scale-up (scale only when motion is allowed), so it is never colour alone. */
  marked?: boolean;
  editLabel: string;
  removeLabel: string;
  onEdit: () => void;
  onRemove: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  /** Keeps focus in the input while the pointer works the chip. */
  keepFocus: (e: MouseEvent) => void;
}

/** One chip of a TagInput: a Badge-styled chip (`badgeVariants`) whose label is an edit button, plus Badge's own
 *  remove button (shared `RemoveButton`, skipped by Tab). Internal. */
export function TagChip({ value, editLabel, removeLabel, tone, size, disabled, marked, onEdit, onRemove, onKeyDown, keepFocus }: TagChipProps) {
  return (
    <span
      data-marked={marked ? "" : undefined}
      className={cn(
        badgeVariants({ variant: tone, size }),
        REMOVABLE_ROOT,
        "transition-transform duration-[var(--duration-fast)]",
        marked && "ring-[length:var(--focus-ring-width)] ring-primary ring-offset-1 ring-offset-bg motion-safe:scale-105",
      )}
    >
      <button
        type="button"
        data-chip-text
        aria-label={editLabel}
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
      <RemoveButton round={size === "md"} label={removeLabel} tabIndex={-1} disabled={disabled} onMouseDown={keepFocus} onClick={onRemove} />
    </span>
  );
}
