import { createContext, forwardRef, useCallback, useContext, useRef } from "react";
import { Root, Trigger, Overlay, Content, Title, Description, Close } from "@radix-ui/react-dialog";
import type { VariantProps } from "class-variance-authority";
import { ScrollArea } from "../scroll-area";
import { cn } from "../../lib/cn";
import { guardEscape } from "../../lib/escape-guard";
import { OverlayPortal, useOutsidePressGuard } from "../../lib/overlay-portal";
import { drawerContentVariants, drawerOverlay } from "./Drawer.styles";
import { SheetContext, useSheet, useSheetDrag, withDrag } from "./Drawer.sheet";

/** True under a DrawerContent that draws the corner Close: the header keeps room for it (#282). */
const CloseRoom = createContext(false);

export interface DrawerContentProps
  extends React.ComponentPropsWithoutRef<typeof Content>,
    VariantProps<typeof drawerContentVariants> {
  /**
   * Edge the drawer slides from. Default `"right"`.
   * `size` for `left`/`right` is the width (`sm` 18rem, `md` 24rem, `lg` 30rem;
   * `auto`/`full` fall back to `md`). For `bottom` it is the height:
   * `auto` (also `sm`/`md`/`lg`) hugs content up to 85dvh, `full` fills the
   * viewport below the top safe-area inset. `screen` (any side) covers the whole window edge to
   * edge, with no corners, border or safe-area padding: the content keeps clear of the insets itself.
   */
  side?: "left" | "right" | "bottom";
  /**
   * Bottom only: `"full"` removes the 42rem width cap and the centring, for every height (`size`).
   * Default `"default"`. Does nothing for `left`/`right` (their width is `size`).
   */
  width?: "default" | "full";
  /** Bottom only: draw the sheet's outline (top, left, right). Default true; corners stay either way. */
  bordered?: boolean;
  /** Render the top-right close button. Default true; set false when a custom header owns it. */
  showClose?: boolean;
  /** Accessible name of the built-in close button. Default "Close". */
  closeLabel?: string;
  /**
   * Bottom only: show a grab handle. `true` (default) puts it in its own strip above the
   * content; `"overlay"` draws it over the top of the content (a translucent dark pill with a
   * light edge, legible on any image or theme) so a full-bleed cover can run to the sheet's top edge.
   */
  grabber?: boolean | "overlay";
  /**
   * Bottom only: drag down to dismiss (>96px, or a flick: >24px and >0.6px/ms over the last 80ms).
   * Default true. The sheet leaves at the finger's speed and `onOpenChange(false)` fires once it is
   * off screen (120-280ms after release; at once with reduced motion). If the app keeps it open, it slides back.
   */
  swipeToDismiss?: boolean;
  /**
   * Bottom only: where the dismiss drag may start. `"header"` (default): the handle and
   * `DrawerHeader`. `"content"`: anywhere in the sheet, for a mostly vertical downward drag, but
   * only while the scroll container under the pointer is at its top (otherwise it scrolls).
   * Buttons, links and labels may start the drag (like a native sheet): it locks after 6px of
   * downward travel and the click that follows is swallowed, so a plain tap still presses.
   * Form fields, `[role=slider|switch|checkbox]`, contenteditable, `touch-action: none` elements
   * (SeekBar) and anything inside `[data-no-drag]` keep their own gesture; images and links never
   * start a native drag. The default `"header"` area still ignores buttons (e.g. the close button).
   */
  dragArea?: "header" | "content";
}

const DrawerContent = forwardRef<React.ComponentRef<typeof Content>, DrawerContentProps>(
  (
    { className, side = "right", size, width, bordered = true, children, showClose = true, closeLabel = "Close", grabber = true, swipeToDismiss = true, dragArea = "header", onEscapeKeyDown, onPointerDownOutside, onInteractOutside, ...props },
    ref,
  ) => {
    const isBottom = side === "bottom";
    const innerRef = useRef<HTMLDivElement | null>(null);
    const closeRef = useRef<HTMLButtonElement | null>(null);
    const setRef = useCallback(
      (node: HTMLDivElement | null) => {
        innerRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    const overlayRef = useRef<HTMLDivElement | null>(null);
    const swipe = isBottom && swipeToDismiss;
    const contentDrag = swipe && dragArea === "content";
    // The exit and the press guard need each other: the guard is reached through a ref.
    const guardRef = useRef<{ touch: () => void }>(null);
    const onReset = useCallback(() => guardRef.current?.touch(), []);
    const close = useCallback(() => closeRef.current?.click(), []);
    const { dragProps, attach, isLeaving, cancelExit } = useSheetDrag(innerRef, close, contentDrag, { overlayRef, onReset });
    // Presses on a leaving sheet's overlay are ignored; reopening it cancels the exit.
    const outside = useOutsidePressGuard({ ignore: isLeaving, onReopen: cancelExit });
    guardRef.current = outside;
    const setNode = useCallback(
      (node: HTMLDivElement | null) => {
        setRef(node);
        attach(node);
        outside.ref(node);
      },
      [setRef, attach, outside],
    );
    // Handle/header drag props; in content mode the whole sheet listens instead.
    const handleDrag = swipe && !contentDrag ? dragProps : undefined;
    const sheetDrag = contentDrag ? dragProps : undefined;
    const overlayGrabber = grabber === "overlay";

    return (
      <OverlayPortal>
        <Overlay ref={overlayRef} className={drawerOverlay} />
        <Content
          ref={setNode}
          className={cn("backdrop-blur-ui", drawerContentVariants({ side, size, width }), isBottom && !bordered && "border-0", contentDrag && "overscroll-contain", className)}
          // Content mode: an <img> must never start the browser's native drag (it would swallow the swipe).
          onDragStart={contentDrag ? (e) => e.preventDefault() : undefined}
          onEscapeKeyDown={guardEscape(onEscapeKeyDown)}
          onPointerDownOutside={outside.guard(onPointerDownOutside)}
          onInteractOutside={outside.guard(onInteractOutside)}
          {...withDrag(sheetDrag, props)}
          data-close-room={showClose ? "" : undefined}
        >
          <CloseRoom.Provider value={showClose}>
            <SheetContext.Provider value={{ side, dragProps: handleDrag }}>
              {isBottom && grabber && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "flex shrink-0 justify-center py-inline",
                    swipe && "cursor-grab",
                    handleDrag && "touch-none",
                    // Overlay: out of the flow, over the content; only the pill itself takes pointer events.
                    overlayGrabber && "pointer-events-none absolute inset-x-0 top-0 z-10 py-0",
                  )}
                  {...(overlayGrabber ? {} : handleDrag)}
                >
                  {overlayGrabber ? (
                    <div className={cn("pointer-events-auto px-panel py-inline", handleDrag && "touch-none")} {...handleDrag}>
                      <div className="h-1 w-10 rounded-full bg-black/50 ring-1 ring-white/40" />
                    </div>
                  ) : (
                    <div className="h-1 w-10 rounded-full bg-muted" />
                  )}
                </div>
              )}
              {children}
            </SheetContext.Provider>
          </CloseRoom.Provider>
          {/* Programmatic close target for swipe-to-dismiss (works controlled or not). */}
          {swipe && <Close ref={closeRef} hidden tabIndex={-1} aria-hidden="true" />}
          {showClose && (
            <Close aria-label={closeLabel} className="absolute right-panel top-panel rounded-ui-sm opacity-70 hover:opacity-100 focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring touch-target pointer-coarse:absolute!">
              <svg aria-hidden="true" viewBox="0 0 15 15" className="size-4 fill-current">
                <path d="M2 2l11 11M13 2L2 13" stroke="currentColor" strokeWidth="1.5" fill="none" />
              </svg>
            </Close>
          )}
        </Content>
      </OverlayPortal>
    );
  },
);
DrawerContent.displayName = "DrawerContent";

export interface DrawerHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Draw the line under the header. Default true. */
  divider?: boolean;
}

const DrawerHeader = forwardRef<HTMLDivElement, DrawerHeaderProps>(
  ({ className, divider = true, ...props }, ref) => {
    const { dragProps } = useSheet();
    const closeRoom = useContext(CloseRoom);
    return (
      <div
        ref={ref}
        className={cn("flex flex-col gap-1.5 p-panel", divider && "border-b border-border-subtle", closeRoom && "pe-12", dragProps && "touch-none", className)}
        {...withDrag(dragProps, props)}
      />
    );
  },
);
DrawerHeader.displayName = "DrawerHeader";

const DrawerTitle = forwardRef<React.ComponentRef<typeof Title>, React.ComponentPropsWithoutRef<typeof Title>>(
  ({ className, ...props }, ref) => (
    <Title ref={ref} className={cn("text-lg font-semibold leading-tight text-balance [[data-close-room]>&]:pe-12", className)} {...props} />
  ),
);
DrawerTitle.displayName = "DrawerTitle";

const DrawerDescription = forwardRef<React.ComponentRef<typeof Description>, React.ComponentPropsWithoutRef<typeof Description>>(
  ({ className, ...props }, ref) => (
    <Description ref={ref} className={cn("text-sm text-muted text-wrap-prose", className)} {...props} />
  ),
);
DrawerDescription.displayName = "DrawerDescription";

const DrawerBody = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, ...props }, ref) => {
    const { side } = useSheet();
    // Bottom sheet: a plain scroller that never chains scroll to the page or drags the sheet.
    if (side === "bottom") {
      return (
        <div ref={ref} className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain p-panel", className)} {...props}>
          {children}
        </div>
      );
    }
    return (
      <div ref={ref} className={cn("flex-1", className)} {...props}>
        <ScrollArea className="h-full p-panel">{children}</ScrollArea>
      </div>
    );
  },
);
DrawerBody.displayName = "DrawerBody";

export interface DrawerFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Draw the line above the footer. Default true. */
  divider?: boolean;
}

const DrawerFooter = forwardRef<HTMLDivElement, DrawerFooterProps>(
  ({ className, divider = true, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-wrap items-center justify-end gap-inline p-panel", divider && "border-t border-border-subtle", className)} {...props} />
  ),
);
DrawerFooter.displayName = "DrawerFooter";

export {
  Root as Drawer,
  Trigger as DrawerTrigger,
  Close as DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerBody,
  DrawerFooter,
};
