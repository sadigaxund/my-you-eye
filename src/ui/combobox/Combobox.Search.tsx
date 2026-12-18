import { forwardRef } from "react";
import type { ComponentPropsWithoutRef } from "react";
import { Input } from "../input";
import { cn } from "../../lib/cn";
import { MENU_SEARCH_ROW, MENU_SEARCH_ROW_COMPACT } from "../dropdown-menu/DropdownMenu.styles";
import type { MenuSearchVariant } from "../dropdown-menu/DropdownMenu.styles";

export interface ComboboxSearchProps extends Omit<ComponentPropsWithoutRef<typeof Input>, "variant" | "size" | "leading"> {
  /** "bare" (default): no box, only the divider below. "boxed": a bordered input inset in the row. */
  searchVariant?: MenuSearchVariant;
  /** Compact density: a 4px row with no divider under it. */
  compact?: boolean;
}

/** Search row of the popup: no side inset when bare (the icon lines up with the item text); boxed insets a bordered input. */
export const ComboboxSearch = forwardRef<HTMLInputElement, ComboboxSearchProps>(({ searchVariant = "bare", compact, ...props }, ref) => (
  <div className={cn(compact ? MENU_SEARCH_ROW_COMPACT : MENU_SEARCH_ROW[searchVariant])}>
    <Input
      ref={ref}
      variant={searchVariant === "boxed" ? "default" : "bare"}
      size={searchVariant === "boxed" ? "sm" : undefined}
      leading={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" className="size-4 text-muted"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>}
      {...props}
    />
  </div>
));
ComboboxSearch.displayName = "ComboboxSearch";
