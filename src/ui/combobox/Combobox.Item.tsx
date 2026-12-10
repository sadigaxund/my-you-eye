import { cn } from "../../lib/cn";
import { MENU_MARK_ACCENT, MENU_MARK_SLOT, MENU_ROW_ACTIVE, menuItemClass } from "../dropdown-menu/DropdownMenu.styles";
import type { ReactNode } from "react";
import type { NavItem, ComboboxOptionAction } from "./Combobox.model";

interface RowProps {
  nav: NavItem;
  active: boolean;
  onActivate: () => void;
  onPick: () => void;
}

// Same row as SelectItem / menu items (shared styles). The list keeps DOM focus in the search field, so
// the "active" row (pointer hover or arrow keys) gets the fill a focused menu item gets; selected = trailing
// check only. No ring: nothing in the list ever holds real focus.
// Pure-annotated: a module-level call would otherwise be kept by bundlers that tree-shake dist (see references/bundle-size.md).
const rowClass = /* @__PURE__ */ cn(/* @__PURE__ */ menuItemClass(), "w-full text-start");
const activeClass = MENU_ROW_ACTIVE;

export function OptionRow({
  nav,
  label,
  selected,
  active,
  action,
  actionActive,
  reserveAction,
  accentMark,
  onActivate,
  onPick,
}: RowProps & { label: string; selected: boolean; action?: ComboboxOptionAction; actionActive: boolean; reserveAction: boolean; accentMark?: boolean }) {
  const row = (
    <button
      id={nav.id}
      type="button"
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      title={label}
      className={cn(rowClass, active && !actionActive && activeClass, reserveAction && "pe-10")}
      onMouseMove={onActivate}
      onClick={onPick}
    >
      {/* truncate: a long label ends in an ellipsis; the full text is in `title`. */}
      <span className="min-w-0 flex-1 truncate text-trim-line">{label}</span>
      {/* Trailing check slot is always reserved so labels never shift. */}
      <span className={cn(MENU_MARK_SLOT, accentMark && MENU_MARK_ACCENT)} aria-hidden>
        {selected && (
          <svg viewBox="0 0 8 8" className="size-3 fill-current">
            <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        )}
      </span>
    </button>
  );
  if (!action) return row;
  // Wrapper (relative) holds the option and its action side by side. The action is an aria-activedescendant
  // target like the options (focus stays in the search field), so it is reachable by keyboard and announced.
  return (
    <div className={cn("group/opt relative rounded-ui-sm", active && activeClass)} data-active={active ? "" : undefined}>
      {row}
      <ActionButton id={`${nav.id}-action`} label={label} action={action} active={actionActive} />
    </div>
  );
}

function ActionButton({ id, label, action, active }: { id: string; label: string; action: ComboboxOptionAction; active: boolean }): ReactNode {
  return (
    <button
      id={id}
      type="button"
      tabIndex={-1}
      title={action.label}
      aria-label={`${action.label}: ${label}`}
      data-active={active ? "" : undefined}
      className={cn(
        "absolute end-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-ui-sm text-muted outline-none",
        "opacity-0 group-data-[active]/opt:opacity-100 group-hover/opt:opacity-100 [@media(hover:none)]:opacity-100",
        "hover:bg-border-subtle hover:text-fg data-[active]:opacity-100 data-[active]:text-fg data-[active]:ring-[length:var(--focus-ring-width)] data-[active]:ring-ring",
      )}
      // Keep DOM focus in the search field.
      onMouseDown={(e) => e.preventDefault()}
      onClick={action.onAction}
    >
      <span aria-hidden className="flex size-4 items-center justify-center">{action.icon}</span>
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
      <span id={labelId} className="min-w-0 flex-1 truncate text-trim-line">
        {label}
        <span className="sr-only">{expanded ? ", expanded" : ", collapsed"}</span>
      </span>
      <span className="shrink-0 text-xs text-muted tabular-nums text-trim-line">{count}</span>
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
