import type { MouseEvent } from "react";
import { cn } from "../../../lib/cn";
import { Checkbox } from "../../checkbox";

export type RowSelectChange = (selected: boolean, event: MouseEvent<HTMLElement>) => void;

/**
 * The end-slot mark while a list is selecting: a round tick, an empty ring when not picked and
 * a filled disc with a check when picked (so the state is shape + fill, not fill alone).
 * Decorative: the row's own control carries `aria-checked`.
 */
export function SelectTick({ selected, className, unpickedClass = "bg-transparent" }: { selected: boolean; className?: string; unpickedClass?: string }) {
  return (
    <span
      aria-hidden="true"
      data-tick={selected ? "on" : "off"}
      className={cn(
        "flex size-5 items-center justify-center rounded-full border transition-colors duration-[var(--duration-fast)] motion-reduce:transition-none",
        selected ? "border-primary bg-primary text-primary-fg" : cn("border-muted text-transparent", unpickedClass),
        className ?? "col-start-1 row-start-1",
      )}
    >
      <svg viewBox="0 0 12 12" className="size-3 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 6l2 2 4-4" />
      </svg>
    </span>
  );
}

interface CoverCheckboxProps {
  selected: boolean;
  label: string;
  /** Position, size and the hover trigger (`group-hover/row:opacity-100`) are the host's: it knows where its cover is. */
  className: string;
  onChange?: RowSelectChange;
}

/**
 * Checkbox over the cover that STARTS selecting: hidden until the host's hover class or focus
 * reveals it (always keyboard-reachable), and not drawn at all on touch devices (long-press
 * starts there). A sibling of the row's main button, never inside it (no nested controls).
 */
export function CoverCheckbox({ selected, label, className, onChange }: CoverCheckboxProps) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute flex items-center justify-center opacity-0 transition-opacity duration-[var(--duration-fast)] focus-within:opacity-100 motion-reduce:transition-none [@media(hover:none)]:hidden",
        className,
      )}
    >
      <Checkbox size="sm" checked={selected} aria-label={label} className="pointer-events-auto border-muted" onClick={(e) => onChange?.(!selected, e)} />
    </span>
  );
}
