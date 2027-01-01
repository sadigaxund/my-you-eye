import { forwardRef } from "react";
import { WidestValue } from "../select/Select.Widest";
import { cn } from "../../lib/cn";
import { CHEVRON_SLOT, ChevronGlyph } from "../select/Select.Chevron";

interface ComboboxTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  open: boolean;
  listId: string;
  /** The selected option's label, "" while nothing is selected. */
  label: string;
  placeholder: string;
  /** Every label, to keep the widest one's width (`fitOptions`). */
  widest?: string[];
  size?: "sm" | "md";
  invalid?: boolean;
}

/** The default closed field: the value (or placeholder) and a chevron. */
export const ComboboxTrigger = forwardRef<HTMLButtonElement, ComboboxTriggerProps>(function ComboboxTrigger(
  { open, listId, label, placeholder, widest, size = "md", invalid, className, ...props },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={listId}
      className={cn(
        "flex w-full items-center justify-between rounded-ui border border-border bg-bg px-3 py-2 text-start ring-offset-bg",
        // SelectTrigger's two tiers and its invalid edge.
        size === "sm" ? "h-8 text-xs" : "h-10 text-sm",
        invalid && "border-danger ring-danger/30",
        "focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset",
        "disabled:cursor-not-allowed disabled:opacity-50",
        !label && "text-muted",
        className,
      )}
    >
      {/* Cap-centred like Select's value (`text-trim-line` keeps the line box). */}
      {widest ? (
        <WidestValue labels={widest} className="min-w-0 truncate text-trim-line" title={label || undefined}>
          {label || placeholder}
        </WidestValue>
      ) : (
        <span className="min-w-0 truncate text-trim-line" title={label || undefined}>{label || placeholder}</span>
      )}
      <span aria-hidden className={cn("ms-2", CHEVRON_SLOT)}>
        <ChevronGlyph />
      </span>
    </button>
  );
});
