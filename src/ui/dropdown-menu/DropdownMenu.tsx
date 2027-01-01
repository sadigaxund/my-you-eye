import { forwardRef } from "react";
import {
  Root,
  Trigger,
  Portal,
  Content,
  Item,
  CheckboxItem,
  RadioGroup,
  RadioItem,
  ItemIndicator,
  Separator,
  Label,
  Sub,
  SubTrigger,
  SubContent,
} from "@radix-ui/react-dropdown-menu";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { TriggerDirectionContext, useReportDirection, useRootDirection } from "../../lib/use-direction";
import { useForeignPopup, useContentNode, MENU_ROWS } from "../../lib/popup-foreign";
import { PopupWindowProvider, PopupPortal, useWindowRef } from "../../lib/popup-window";
import { TriggerContext, useTriggerHolder, useTriggerRef, useCloseOnScroll, CloseClick } from "../../lib/close-on-scroll";
import { MENU_ICON_SIZE, MENU_LABEL, MENU_MARK_SLOT, MENU_SEPARATOR, MENU_SURFACE, menuItemClass } from "./DropdownMenu.styles";

/** Radix's Root, plus a note of the trigger element for `closeOnScroll`. */
function DropdownMenu({ dir, onOpenChange, ...props }: React.ComponentPropsWithoutRef<typeof Root>) {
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

const DropdownMenuTrigger = forwardRef<React.ComponentRef<typeof Trigger>, React.ComponentPropsWithoutRef<typeof Trigger>>(
  (props, ref) => <Trigger {...props} ref={useTriggerRef(useWindowRef(useReportDirection(ref)))} />,
);
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";

export interface DropdownMenuContentProps extends React.ComponentPropsWithoutRef<typeof Content> {
  /** Close when an ancestor of the trigger (the page included) scrolls; never for a scroll inside the menu. Default false.
   *  A modal menu (the default) locks page scrolling, so only a script can scroll then; use `modal={false}` for wheel and touch. */
  closeOnScroll?: boolean;
}

// DropdownMenuContent forwards every Radix Content prop — including
// onCloseAutoFocus (#23). Radix's default close behavior refocuses the
// trigger; when a selected action intentionally moves focus elsewhere (an
// editor a Format action just edited, a field an "Insert" targeted),
// suppress that with:
//
//   <DropdownMenuContent onCloseAutoFocus={(e) => e.preventDefault()}>
//
// The same override applies to any sibling menu surface where an action
// manages its own focus destination.
const DropdownMenuContent = forwardRef<React.ComponentRef<typeof Content>, DropdownMenuContentProps>(
  ({ className, children, onCloseAutoFocus, onPointerDownOutside, onInteractOutside, onPointerDownCapture, onKeyDownCapture, closeOnScroll = false, ...props }, ref) => {
    const scroll = useCloseOnScroll(closeOnScroll, ref);
    const foreign = useForeignPopup(scroll.content, { trigger: scroll.trigger, close: scroll.close, items: MENU_ROWS, onPointerDownOutside, onInteractOutside });
    return (
      <PopupPortal portal={Portal}>
        <Content
          ref={scroll.ref}
          sideOffset={4}
          onCloseAutoFocus={foreign.onCloseAutoFocus(scroll.onCloseAutoFocus(onCloseAutoFocus))}
          onPointerDownOutside={onPointerDownOutside}
          onInteractOutside={onInteractOutside}
          onPointerDownCapture={(e) => { foreign.onPointerDownCapture(); onPointerDownCapture?.(e); }}
          onKeyDownCapture={(e) => { foreign.onKeyDownCapture(e); onKeyDownCapture?.(e); }}
          className={cn(
            MENU_SURFACE,
            // Capped at the space Radix measured between the trigger and the viewport edge, so a long menu scrolls.
            "max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[8rem]",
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
DropdownMenuContent.displayName = "DropdownMenuContent";

// Row styling for Item / CheckboxItem / RadioItem, shared with ContextMenu (DropdownMenu.styles.ts).
const itemClass = menuItemClass;

// Optical centring: a plain-text slot is centred on its cap height (`text-trim-line`), not its line box, so
// labels do not read ~1px high/low in fonts whose ascent/descent split differs. The slot keeps the exact height
// of the untrimmed line, so the row's box never changes. Rich (non-text) children stay unwrapped.
const isPlain = (n: ReactNode) => typeof n === "string" || typeof n === "number";
// Plain string concat, not cn(): tailwind-merge reads `text-trim-line` as a text colour and would drop `text-muted`.
const trim = (base: string, n: ReactNode) => (isPlain(n) ? `${base} text-trim-line` : base);

// Text slot strategy: truncate (min-w-0 so the flex child can shrink).
// `trailing` is pushed to the end (a shortcut, a direction arrow, a count).
function ItemBody({ children, trailing }: { children?: ReactNode; trailing?: ReactNode }) {
  return (
    <>
      <span className={trim("min-w-0 flex-1 truncate", children)} title={typeof children === "string" ? children : undefined}>{children}</span>
      {trailing != null && <span className={trim("ms-auto shrink-0", trailing)}>{trailing}</span>}
    </>
  );
}

export interface DropdownMenuItemProps extends React.ComponentPropsWithoutRef<typeof Item> {
  /** Draw the row in the danger colour; default false. */
  destructive?: boolean;
  /** Size bare svg icons inside the row to 16px (`size-4`, non-shrinking), so an icon needs no class of its own. An icon
   *  with its own size class (`size-5`, `h-*`/`w-*`) keeps it. Default true (false on rows with `media`); `false` leaves icons as the library draws them. */
  sizeIcons?: boolean;
  /** Content pushed to the end of the row (shortcut, direction arrow). */
  trailing?: ReactNode;
  /** Leading slot sized for a 32px tile (icon tile, avatar, device glyph). With a description too, the row is 48px tall. */
  media?: ReactNode;
  /** Second line under the label (`text-xs text-muted`, truncates). A row with a description is 48px tall. */
  description?: ReactNode;
}

// Item that picks a thing (device, account, workspace): [media] label / description [trailing].
// Both lines truncate (min-w-0 column). Two text lines (20 + 16px) + py-1.5 = 48px; the 32px media fits inside that.
function RichBody({ media, description, trailing, children }: { media?: ReactNode; description?: ReactNode; trailing?: ReactNode; children?: ReactNode }) {
  return (
    <>
      {media != null && <span className="flex size-8 shrink-0 items-center justify-center">{media}</span>}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={trim("truncate", children)} title={typeof children === "string" ? children : undefined}>{children}</span>
        {description != null && (
          <span className={trim("truncate text-xs text-muted", description)} title={typeof description === "string" ? description : undefined}>{description}</span>
        )}
      </span>
      {trailing != null && <span className={trim("ms-auto shrink-0", trailing)}>{trailing}</span>}
    </>
  );
}

const DropdownMenuItem = forwardRef<React.ComponentRef<typeof Item>, DropdownMenuItemProps>(
  ({ className, destructive, sizeIcons, trailing, media, description, children, ...props }, ref) => (
    // A media tile owns its own glyph size, so the default 16px rule stays off for media rows unless asked for.
    <Item ref={ref} className={cn(itemClass(destructive, sizeIcons ?? media == null), (media != null || description != null) && "min-h-12", className)} {...props}>
      {media != null || description != null ? (
        <RichBody media={media} description={description} trailing={trailing}>{children}</RichBody>
      ) : typeof children === "string" || typeof children === "number" ? (
        <ItemBody trailing={trailing}>{children}</ItemBody>
      ) : trailing != null ? (
        <>
          {children}
          <span className={trim("ms-auto shrink-0", trailing)}>{trailing}</span>
        </>
      ) : (
        children
      )}
    </Item>
  ),
);
DropdownMenuItem.displayName = "DropdownMenuItem";

// Fixed-width indicator column: keeps its width unchecked so labels align.
// Trailing 16px mark slot, always reserved (even unchecked) so label width never changes with state.
const indicatorCol = MENU_MARK_SLOT;

export interface DropdownMenuCheckboxItemProps extends React.ComponentPropsWithoutRef<typeof CheckboxItem> {
  /** Draw the row in the danger colour; default false. */
  destructive?: boolean;
  /** Size bare svg icons to 16px, non-shrinking (default true, see DropdownMenuItem). */
  sizeIcons?: boolean;
  /** Content at the end of the row, such as a shortcut. */
  trailing?: ReactNode;
  /** Keep the menu open after toggling (default true = close, the Radix default). */
  closeOnSelect?: boolean;
}

const DropdownMenuCheckboxItem = forwardRef<React.ComponentRef<typeof CheckboxItem>, DropdownMenuCheckboxItemProps>(
  ({ className, destructive, sizeIcons, trailing, closeOnSelect = true, onSelect, children, ...props }, ref) => (
    <CheckboxItem
      ref={ref}
      className={cn(itemClass(destructive, sizeIcons), className)}
      onSelect={(e) => {
        if (!closeOnSelect) e.preventDefault();
        onSelect?.(e);
      }}
      {...props}
    >
      <ItemBody trailing={trailing}>{children}</ItemBody>
      <span className={indicatorCol} aria-hidden="true">
        <ItemIndicator>
          <svg viewBox="0 0 8 8" className="size-3 fill-current">
            <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </ItemIndicator>
      </span>
    </CheckboxItem>
  ),
);
DropdownMenuCheckboxItem.displayName = "DropdownMenuCheckboxItem";

const DropdownMenuRadioGroup = RadioGroup;

export interface DropdownMenuRadioItemProps extends React.ComponentPropsWithoutRef<typeof RadioItem> {
  /** Draw the row in the danger colour; default false. */
  destructive?: boolean;
  /** Size bare svg icons to 16px, non-shrinking (default true, see DropdownMenuItem). */
  sizeIcons?: boolean;
  /** Content at the end of the row, such as a shortcut. */
  trailing?: ReactNode;
}

const DropdownMenuRadioItem = forwardRef<React.ComponentRef<typeof RadioItem>, DropdownMenuRadioItemProps>(
  ({ className, destructive, sizeIcons, trailing, children, ...props }, ref) => (
    <RadioItem ref={ref} className={cn(itemClass(destructive, sizeIcons), className)} {...props}>
      <ItemBody trailing={trailing}>{children}</ItemBody>
      <span className={indicatorCol} aria-hidden="true">
        <ItemIndicator>
          <span className="block size-dot rounded-full bg-current" />
        </ItemIndicator>
      </span>
    </RadioItem>
  ),
);
DropdownMenuRadioItem.displayName = "DropdownMenuRadioItem";

const DropdownMenuSeparator = forwardRef<React.ComponentRef<typeof Separator>, React.ComponentPropsWithoutRef<typeof Separator>>(
  ({ className, ...props }, ref) => (
    <Separator ref={ref} className={cn(MENU_SEPARATOR, className)} {...props} />
  ),
);
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

const DropdownMenuLabel = forwardRef<React.ComponentRef<typeof Label>, React.ComponentPropsWithoutRef<typeof Label>>(
  ({ className, ...props }, ref) => (
    <Label ref={ref} className={cn(MENU_LABEL, className)} {...props} />
  ),
);
DropdownMenuLabel.displayName = "DropdownMenuLabel";

// Nested submenu (#21): same a11y model as the top-level menu (arrow-right /
// hover opens, arrow-left / Escape closes, typeahead spans both levels).
// `disabled` on the trigger grays out the entire submenu at once — sanctioned
// over disabling every leaf item individually.
const DropdownSubmenu = Sub;

const DropdownSubmenuTrigger = forwardRef<React.ComponentRef<typeof SubTrigger>, React.ComponentPropsWithoutRef<typeof SubTrigger>>(
  ({ className, children, ...props }, ref) => (
    <SubTrigger
      ref={ref}
      className={cn(
        // gap-inline matches itemClass so a leading icon and the label space identically to DropdownMenuItem (#98).
        "relative flex min-h-8 cursor-default select-none items-center gap-inline rounded-ui-sm px-3 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        "focus:bg-secondary focus:text-secondary-fg data-[state=open]:bg-secondary data-[state=open]:text-secondary-fg",
        MENU_ICON_SIZE,
        className,
      )}
      {...props}
    >
      {isPlain(children) ? <span className="text-trim-line">{children}</span> : children}
      {/* Sized by the menu icon token, like a leading item icon (#111). The gap to the label is the
          row's own gap-inline plus ms-auto, never padding: padding on an svg shrinks the glyph. */}
      <svg viewBox="0 0 8 8" aria-hidden="true" className="ms-auto size-[var(--icon-size-md)] shrink-0 fill-none rtl:-scale-x-100">
        <path d="M3 1.5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </SubTrigger>
  ),
);
DropdownSubmenuTrigger.displayName = "DropdownSubmenuTrigger";

const DropdownSubmenuContent = forwardRef<React.ComponentRef<typeof SubContent>, React.ComponentPropsWithoutRef<typeof SubContent>>(
  ({ className, onKeyDownCapture, ...props }, ref) => {
    const [content, setRefs] = useContentNode<HTMLDivElement>(ref);
    const foreign = useForeignPopup(content, { items: MENU_ROWS });
    return (
      <PopupPortal portal={Portal}>
        <SubContent
          ref={setRefs}
          sideOffset={2}
          alignOffset={-4}
          className={cn(
            MENU_SURFACE,
            // Capped at the space Radix measured between the trigger and the viewport edge, so a long menu scrolls.
            "max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[8rem]",
            className,
          )}
          onKeyDownCapture={(e) => { foreign.onKeyDownCapture(e); onKeyDownCapture?.(e); }}
          {...props}
        />
      </PopupPortal>
    );
  },
);
DropdownSubmenuContent.displayName = "DropdownSubmenuContent";

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
  DropdownSubmenu,
  DropdownSubmenuTrigger,
  DropdownSubmenuContent,
};
