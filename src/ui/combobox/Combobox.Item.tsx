import { cn } from "../../lib/cn";
import type { NavItem } from "./Combobox.model";

interface RowProps {
  nav: NavItem;
  active: boolean;
  onActivate: () => void;
  onPick: () => void;
}

const rowClass =
  "flex w-full items-center gap-inline rounded-ui-sm px-compact-x py-1.5 text-start text-sm outline-none";
const activeClass = "bg-secondary ring-1 ring-inset ring-ring";

export function OptionRow({
  nav,
  label,
  selected,
  active,
  onActivate,
  onPick,
}: RowProps & { label: string; selected: boolean }) {
  return (
    <button
      id={nav.id}
      type="button"
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      title={label}
      className={cn(rowClass, active && activeClass, selected && "font-medium text-primary")}
      onMouseMove={onActivate}
      onClick={onPick}
    >
      {/* truncate: a long label ends in an ellipsis; the full text is in `title`. */}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {/* Trailing check slot is always reserved so labels never shift. */}
      <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden>
        {selected && (
          <svg viewBox="0 0 8 8" className="size-3 fill-current">
            <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        )}
      </span>
    </button>
  );
}

export function ToggleRow({
  nav,
  label,
  count,
  expanded,
  active,
  labelId,
  onActivate,
  onPick,
}: RowProps & { label: string; count: number; expanded: boolean; labelId: string }) {
  return (
    <button
      id={nav.id}
      type="button"
      role="option"
      aria-selected={false}
      tabIndex={-1}
      title={label}
      className={cn(rowClass, "text-fg", active && activeClass)}
      onMouseMove={onActivate}
      onClick={onPick}
    >
      <span id={labelId} className="min-w-0 flex-1 truncate">
        {label}
        <span className="sr-only">{expanded ? ", expanded" : ", collapsed"}</span>
      </span>
      <span className="shrink-0 text-xs text-muted tabular-nums">{count}</span>
      <svg
        viewBox="0 0 8 8"
        aria-hidden
        className={cn("size-4 shrink-0 fill-none stroke-current text-muted", expanded && "rotate-180")}
      >
        <path d="M1.5 3l2.5 2.5L6.5 3" strokeWidth="1" />
      </svg>
    </button>
  );
}
