import { forwardRef } from "react";
import { WidestValue } from "../select/Select.Widest";
import { cn } from "../../lib/cn";

interface ComboboxTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  open: boolean;
  listId: string;
  /** The selected option's label, "" while nothing is selected. */
  label: string;
  placeholder: string;
  /** Every label, to keep the widest one's width (`fitOptions`). */
  widest?: string[];
}

/** The default closed field: the value (or placeholder) and a chevron. */
export const ComboboxTrigger = forwardRef<HTMLButtonElement, ComboboxTriggerProps>(function ComboboxTrigger(
  { open, listId, label, placeholder, widest, className, ...props },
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
        "flex w-full items-center justify-between rounded-ui border border-border bg-bg px-3 py-2 text-sm text-start ring-offset-bg",
        "focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset",
        "disabled:cursor-not-allowed disabled:opacity-50",
        !label && "text-muted",
        className,
      )}
    >
      {/* Cap-centred like Select's value (`text-trim-line` keeps the 20px line, so the 38px box is unchanged). */}
      {widest ? (
        <WidestValue labels={widest} className="min-w-0 truncate text-trim-line" title={label || undefined}>
          {label || placeholder}
        </WidestValue>
      ) : (
        <span className="min-w-0 truncate text-trim-line" title={label || undefined}>{label || placeholder}</span>
      )}
      <svg viewBox="0 0 8 8" className="size-3 shrink-0 fill-current opacity-dim">
        <path d="M0 2l4 4 4-4" />
      </svg>
    </button>
  );
});
