import { cn } from "../../lib/cn";
import { MENU_MARK_SLOT, MENU_ROW_ACTIVE, menuItemClass } from "../dropdown-menu/DropdownMenu.styles";
import type { NavItem } from "./Combobox.model";

interface RowProps {
  nav: NavItem;
  active: boolean;
  onActivate: () => void;
  onPick: () => void;
}

// Same row as SelectItem / menu items (shared styles). The list keeps DOM focus in the search field, so
// the "active" row (pointer hover or arrow keys) gets the fill a focused menu item gets; selected = trailing
// check only. No ring: nothing in the list ever holds real focus.
const rowClass = cn(menuItemClass(), "w-full text-start");
const activeClass = MENU_ROW_ACTIVE;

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
      className={cn(rowClass, active && activeClass)}
      onMouseMove={onActivate}
      onClick={onPick}
    >
      {/* truncate: a long label ends in an ellipsis; the full text is in `title`. */}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {/* Trailing check slot is always reserved so labels never shift. */}
      <span className={MENU_MARK_SLOT} aria-hidden>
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
      className={cn(rowClass, active && activeClass)}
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
