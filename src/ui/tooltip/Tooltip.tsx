import { forwardRef, useMemo, useRef } from "react";
import { Provider, Root, Trigger, Portal, Content } from "@radix-ui/react-tooltip";
import { cn } from "../../lib/cn";
import { useWindowRef, usePopupWindowState } from "../../lib/popup-window";
import { useTooltipGuard } from "./Tooltip.guard";
import { EscapeContent } from "./Tooltip.escape";
import { DelayContext, useForeignDelay } from "./Tooltip.foreign";

/** Radix's Provider, also noting its delays for triggers in another window. */
function TooltipProvider({ delayDuration = 700, skipDelayDuration = 300, ...props }: React.ComponentProps<typeof Provider>) {
  const closedAt = useRef(-Infinity);
  const delays = useMemo(() => ({ delayDuration, skipDelayDuration, closedAt }), [delayDuration, skipDelayDuration]);
  return (
    <DelayContext.Provider value={delays}>
      <Provider {...{ delayDuration, skipDelayDuration }} {...props} />
    </DelayContext.Provider>
  );
}

// Text slot strategy: wrap at a reading width (--width-tooltip-max, capped at the viewport minus
// a margin) with `wrap-anywhere` so an unbroken token cannot overflow; `text-wrap-prose` avoids orphans.
const contentClass = [
  "backdrop-blur-ui z-[var(--z-overlay)] max-w-[min(var(--width-tooltip-max),calc(100vw-2rem))] overflow-hidden wrap-anywhere whitespace-pre-line text-wrap-prose rounded-ui-sm bg-bg text-fg border border-border px-2.5 py-1 text-xs shadow-lg",
  "data-[state=delayed-open]:animate-in data-[state=closed]:animate-out",
].join(" ");

interface TooltipProps {
  /** Bubble text; an empty string renders the child without a tooltip. */
  content: string;
  /** Side of the trigger the bubble opens on; default "top". */
  side?: "top" | "right" | "bottom" | "left";
  /** Where along `side` the bubble sits. Default "center"; "start" lines up with the trigger's start edge. */
  align?: ContentProps["align"];
  /** Room kept between the bubble and the window's edges, in px. Default 0. */
  collisionPadding?: ContentProps["collisionPadding"];
  /** Distance from the trigger, in px. Default 4. */
  sideOffset?: ContentProps["sideOffset"];
  /** Shift along `side` away from the `align` edge, in px (not with "center"). Default 0. */
  alignOffset?: ContentProps["alignOffset"];
  /** The trigger element; it needs a `TooltipProvider` higher up. */
  children: React.ReactNode;
}

type ContentProps = React.ComponentPropsWithoutRef<typeof Content>;

const Tooltip = ({ content, side = "top", align, collisionPadding, sideOffset = 4, alignOffset, children }: TooltipProps) => {
  const { onEscapeKeyDown, ...guard } = useTooltipGuard();
  const popup = usePopupWindowState();
  const delay = useForeignDelay();
  const triggerRef = useWindowRef<HTMLButtonElement>(undefined, popup);
  if (!content) return <>{children}</>; // zero state: nothing to show
  return (
  // Radix tracks the pointer's way to the bubble on the main document only, so in another window the
  // bubble would never close: there it closes as soon as the pointer leaves the trigger.
  <Root disableHoverableContent={popup.body ? true : undefined} onOpenChange={delay.onOpenChange}>
    <Trigger
      asChild
      ref={triggerRef}
      onPointerDown={(e) => { delay.cancel(); guard.onPointerDown(e); }}
      onPointerMove={(e) => { guard.onPointerMove(e); delay.onPointerMove(e); }}
      onPointerLeave={delay.cancel}
      onClick={delay.cancel}
      onBlur={delay.cancel}
      onFocus={(e) => { guard.onFocus(e); delay.onFocus(e); }}
    >
      {children}
    </Trigger>
    {delay.opener}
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
