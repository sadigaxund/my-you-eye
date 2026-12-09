import { forwardRef, useId } from "react";
import type { ComponentPropsWithoutRef, ComponentRef, ReactNode } from "react";
import { Item } from "@radix-ui/react-radio-group";
import { cva } from "class-variance-authority";
import { cn } from "../../../lib/cn";
import { cardVariants } from "../../card";

// The card is Card's own surface; the radio Item is an absolute overlay that also paints the
// state (hover, selected border + tint, focus ring), so the content is never inside the button.
const choiceCardVariants = cva(
  "relative flex min-w-0 flex-col gap-inline rounded-ui bg-surface p-panel text-fg has-[button:disabled]:opacity-50",
);
const overlayVariants = cva(
  "absolute inset-0 cursor-pointer rounded-[inherit] border border-transparent text-start hover:bg-secondary/50 focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring data-[state=checked]:border-primary data-[state=checked]:bg-primary-soft disabled:cursor-not-allowed disabled:hover:bg-transparent",
);

export interface ChoiceCardProps
  extends Omit<ComponentPropsWithoutRef<typeof Item>, "title" | "children" | "asChild"> {
  /** Required: identifies the card inside its group. */
  value: string;
  /** Mark at the start; may hold its own interactive control (it sits above the overlay). */
  leading?: ReactNode;
  /** Radio's accessible name. Truncates with a `title` tooltip when it is plain text. */
  title: ReactNode;
  badge?: ReactNode;
  /** Wraps anywhere; becomes the radio's accessible description. */
  description?: ReactNode;
  /** Pinned to the card's bottom (`mt-auto`) so footers align across a grid row. */
  footer?: ReactNode;
  /** Class for the card (outer element); the radio overlay is internal. */
  className?: string;
}

const ChoiceCard = forwardRef<ComponentRef<typeof Item>, ChoiceCardProps>(
  ({ leading, title, badge, description, footer, className, ...props }, ref) => {
    const id = useId();
    const titleId = `${id}-t`;
    const descId = `${id}-d`;
    return (
      <div className={cn(cardVariants(), choiceCardVariants(), className)} style={{ borderWidth: "var(--border-width)" }}>
        <Item
          ref={ref}
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
          className={overlayVariants()}
          style={{ borderWidth: "var(--border-width)" }}
          {...props}
        />
        <div className="flex min-w-0 items-center gap-inline">
          {leading ? <div className="relative z-10 shrink-0">{leading}</div> : null}
          {/* title: truncate (+title attr for plain text); badge never shrinks. */}
          <div id={titleId} title={typeof title === "string" ? title : undefined} className="min-w-0 flex-1 truncate font-medium">
            {title}
          </div>
          {badge ? <div className="shrink-0">{badge}</div> : null}
        </div>
        {/* description: wraps anywhere (never truncates). */}
        {description ? (
          <div id={descId} className="min-w-0 text-sm text-muted wrap-anywhere text-wrap-prose">
            {description}
          </div>
        ) : null}
        {footer ? <div className="mt-auto min-w-0 pt-inline">{footer}</div> : null}
      </div>
    );
  },
);
ChoiceCard.displayName = "ChoiceCard";

export { ChoiceCard, choiceCardVariants };
