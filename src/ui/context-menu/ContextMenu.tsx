import { forwardRef } from "react";
import {
  Root,
  Trigger,
  Portal,
  Content,
  Item,
  Separator,
} from "@radix-ui/react-context-menu";
import { cn } from "../../lib/cn";
// Same menu styling as DropdownMenu, from one source.
import { MENU_SEPARATOR, MENU_SURFACE, menuItemClass } from "../dropdown-menu/DropdownMenu.styles";

// Pointer-position (right-click / long-press) menu — the sibling primitive
// to DropdownMenu, restyled with that family's exact classes so the two are
// visually indistinguishable (#3). Same a11y model: role=menu/menuitem,
// arrow/typeahead/Escape/Enter keyboard contract straight from Radix.
//
// Menus opened from a row the selected action may REMOVE (rename/delete)
// should suppress the default refocus:
//
//   <ContextMenuContent onCloseAutoFocus={(e) => e.preventDefault()}>
//
// so focus doesn't jump back to a node that no longer exists.

const ContextMenuContent = forwardRef<React.ComponentRef<typeof Content>, React.ComponentPropsWithoutRef<typeof Content>>(
  ({ className, ...props }, ref) => (
    <Portal>
      <Content
        ref={ref}
        className={cn(
          MENU_SURFACE,
          "max-h-[var(--radix-context-menu-content-available-height)] min-w-[10rem]",
          className,
        )}
        {...props}
      />
    </Portal>
  ),
);
ContextMenuContent.displayName = "ContextMenuContent";

const ContextMenuItem = forwardRef<React.ComponentRef<typeof Item>, React.ComponentPropsWithoutRef<typeof Item> & { destructive?: boolean }>(
  ({ className, destructive, ...props }, ref) => (
    <Item
      ref={ref}
      className={cn(menuItemClass(destructive), className)}
      {...props}
    />
  ),
);
ContextMenuItem.displayName = "ContextMenuItem";

const ContextMenuSeparator = forwardRef<React.ComponentRef<typeof Separator>, React.ComponentPropsWithoutRef<typeof Separator>>(
  ({ className, ...props }, ref) => (
    <Separator ref={ref} className={cn(MENU_SEPARATOR, className)} {...props} />
  ),
);
ContextMenuSeparator.displayName = "ContextMenuSeparator";

export {
  Root as ContextMenu,
  Trigger as ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
};
