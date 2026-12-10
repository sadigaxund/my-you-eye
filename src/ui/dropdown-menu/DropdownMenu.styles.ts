import { cn } from "../../lib/cn";

/**
 * Menu/list styling shared by DropdownMenu, ContextMenu, Select and Combobox: one source, so the lists
 * can't drift apart again (ContextMenu kept 8px insets after DropdownMenu moved to 12px).
 * Each menu keeps its own min-width and Radix wiring.
 */
export const MENU_SURFACE =
  "backdrop-blur-ui z-[var(--z-overlay)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-ui border border-border bg-bg p-1 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out";

/** Item / CheckboxItem / RadioItem row. `gap-inline` separates the indicator, label and trailing slot. `min-h-8` pins the
 * row to the 32px it always rendered at, so cap-centring its text (`text-trim-line`) can never move the box. */
export const menuItemClass = (destructive?: boolean, sizeIcons?: boolean) =>
  cn(
    "relative flex min-h-8 cursor-default select-none items-center gap-inline rounded-ui-sm px-3 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    destructive ? "text-danger focus:bg-danger/10" : "text-fg focus:bg-secondary focus:text-secondary-fg",
    // Opt-in (`sizeIcons` on Item): bare svg icons inside the row are 16px and never shrink, like Button's icons.
    sizeIcons && "[&_svg]:size-4 [&_svg]:shrink-0",
  );

export const MENU_SEPARATOR = "-mx-1 my-1 h-px bg-border-subtle";

/** Group heading above a run of items (menus, Select groups, Combobox groups). */
export const MENU_LABEL = "px-3 py-1.5 text-xs font-semibold text-muted";

/** Trailing 16px mark slot (check / radio dot), always reserved so label width never changes with state. */
export const MENU_MARK_SLOT = "flex size-4 shrink-0 items-center justify-center";

/** The highlighted row of a list that keeps focus elsewhere (Combobox's aria-activedescendant): same fill as a focused menu item. */
export const MENU_ROW_ACTIVE = "bg-secondary text-secondary-fg";

/** Search row of a picker popup (Combobox, MultiSelect, CommandPalette). "bare": the input draws no box, only the divider
 * below it. "boxed": a bordered input inset in the row (pair it with `<Input size="sm">` and the default Input variant). */
export const MENU_SEARCH_ROW = { bare: "border-b border-border-subtle", boxed: "border-b border-border-subtle p-1.5" } as const;
export type MenuSearchVariant = keyof typeof MENU_SEARCH_ROW;

/** Selected-row mark in the accent colour (the "plain" selected style: check only, no fill). */
export const MENU_MARK_ACCENT = "text-primary";
