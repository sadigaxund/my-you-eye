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
import { TriggerDirectionContext, useReportDirection, useRootDirection } from "../../lib/use-direction";
import { useForeignPopup, MENU_ROWS } from "../../lib/popup-foreign";
import { PopupWindowProvider, PopupPortal, useWindowRef } from "../../lib/popup-window";
import { TriggerContext, useTriggerHolder, useTriggerRef, useCloseOnScroll, CloseClick } from "../../lib/close-on-scroll";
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

/** Radix's Root, plus a note of the trigger element for `closeOnScroll`. */
function ContextMenu({ dir, onOpenChange, ...props }: React.ComponentPropsWithoutRef<typeof Root>) {
  const direction = useRootDirection(onOpenChange);
  return (
    <TriggerContext.Provider value={useTriggerHolder()}>
      <PopupWindowProvider>
        <TriggerDirectionContext.Provider value={direction.context}>
          <Root dir={dir ?? direction.inherited} onOpenChange={direction.onOpenChange} {...props} />
        </TriggerDirectionContext.Provider>
      </PopupWindowProvider>
    </TriggerContext.Provider>
  );
}

const ContextMenuTrigger = forwardRef<React.ComponentRef<typeof Trigger>, React.ComponentPropsWithoutRef<typeof Trigger>>(
  (props, ref) => <Trigger {...props} ref={useTriggerRef(useWindowRef(useReportDirection(ref)))} />,
);
ContextMenuTrigger.displayName = "ContextMenuTrigger";

export interface ContextMenuContentProps extends React.ComponentPropsWithoutRef<typeof Content> {
  /** Close when an ancestor of the trigger area (the page included) scrolls; never for a scroll inside the menu. Default false.
   *  A modal menu (the default) locks page scrolling, so only a script can scroll then; use `modal={false}` for wheel and touch. */
  closeOnScroll?: boolean;
}

const ContextMenuContent = forwardRef<React.ComponentRef<typeof Content>, ContextMenuContentProps>(
  ({ className, children, onCloseAutoFocus, onPointerDownOutside, onInteractOutside, onPointerDownCapture, onKeyDownCapture, closeOnScroll = false, ...props }, ref) => {
    const scroll = useCloseOnScroll(closeOnScroll, ref);
    const foreign = useForeignPopup(scroll.content, { trigger: scroll.trigger, close: scroll.close, items: MENU_ROWS, onPointerDownOutside, onInteractOutside });
    return (
      <PopupPortal portal={Portal}>
        <Content
          ref={scroll.ref}
          onCloseAutoFocus={foreign.onCloseAutoFocus(scroll.onCloseAutoFocus(onCloseAutoFocus))}
          onPointerDownOutside={onPointerDownOutside}
          onInteractOutside={onInteractOutside}
          onPointerDownCapture={(e) => { foreign.onPointerDownCapture(); onPointerDownCapture?.(e); }}
          onKeyDownCapture={(e) => { foreign.onKeyDownCapture(e); onKeyDownCapture?.(e); }}
          className={cn(
            MENU_SURFACE,
            "max-h-[var(--radix-context-menu-content-available-height)] min-w-[10rem]",
            closeOnScroll && "overscroll-contain",
            className,
          )}
          {...props}
        >
          {children}
          {scroll.closing && (
            <Item asChild>
              <CloseClick element />
            </Item>
          )}
        </Content>
      </PopupPortal>
    );
  },
);
ContextMenuContent.displayName = "ContextMenuContent";

const ContextMenuItem = forwardRef<React.ComponentRef<typeof Item>, React.ComponentPropsWithoutRef<typeof Item> & {
  /** Draw the item in the danger colour; default false. */
  destructive?: boolean;
  /** Size bare svg icons to 16px, non-shrinking; an icon with its own size class keeps it. Default true. */
  sizeIcons?: boolean;
}>(
  ({ className, destructive, sizeIcons = true, children, ...props }, ref) => (
    <Item
      ref={ref}
      className={cn(menuItemClass(destructive, sizeIcons), className)}
      {...props}
    >
      {/* Plain text: truncates (full text in `title`) and is centred on its cap height (`text-trim-line`, same height as the
          line); rich children stay as given. */}
      {typeof children === "string" || typeof children === "number" ? (
        <span className="min-w-0 flex-1 truncate text-trim-line" title={typeof children === "string" ? children : undefined}>{children}</span>
      ) : children}
    </Item>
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
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
};
