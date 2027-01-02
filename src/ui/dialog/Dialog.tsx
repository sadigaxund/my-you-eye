import { createContext, forwardRef, useCallback, useContext } from "react";
import { Root, Trigger, Overlay, Content, Title, Description, Close } from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { guardEscape } from "../../lib/escape-guard";
import { OverlayPortal, useOutsidePressGuard } from "../../lib/overlay-portal";

const dialogOverlay =
  "fixed inset-0 z-[var(--z-overlay)] bg-overlay data-[state=open]:animate-in data-[state=closed]:animate-out";

const dialogContentVariants = cva(
  "fixed left-1/2 top-1/2 z-[var(--z-overlay)] w-[calc(100%-2*var(--dialog-margin-inline,var(--spacing-viewport-margin)))] -translate-x-1/2 -translate-y-1/2 max-h-[calc(100dvh-2*var(--spacing-viewport-margin))] overflow-y-auto has-[[data-dialog-body]]:flex has-[[data-dialog-body]]:flex-col rounded-ui bg-surface-elevated p-6 shadow-lg outline-none overscroll-contain data-[state=open]:animate-in data-[state=closed]:animate-out",
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-3xl",
        // The whole width between the side margins; the height still follows the content.
        full: "max-w-none",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface DialogContentProps
  extends React.ComponentPropsWithoutRef<typeof Content>,
    VariantProps<typeof dialogContentVariants> {
  /** Render the top-right close button. Default true; set false when the dialog has its own Cancel (e.g. ConfirmDialog). Escape and outside click still close. */
  showClose?: boolean;
  /** Accessible name of the built-in close button. Default "Close". */
  closeLabel?: string;
}

/** True under a DialogContent that draws the corner Close: the header keeps room for it (#282). */
const CloseRoom = createContext(false);

const dialogOverlayWithBlur = `${dialogOverlay} backdrop-blur-ui`;

const DialogContent = forwardRef<React.ComponentRef<typeof Content>, DialogContentProps>(
  ({ className, size, children, showClose = true, closeLabel = "Close", onEscapeKeyDown, onPointerDownOutside, onInteractOutside, ...props }, ref) => {
    const outside = useOutsidePressGuard();
    const setNode = useCallback(
      (node: HTMLDivElement | null) => {
        outside.ref(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [outside, ref],
    );
    return (
    <OverlayPortal>
      <Overlay className={dialogOverlayWithBlur} />
      <Content ref={setNode} className={cn("backdrop-blur-ui", dialogContentVariants({ size }), className)} style={{ borderWidth: "var(--border-width)" }} onEscapeKeyDown={guardEscape(onEscapeKeyDown)} onPointerDownOutside={outside.guard(onPointerDownOutside)} onInteractOutside={outside.guard(onInteractOutside)} {...props} data-close-room={showClose ? "" : undefined}>
        <CloseRoom.Provider value={showClose}>{children}</CloseRoom.Provider>
        {/* Icon-only control: the accessible name is mandatory (#29). Radix's
            DialogContent already warns when DialogTitle is missing — a title
            is REQUIRED; consumers hiding it visually use
            <DialogTitle className="sr-only">. */}
        {showClose && (
        <Close
          aria-label={closeLabel}
          className="absolute end-panel top-panel rounded-ui-sm opacity-70 hover:opacity-100 focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring touch-target"
        >
          <svg viewBox="0 0 15 15" aria-hidden="true" className="size-4 fill-current">
            <path d="M2 2l11 11M13 2L2 13" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </Close>
        )}
      </Content>
    </OverlayPortal>
    );
  },
);
DialogContent.displayName = "DialogContent";

const DialogHeader = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => {
    const closeRoom = useContext(CloseRoom);
    return <div ref={ref} className={cn("flex shrink-0 flex-col gap-1.5 mb-4", closeRoom && "pe-6", className)} {...props} />;
  },
);
DialogHeader.displayName = "DialogHeader";

const DialogTitle = forwardRef<React.ComponentRef<typeof Title>, React.ComponentPropsWithoutRef<typeof Title>>(
  ({ className, ...props }, ref) => (
    <Title ref={ref} className={cn("text-lg font-semibold leading-tight text-balance [[data-close-room]>&]:pe-6", className)} {...props} />
  ),
);
DialogTitle.displayName = "DialogTitle";

const DialogDescription = forwardRef<React.ComponentRef<typeof Description>, React.ComponentPropsWithoutRef<typeof Description>>(
  ({ className, ...props }, ref) => (
    <Description ref={ref} className={cn("text-sm text-muted text-wrap-prose", className)} {...props} />
  ),
);
DialogDescription.displayName = "DialogDescription";

const DialogFooter = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex shrink-0 flex-wrap items-center justify-end gap-inline mt-6", className)} {...props} />
  ),
);
DialogFooter.displayName = "DialogFooter";

export interface DialogBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Fade the top/bottom edges so the region reads as scrollable (same mask as ScrollArea `fade`). */
  fade?: boolean;
}

/**
 * The scrolling middle of a tall dialog (its presence switches DialogContent to a flex column via
 * `:has()`; without it the content stays a block box and the whole dialog scrolls past the cap): sits between DialogHeader and DialogFooter, which stay
 * fixed while this region scrolls once DialogContent reaches its viewport cap. Short dialogs lay
 * out exactly as without it. The small negative/positive inline-block padding pair keeps focus
 * rings of edge-to-edge fields from being clipped by the scroll container.
 */
const DialogBody = forwardRef<HTMLDivElement, DialogBodyProps>(
  ({ className, fade, ...props }, ref) => (
    <div ref={ref} data-dialog-body="" className={cn("-mx-2 min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-1 -my-1", fade && "scroll-fade-y", className)} {...props} />
  ),
);
DialogBody.displayName = "DialogBody";

export {
  Root as Dialog,
  Trigger as DialogTrigger,
  Close as DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
};
