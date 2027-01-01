import { forwardRef, useId } from "react";
import type { ReactNode } from "react";
import { Button } from "../button";
import type { ButtonProps } from "../button";
import { StatusDot } from "../status-dot";
import type { StatusDotProps } from "../status-dot";
import { DataList } from "../data-list";
import type { DataListItem } from "../data-list";
import { Popover, PopoverTrigger, PopoverContent } from "../popover";
import type { PopoverContentProps } from "../popover";
import { cn } from "../../lib/cn";

export interface StatusButtonProps
  extends Omit<ButtonProps, "children" | "variant" | "pressed" | "onPressedChange" | "pressedVariant" | "iconPlacement" | "reserveLabels"> {
  /** The light's colour, a StatusDot variant. Default "neutral". */
  status?: StatusDotProps["variant"];
  /** Make the light pulse. */
  pulse?: boolean;
  /** The word on the button, and the popover's name. One line, truncated. */
  label: string;
  /** What the light's colour says ("Warning"), for screen readers only: colour alone carries nothing to them. */
  statusLabel?: string;
  /** The names and values in the popover. `stacked` puts a longer value under its name. */
  details?: DataListItem[];
  /** More popover content, under the list. With neither, the button opens nothing and has no chevron. */
  children?: ReactNode;
  /** Controlled open state of the popover. */
  open?: boolean;
  /** Initial popover state when uncontrolled; default false. */
  defaultOpen?: boolean;
  /** Called when the popover asks to open or close. */
  onOpenChange?: (open: boolean) => void;
  /** Popover alignment against the button. */
  align?: PopoverContentProps["align"];
  /** Side of the button the popover opens on. */
  side?: PopoverContentProps["side"];
  /** Classes for the popover panel (18rem wide by default). */
  popupClassName?: string;
}

/**
 * A secondary Button that shows a state (light and word) and opens its details. `className`, `ref`
 * and every other button prop go to the button; `size` is Button's, default "sm".
 */
const StatusButton = forwardRef<HTMLButtonElement, StatusButtonProps>(
  (
    { status = "neutral", pulse, label, statusLabel, details, children, open, defaultOpen, onOpenChange, align, side, popupClassName, size = "sm", className, ...props },
    ref,
  ) => {
    const labelId = useId();
    const opens = !!details?.length || (children != null && children !== false && children !== "");
    const button = (
      <Button ref={ref} variant="secondary" size={size} className={cn("max-w-full", className)} {...props}>
        <StatusDot size="sm" variant={status} pulse={pulse} aria-hidden="true" />
        <span id={labelId} className="min-w-0 truncate text-trim-line" title={label}>
          {label}
        </span>
        {statusLabel && <span className="sr-only">{statusLabel}</span>}
        {opens && (
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0 fill-none stroke-current text-muted" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 6 4 4 4-4" />
          </svg>
        )}
      </Button>
    );
    if (!opens) return button;
    return (
      <Popover open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <PopoverTrigger asChild>{button}</PopoverTrigger>
        <PopoverContent
          aria-labelledby={labelId}
          align={align}
          side={side}
          collisionPadding={8}
          className={cn(
            "max-h-[var(--radix-popover-content-available-height)] w-[var(--width-status-popup)] max-w-[var(--radix-popover-content-available-width)] overflow-y-auto px-4 py-1 wrap-anywhere",
            popupClassName,
          )}
        >
          {!!details?.length && <DataList justify="between" items={details} />}
          {children}
        </PopoverContent>
      </Popover>
    );
  },
);
StatusButton.displayName = "StatusButton";

export { StatusButton };
