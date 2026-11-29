import type { KeyboardEvent, MouseEvent } from "react";
import { Badge } from "../badge";
import type { BadgeProps } from "../badge";
import { Button } from "../button";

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

/** One chip of a TagInput: an edit button (the text) and a remove button. Internal. */
export function TagChip({ value, tone, size, disabled, onEdit, onRemove, onKeyDown, keepFocus }: TagChipProps) {
  return (
    <Badge variant={tone} size={size} className="gap-1 pe-1">
      <button
        type="button"
        data-chip-text
        aria-label={`Edit ${value}`}
        // truncate: a long chip is cut inside the Badge, full text in the title.
        title={value}
        disabled={disabled}
        className="min-w-0 cursor-pointer truncate rounded-ui-sm text-start focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:cursor-not-allowed"
        onMouseDown={keepFocus}
        onClick={onEdit}
        onKeyDown={onKeyDown}
      >
        {value}
      </button>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        tabIndex={-1}
        disabled={disabled}
        aria-label={`Remove ${value}`}
        className="shrink-0"
        onMouseDown={keepFocus}
        onClick={onRemove}
      >
        <svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round">
          <path d="M1 1l6 6M7 1l-6 6" />
        </svg>
      </Button>
    </Badge>
  );
}
