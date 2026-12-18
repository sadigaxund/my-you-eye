import { forwardRef } from "react";
import { Provider, Root, Trigger, Portal, Content } from "@radix-ui/react-tooltip";
import { cn } from "../../lib/cn";
import { useTooltipGuard } from "./Tooltip.guard";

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
  children: React.ReactNode;
}

const Tooltip = ({ content, side = "top", children }: TooltipProps) => {
  const guard = useTooltipGuard();
  if (!content) return <>{children}</>; // zero state: nothing to show
  return (
  <Root>
    <Trigger asChild {...guard}>{children}</Trigger>
    <Portal>
      <Content
        side={side}
        sideOffset={4}
        className={contentClass}
      >
        {content}
      </Content>
    </Portal>
  </Root>
  );
};

const TooltipContent = forwardRef<React.ComponentRef<typeof Content>, React.ComponentPropsWithoutRef<typeof Content>>(
  ({ className, ...props }, ref) => (
    <Content
      ref={ref}
      sideOffset={4}
      className={cn(contentClass, className)}
      {...props}
    />
  ),
);
TooltipContent.displayName = "TooltipContent";

export { TooltipProvider, Tooltip, TooltipContent, Root as TooltipRoot, Trigger as TooltipTrigger };
