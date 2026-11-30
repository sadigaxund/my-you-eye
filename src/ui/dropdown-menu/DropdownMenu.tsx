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
const DropdownMenuContent = forwardRef<React.ComponentRef<typeof Content>, React.ComponentPropsWithoutRef<typeof Content>>(
  ({ className, ...props }, ref) => (
    <Portal>
      <Content
        ref={ref}
        sideOffset={4}
        className={cn(
          "backdrop-blur-ui z-[var(--z-overlay)] min-w-[8rem] overflow-hidden rounded-ui border border-border bg-bg p-1 shadow-lg",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          className,
        )}
        {...props}
      />
    </Portal>
  ),
);
DropdownMenuContent.displayName = "DropdownMenuContent";

// Shared row styling for Item / CheckboxItem / RadioItem. `gap-inline` (0.5rem)
// separates the indicator, label and trailing slot.
const itemClass = (destructive?: boolean) =>
  cn(
    "relative flex cursor-default select-none items-center gap-inline rounded-ui-sm px-3 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
    destructive ? "text-danger focus:bg-danger/10" : "text-fg focus:bg-secondary focus:text-secondary-fg",
  );

// Text slot strategy: truncate (min-w-0 so the flex child can shrink).
// `trailing` is pushed to the end (a shortcut, a direction arrow, a count).
function ItemBody({ children, trailing }: { children?: ReactNode; trailing?: ReactNode }) {
  return (
    <>
      <span className="min-w-0 flex-1 truncate" title={typeof children === "string" ? children : undefined}>{children}</span>
      {trailing != null && <span className="ms-auto shrink-0">{trailing}</span>}
    </>
  );
}

export interface DropdownMenuItemProps extends React.ComponentPropsWithoutRef<typeof Item> {
  destructive?: boolean;
  /** Content pushed to the end of the row (shortcut, direction arrow). */
  trailing?: ReactNode;
}

const DropdownMenuItem = forwardRef<React.ComponentRef<typeof Item>, DropdownMenuItemProps>(
  ({ className, destructive, trailing, children, ...props }, ref) => (
    <Item ref={ref} className={cn(itemClass(destructive), className)} {...props}>
      {typeof children === "string" || typeof children === "number" ? (
        <ItemBody trailing={trailing}>{children}</ItemBody>
      ) : trailing != null ? (
        <>
          {children}
          <span className="ms-auto shrink-0">{trailing}</span>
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
const indicatorCol = "flex size-4 shrink-0 items-center justify-center";

export interface DropdownMenuCheckboxItemProps extends React.ComponentPropsWithoutRef<typeof CheckboxItem> {
  destructive?: boolean;
  trailing?: ReactNode;
  /** Keep the menu open after toggling (default true = close, the Radix default). */
  closeOnSelect?: boolean;
}

const DropdownMenuCheckboxItem = forwardRef<React.ComponentRef<typeof CheckboxItem>, DropdownMenuCheckboxItemProps>(
  ({ className, destructive, trailing, closeOnSelect = true, onSelect, children, ...props }, ref) => (
    <CheckboxItem
      ref={ref}
      className={cn(itemClass(destructive), className)}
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
  destructive?: boolean;
  trailing?: ReactNode;
}

const DropdownMenuRadioItem = forwardRef<React.ComponentRef<typeof RadioItem>, DropdownMenuRadioItemProps>(
  ({ className, destructive, trailing, children, ...props }, ref) => (
    <RadioItem ref={ref} className={cn(itemClass(destructive), className)} {...props}>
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
    <Separator ref={ref} className={cn("-mx-1 my-1 h-px bg-border-subtle", className)} {...props} />
  ),
);
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

const DropdownMenuLabel = forwardRef<React.ComponentRef<typeof Label>, React.ComponentPropsWithoutRef<typeof Label>>(
  ({ className, ...props }, ref) => (
    <Label ref={ref} className={cn("px-3 py-1.5 text-xs font-semibold text-muted", className)} {...props} />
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
        "relative flex cursor-default select-none items-center gap-inline rounded-ui-sm px-3 py-1.5 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        "focus:bg-secondary focus:text-secondary-fg data-[state=open]:bg-secondary data-[state=open]:text-secondary-fg",
        className,
      )}
      {...props}
    >
      {children}
      {/* Sized by the menu icon token, like a leading item icon (#111). The gap to the label is the
          row's own gap-inline plus ms-auto, never padding: padding on an svg shrinks the glyph. */}
      <svg viewBox="0 0 8 8" aria-hidden="true" className="ms-auto size-[var(--icon-size-md)] shrink-0 fill-none">
        <path d="M3 1.5l2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </SubTrigger>
  ),
);
DropdownSubmenuTrigger.displayName = "DropdownSubmenuTrigger";

const DropdownSubmenuContent = forwardRef<React.ComponentRef<typeof SubContent>, React.ComponentPropsWithoutRef<typeof SubContent>>(
  ({ className, ...props }, ref) => (
    <Portal>
      <SubContent
        ref={ref}
        sideOffset={2}
        alignOffset={-4}
        className={cn(
          "backdrop-blur-ui z-[var(--z-overlay)] min-w-[8rem] overflow-hidden rounded-ui border border-border bg-bg p-1 shadow-lg",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          className,
        )}
        {...props}
      />
    </Portal>
  ),
);
DropdownSubmenuContent.displayName = "DropdownSubmenuContent";

export {
  Root as DropdownMenu,
  Trigger as DropdownMenuTrigger,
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
