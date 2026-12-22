import { forwardRef } from "react";
import { Root, Trigger, Anchor, Portal, Content, Close } from "@radix-ui/react-popover";
import { cn } from "../../lib/cn";
import { guardEscape } from "../../lib/escape-guard";
import { TriggerContext, useTriggerHolder, useTriggerRef, useCloseOnScroll, CloseClick } from "../../lib/close-on-scroll";

/** Radix's Root, plus a note of the trigger element for `closeOnScroll`. */
function Popover(props: React.ComponentPropsWithoutRef<typeof Root>) {
  return (
    <TriggerContext.Provider value={useTriggerHolder()}>
      <Root {...props} />
    </TriggerContext.Provider>
  );
}

const PopoverTrigger = forwardRef<React.ComponentRef<typeof Trigger>, React.ComponentPropsWithoutRef<typeof Trigger>>(
  (props, ref) => <Trigger {...props} ref={useTriggerRef(ref)} />,
);
PopoverTrigger.displayName = "PopoverTrigger";

/**
 * Positions `PopoverContent` against an element that is not the trigger (for
 * example a text field a suggestion list opens under). Clicking it does not
 * toggle the popover and focus stays where it was.
 */
const PopoverAnchor = forwardRef<React.ComponentRef<typeof Anchor>, React.ComponentPropsWithoutRef<typeof Anchor>>(
  (props, ref) => <Anchor {...props} ref={useTriggerRef(ref, true)} />,
);
PopoverAnchor.displayName = "PopoverAnchor";

export interface PopoverContentProps extends React.ComponentPropsWithoutRef<typeof Content> {
  /** Close when an ancestor of the trigger (the page included) scrolls; never for a scroll inside the popup. Default false. */
  closeOnScroll?: boolean;
}

/**
 * The floating panel. Forwards every Radix `Popover.Content` prop (`side`,
 * `align`, `onOpenAutoFocus`, `onInteractOutside`, ...) to Radix. Default
 * width is `w-72`; override it through `className` (for example
 * `w-[var(--radix-popover-trigger-width)]` to match the trigger or
 * `PopoverAnchor`).
 *
 * It follows its trigger on scroll and resize. A trigger that moves by a transform alone (a press
 * effect) does not move it; pass `updatePositionStrategy="always"` to track every frame.
 */
const PopoverContent = forwardRef<React.ComponentRef<typeof Content>, PopoverContentProps>(
  ({ className, children, onEscapeKeyDown, onCloseAutoFocus, closeOnScroll = false, ...props }, ref) => {
    const scroll = useCloseOnScroll(closeOnScroll, ref);
    return (
      <Portal>
        <Content
          ref={scroll.ref}
          sideOffset={4}
          onEscapeKeyDown={guardEscape(onEscapeKeyDown)}
          onCloseAutoFocus={scroll.onCloseAutoFocus(onCloseAutoFocus)}
          className={cn(
            "backdrop-blur-ui z-[var(--z-overlay)] w-72 rounded-ui border border-border bg-surface-elevated p-panel shadow-lg outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            // Or a scroller inside, once at its end, hands the wheel to the page, and that closes the popup.
            closeOnScroll && "overscroll-contain [&_*]:overscroll-contain",
            className,
          )}
          {...props}
        >
          {children}
          {scroll.closing && (
            <Close asChild>
              <CloseClick />
            </Close>
          )}
        </Content>
      </Portal>
    );
  },
);
PopoverContent.displayName = "PopoverContent";

export { Popover, PopoverTrigger, PopoverAnchor, PopoverContent, Close as PopoverClose };
