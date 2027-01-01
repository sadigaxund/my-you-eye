import { forwardRef } from "react";
import { Provider, Root, Trigger, Portal, Content } from "@radix-ui/react-tooltip";
import { cn } from "../../lib/cn";
import { useWindowRef, usePopupWindowState } from "../../lib/popup-window";
import { useTooltipGuard } from "./Tooltip.guard";
import { EscapeContent } from "./Tooltip.escape";

const TooltipProvider = Provider;

// Text slot strategy: wrap at a reading width (--width-tooltip-max, capped at the viewport minus
// a margin) with `wrap-anywhere` so an unbroken token cannot overflow; `text-wrap-prose` avoids orphans.
const contentClass = [
  "backdrop-blur-ui z-[var(--z-overlay)] max-w-[min(var(--width-tooltip-max),calc(100vw-2rem))] overflow-hidden wrap-anywhere whitespace-pre-line text-wrap-prose rounded-ui-sm bg-bg text-fg border border-border px-2.5 py-1 text-xs shadow-lg",
  "data-[state=delayed-open]:animate-in data-[state=closed]:animate-out",
].join(" ");

interface TooltipProps {
  content: string;
  side?: "top" | "right" | "bottom" | "left";
  /** Where along `side` the bubble sits. Default "center"; "start" lines up with the trigger's start edge. */
  align?: ContentProps["align"];
  /** Room kept between the bubble and the window's edges, in px. Default 0. */
  collisionPadding?: ContentProps["collisionPadding"];
  /** Distance from the trigger, in px. Default 4. */
  sideOffset?: ContentProps["sideOffset"];
  /** Shift along `side` away from the `align` edge, in px (not with "center"). Default 0. */
  alignOffset?: ContentProps["alignOffset"];
  children: React.ReactNode;
}

type ContentProps = React.ComponentPropsWithoutRef<typeof Content>;

const Tooltip = ({ content, side = "top", align, collisionPadding, sideOffset = 4, alignOffset, children }: TooltipProps) => {
  const { onEscapeKeyDown, ...guard } = useTooltipGuard();
  const popup = usePopupWindowState();
  const triggerRef = useWindowRef<HTMLButtonElement>(undefined, popup);
  if (!content) return <>{children}</>; // zero state: nothing to show
  return (
  // Radix tracks the pointer's way to the bubble on the main document only, so in another window the
  // bubble would never close: there it closes as soon as the pointer leaves the trigger.
  <Root disableHoverableContent={popup.body ? true : undefined}>
    <Trigger asChild {...guard} ref={triggerRef}>{children}</Trigger>
    <Portal container={popup.body}>
      <TooltipContent {...{ side, align, collisionPadding, sideOffset, alignOffset, onEscapeKeyDown }}>{content}</TooltipContent>
    </Portal>
  </Root>
  );
};

/** The tooltip bubble, for a composed tooltip. Esc closes it without using the key press up (#219). */
const TooltipContent = forwardRef<React.ComponentRef<typeof Content>, React.ComponentPropsWithoutRef<typeof Content>>(
  ({ className, ...props }, ref) => (
    <EscapeContent
      ref={ref}
      sideOffset={4}
      className={cn(contentClass, className)}
      {...props}
    />
  ),
);
TooltipContent.displayName = "TooltipContent";

export { TooltipProvider, Tooltip, TooltipContent, Root as TooltipRoot, Trigger as TooltipTrigger };
