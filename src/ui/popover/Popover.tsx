import { forwardRef } from "react";
import { Root, Trigger, Anchor, Portal, Content, Close } from "@radix-ui/react-popover";
import { cn } from "../../lib/cn";
import { guardEscape } from "../../lib/escape-guard";

/**
 * The floating panel. Forwards every Radix `Popover.Content` prop (`side`,
 * `align`, `onOpenAutoFocus`, `onInteractOutside`, ...) to Radix. Default
 * width is `w-72`; override it through `className` (for example
 * `w-[var(--radix-popover-trigger-width)]` to match the trigger or
 * `PopoverAnchor`).
 */
const PopoverContent = forwardRef<React.ComponentRef<typeof Content>, React.ComponentPropsWithoutRef<typeof Content>>(
  ({ className, onEscapeKeyDown, ...props }, ref) => (
    <Portal>
      <Content
        ref={ref}
        sideOffset={4}
        updatePositionStrategy="always"
        onEscapeKeyDown={guardEscape(onEscapeKeyDown)}
        className={cn(
          "backdrop-blur-ui z-[var(--z-overlay)] w-72 rounded-ui border border-border bg-surface-elevated p-panel shadow-lg outline-none",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          className,
        )}
        {...props}
      />
    </Portal>
  ),
);
PopoverContent.displayName = "PopoverContent";

/**
 * Positions `PopoverContent` against an element that is not the trigger (for
 * example a text field a suggestion list opens under). Clicking it does not
 * toggle the popover and focus stays where it was.
 */
export { Root as Popover, Trigger as PopoverTrigger, Anchor as PopoverAnchor, PopoverContent, Close as PopoverClose };
