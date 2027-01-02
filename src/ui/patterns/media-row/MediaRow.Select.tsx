import type { MouseEvent } from "react";
import { cn } from "../../../lib/cn";
import { Checkbox } from "../../checkbox";

/** Selection-mode look options shared by MediaRow and MediaCard (one recipe, same prop names). */
export interface SelectionLook {
  /** A picked item keeps the primary border as well as the tint. Default off (tint only). */
  selectedBorder?: boolean;
  /** Size of the selecting tick: `md` 20px with a 1px border (default), `lg` 24px with a 2px border. */
  tickSize?: "md" | "lg";
  /**
   * Shape of both marks: the cover checkbox that starts selecting and the tick while selecting. Left out, the
   * checkbox is square and the tick round; `square` has Checkbox's corners.
   */
  tickShape?: "square" | "round";
  /** Border of an unpicked tick: `muted` (default) or `border` (the divider / input border token). */
  tickRestTone?: "muted" | "border";
}

/** MediaRow-only selection option (a MediaCard's tick is always at its corner). */
export interface RowSelectionLook {
  /**
   * Where the selecting tick sits. `content` (default): centred in a box as wide as the end
   * content it replaced. `end`: the row's last item, flush with the end padding plus an 8px
   * margin, so it is at the same edge on every row whatever it replaced (MediaRow; a MediaCard's
   * tick is always at its corner). The replaced content adds no width, only its height is kept.
   */
  tickAlign?: "content" | "end";
}

/** Border class a picked item adds when `selectedBorder` is on (the variant already tints it). */
export const SELECTED_BORDER_CLASS = "border-primary";

export type RowSelectChange = (selected: boolean, event: MouseEvent<HTMLElement>) => void;

/**
 * The end-slot mark while a list is selecting: a tick, round unless `shape` is `square`: an empty
 * outline when not picked and filled with a check when picked (so the state is shape + fill, not fill alone).
 * Decorative: the row's own control carries `aria-checked`.
 */
export function SelectTick({ selected, className, unpickedClass = "bg-transparent", large, restTone, shape = "round" }: { selected: boolean; className?: string; unpickedClass?: string; large?: boolean; restTone?: "muted" | "border"; shape?: "square" | "round" }) {
  return (
    <span
      aria-hidden="true"
      data-tick={selected ? "on" : "off"}
      className={cn(
        "flex items-center justify-center transition-colors duration-[var(--duration-fast)] motion-reduce:transition-none",
        shape === "round" ? "rounded-full" : "rounded-ui-sm",
        large ? "size-6 border-2" : "size-5 border",
        selected ? "border-primary bg-primary text-primary-fg" : cn(restTone === "border" ? "border-border" : "border-muted", "text-transparent", unpickedClass),
        className ?? "col-start-1 row-start-1",
      )}
    >
      <svg viewBox="0 0 12 12" className={cn("fill-none stroke-current", large ? "size-4" : "size-3")} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 6l2 2 4-4" />
      </svg>
    </span>
  );
}

interface CoverCheckboxProps {
  selected: boolean;
  label: string;
  /** Cover outline: the scrim follows it (circle covers get a round scrim). */
  shape?: "square" | "circle";
  /** Corner radius class of a square cover (the host's cover radius); ignored for `circle`. */
  radiusClass?: string;
  size?: "sm" | "md";
  /** Tick shape: `square` (default) or `round`. */
  tickShape?: "square" | "round";
  /** Position (the cover's box: `inset-0` or an offset + size) and the hover trigger (`group-hover/row:opacity-100`) are the host's: it knows where its cover is. */
  className: string;
  onChange?: RowSelectChange;
}

/**
 * Affordance over the cover that STARTS selecting: a dark scrim (the cover glyph/art dims under
 * it) with a checkbox centred on it, hidden until the host's hover class or keyboard focus reveals
 * it (always keyboard-reachable), and not drawn at all on touch devices (long-press starts
 * there). The scrim is click-through; only the checkbox takes clicks. A sibling of the row's main
 * button, never inside it (no nested controls).
 */
export function CoverCheckbox({ selected, label, shape = "square", radiusClass = "rounded-ui-sm", size = "sm", tickShape, className, onChange }: CoverCheckboxProps) {
  return (
    <span
      data-cover-select=""
      className={cn(
        "pointer-events-none absolute flex items-center justify-center bg-[color-mix(in_oklab,var(--shadow-scrim)_var(--cover-select-scrim-strength),transparent)] opacity-0 transition-opacity duration-[var(--duration-fast)] focus-within:opacity-100 motion-reduce:transition-none [@media(hover:none)]:hidden",
        shape === "circle" ? "rounded-full" : radiusClass,
        className,
      )}
    >
      {/* Border in the scrim's fixed light foreground: legible on the always-dark scrim in every theme. */}
      <Checkbox size={size} shape={tickShape} checked={selected} aria-label={label} className="pointer-events-auto border-(--cover-scrim-fg)" onClick={(e) => onChange?.(!selected, e)} />
    </span>
  );
}
