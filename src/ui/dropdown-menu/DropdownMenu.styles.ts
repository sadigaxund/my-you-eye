import type { CSSProperties } from "react";
import { cn } from "../../lib/cn";

/**
 * Menu/list styling shared by DropdownMenu, ContextMenu, Select and Combobox: one source, so the lists
 * can't drift apart again (ContextMenu kept 8px insets after DropdownMenu moved to 12px).
 * Each menu keeps its own min-width and Radix wiring.
 */
export const MENU_SURFACE =
  "backdrop-blur-ui z-[var(--z-overlay)] overflow-x-hidden overflow-y-auto overscroll-contain rounded-ui border border-border bg-bg p-1 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out";

/** Default icon sizing inside a menu row (#179): a bare svg is 16px and never shrinks, like Button's icons. `:where(&)` drops
 * the descendant selector to specificity (0,0,1), so any size/h/w/shrink utility on the icon itself still wins, and the
 * built-in marks (size-3 check, the submenu chevron) keep their own sizes. `sizeIcons={false}` leaves icons untouched. */
export const MENU_ICON_SIZE = "[:where(&)_svg]:size-4 [:where(&)_svg]:shrink-0";

/** Item / CheckboxItem / RadioItem row. `gap-inline` separates the indicator, label and trailing slot. `min-h-8` pins the
 * row to the 32px it always rendered at, so cap-centring its text (`text-trim-line`) can never move the box. */
export const menuItemClass = (destructive?: boolean, sizeIcons = true) =>
  cn(
    "relative flex min-h-8 cursor-default select-none items-center gap-inline rounded-ui-sm px-3 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    destructive ? "text-danger focus:bg-danger/10" : "text-fg focus:bg-secondary focus:text-secondary-fg",
    sizeIcons && MENU_ICON_SIZE,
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

/** Density of a picker popup (Combobox, MultiSelect): "compact" = 4px popup padding with a 4px gap, a 4px search row with
 * no divider, and no vertical padding on the list. */
export type MenuPopupDensity = "default" | "compact";
export const MENU_POPUP_COMPACT = "flex flex-col gap-1 p-1";
export const MENU_SEARCH_ROW_COMPACT = "p-1";
/** Group heading in the compact density: weight 500, 26px high. */
export const MENU_LABEL_COMPACT = "px-3 pb-1 pt-1.5 text-xs font-medium text-muted";

/** `popupWidth` of a picker popup: "trigger" follows the trigger; any other string is a CSS length (`18rem`, `min(24rem, 90vw)`),
 * always capped to the viewport so a fixed width never overflows a phone. */
export type MenuPopupWidth = "trigger" | (string & {});
export const menuPopupWidthStyle = (w: MenuPopupWidth | undefined): CSSProperties | undefined =>
  w && w !== "trigger" ? { width: w, maxWidth: "calc(100vw - 2rem)" } : undefined;
