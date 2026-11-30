import { cn } from "../../lib/cn";

/**
 * Menu styling shared by DropdownMenu and ContextMenu (and nothing else): one source, so the two
 * menus can't drift apart again (ContextMenu kept 8px insets after DropdownMenu moved to 12px).
 * Each menu keeps its own min-width and Radix wiring.
 */
export const MENU_SURFACE =
  "backdrop-blur-ui z-[var(--z-overlay)] overflow-hidden rounded-ui border border-border bg-bg p-1 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out";

/** Item / CheckboxItem / RadioItem row. `gap-inline` separates the indicator, label and trailing slot. */
export const menuItemClass = (destructive?: boolean) =>
  cn(
    "relative flex cursor-default select-none items-center gap-inline rounded-ui-sm px-3 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    destructive ? "text-danger focus:bg-danger/10" : "text-fg focus:bg-secondary focus:text-secondary-fg",
  );

export const MENU_SEPARATOR = "-mx-1 my-1 h-px bg-border-subtle";
