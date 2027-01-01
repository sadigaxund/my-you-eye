import { forwardRef } from "react";
import { Root, Trigger, Anchor, Portal, Content, Close } from "@radix-ui/react-popover";
import { cn } from "../../lib/cn";
import { useForeignPopup } from "../../lib/popup-foreign";
import { PopupWindowProvider, PopupPortal, useWindowRef } from "../../lib/popup-window";
import { guardEscape } from "../../lib/escape-guard";
import { TriggerContext, useTriggerHolder, useTriggerRef, useCloseOnScroll, CloseClick } from "../../lib/close-on-scroll";
import { HintContext, useHintState, useHintTrigger, useHintContent } from "./Popover.hint";

/** Radix's Root, plus a note of the trigger element for `closeOnScroll`. */
function Popover(props: React.ComponentPropsWithoutRef<typeof Root>) {
  return (
    <TriggerContext.Provider value={useTriggerHolder()}>
      <PopupWindowProvider>
        <HintContext.Provider value={useHintState()}>
          <Root {...props} />
        </HintContext.Provider>
      </PopupWindowProvider>
    </TriggerContext.Provider>
  );
}

const PopoverTrigger = forwardRef<React.ComponentRef<typeof Trigger>, React.ComponentPropsWithoutRef<typeof Trigger>>(
  (props, ref) => <Trigger {...useHintTrigger(props)} ref={useTriggerRef(useWindowRef(ref))} />,
);
PopoverTrigger.displayName = "PopoverTrigger";

/**
 * Positions `PopoverContent` against an element that is not the trigger (for
 * example a text field a suggestion list opens under). Clicking it does not
 * toggle the popover and focus stays where it was.
 */
const PopoverAnchor = forwardRef<React.ComponentRef<typeof Anchor>, React.ComponentPropsWithoutRef<typeof Anchor>>(
  (props, ref) => <Anchor {...props} ref={useTriggerRef(useWindowRef(ref), true)} />,
);
PopoverAnchor.displayName = "PopoverAnchor";

export interface PopoverContentProps extends React.ComponentPropsWithoutRef<typeof Content> {
  /** Close when an ancestor of the trigger (the page included) scrolls; never for a scroll inside the popup. Default false. */
  closeOnScroll?: boolean;
  /**
   * "hint" is for text alone (an (i) that opens on a tap): `role="tooltip"`, the focus stays where it
   * is, and the trigger is described by the text while it is open, with no `aria-haspopup`. Esc and a
   * press outside close it as usual. Nothing in it can be reached by Tab, so put no control in it.
   * Default "dialog".
   */
  kind?: "dialog" | "hint";
}

/**
 * The floating panel. Forwards every Radix `Popover.Content` prop (`side`,
 * `align`, `onOpenAutoFocus`, `onInteractOutside`, ...) to Radix. Default
 * width is `w-72`; override it through `className` (for example
 * `w-[var(--radix-popover-trigger-width)]` to match the trigger or
 * `PopoverAnchor`).
 *
 * A trigger portalled into another window (`window.open`, picture-in-picture) gets its popup there,
 * with no prop; the app copies the stylesheets into that window itself.
 *
 * It follows its trigger on scroll and resize. A trigger that moves by a transform alone (a press
 * effect) does not move it; pass `updatePositionStrategy="always"` to track every frame.
 */
const PopoverContent = forwardRef<React.ComponentRef<typeof Content>, PopoverContentProps>(
  ({ className, children, kind = "dialog", onOpenAutoFocus, onEscapeKeyDown, onCloseAutoFocus, onPointerDownOutside, onInteractOutside, onPointerDownCapture, closeOnScroll = false, ...props }, ref) => {
    const scroll = useCloseOnScroll(closeOnScroll, ref);
    const foreign = useForeignPopup(scroll.content, { trigger: scroll.trigger, close: scroll.close, onPointerDownOutside, onInteractOutside });
    const isHint = kind === "hint";
    const hint = useHintContent(isHint, scroll.ref);
    // Innermost, so neither the scroll close nor the second window's close moves a hint's focus.
    const closeFocus = foreign.onCloseAutoFocus(scroll.onCloseAutoFocus(isHint ? hint.onCloseAutoFocus(onCloseAutoFocus) : onCloseAutoFocus));
    return (
      <PopupPortal portal={Portal}>
        <Content
          ref={hint.ref}
          sideOffset={4}
          {...(isHint ? { role: "tooltip" } : {})}
          onOpenAutoFocus={isHint ? hint.onOpenAutoFocus(onOpenAutoFocus) : onOpenAutoFocus}
          onEscapeKeyDown={guardEscape(onEscapeKeyDown)}
          onCloseAutoFocus={closeFocus}
          onPointerDownOutside={onPointerDownOutside}
          onInteractOutside={onInteractOutside}
          onPointerDownCapture={(e) => { foreign.onPointerDownCapture(); onPointerDownCapture?.(e); }}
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
      </PopupPortal>
    );
  },
);
PopoverContent.displayName = "PopoverContent";

export { Popover, PopoverTrigger, PopoverAnchor, PopoverContent, Close as PopoverClose };
