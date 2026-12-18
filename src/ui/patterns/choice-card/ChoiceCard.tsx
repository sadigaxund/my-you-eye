import { forwardRef, useId } from "react";
import type { ComponentPropsWithoutRef, ComponentRef, CSSProperties, ReactNode, Ref } from "react";
import { Item } from "@radix-ui/react-radio-group";
import { cva } from "class-variance-authority";
import { cn } from "../../../lib/cn";
import { cardVariants } from "../../card";

// The card is Card's own surface; the radio Item is an absolute overlay that also paints the
// state (hover, selected border + tint, focus ring), so the content is never inside the button.
const choiceCardVariants = cva(
  "relative flex min-w-0 flex-col gap-inline bg-surface text-fg has-[button:disabled]:opacity-50",
  {
    variants: {
      radius: { ui: "rounded-ui", lg: "rounded-ui-lg", sm: "rounded-ui-sm" },
      padding: { sm: "p-panel-sm", md: "p-panel", lg: "p-panel-lg", step: "p-(--choice-card-pad)" },
    },
    defaultVariants: { radius: "ui", padding: "md" },
  },
);
// Media bleeds to the card's edge by cancelling whichever padding the card uses.
const mediaVariants = cva("relative block min-w-0 overflow-hidden rounded-t-[inherit] [&_img]:block [&_img]:size-full [&_img]:object-cover", {
  variants: {
    padding: { sm: "-mx-panel-sm -mt-panel-sm", md: "-mx-panel -mt-panel", lg: "-mx-panel-lg -mt-panel-lg", step: "-mx-(--choice-card-pad) -mt-(--choice-card-pad)" },
    mediaGap: { sm: "", md: "mb-1" },
    aspect: { auto: "", video: "aspect-video", square: "aspect-square", wide: "aspect-[2/1]" },
  },
  defaultVariants: { padding: "md", aspect: "auto", mediaGap: "sm" },
});
const overlayVariants = cva(
  "absolute inset-0 cursor-pointer rounded-[inherit] border border-transparent text-start focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring data-[state=checked]:border-primary data-[state=checked]:bg-primary-soft disabled:cursor-not-allowed disabled:hover:bg-transparent",
  {
    variants: { hover: { secondary: "hover:bg-secondary/50", surface: "hover:bg-surface-hover" } },
    defaultVariants: { hover: "secondary" },
  },
);

export interface ChoiceCardProps
  extends Omit<ComponentPropsWithoutRef<typeof Item>, "title" | "children" | "asChild" | "value"> {
  /** Identifies the card inside its `ChoiceCardGroup` (radio mode). Not used in toggle mode. */
  value?: string;
  /** Toggle mode: when set the card is a standalone `aria-pressed` button (no group, no radio), and
   *  clicking the selected card un-selects it. Controlled: pair with `onSelectedChange`. */
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** Picture bleeding edge to edge above the title; the card's radius clips it and `<img>` fills it (object-cover). */
  media?: ReactNode;
  /** Shape of the media box. Default "auto" (the media's own height). */
  mediaAspect?: "auto" | "video" | "square" | "wide";
  /** Card corner radius token. Default "ui". */
  radius?: "ui" | "lg" | "sm";
  /**
   * Card padding: a token ("sm" 12px, "md" 16px default, "lg" 24px) or a step of the spacing
   * scale (`3.5` or `"3.5"` = 14px, any number x `--spacing`). The media's bleed follows it.
   */
  padding?: "sm" | "md" | "lg" | number | `${number}`;
  /** Space under the media: "sm" (default, the card's gap) or "md" (4px more, the title starts lower). */
  mediaGap?: "sm" | "md";
  /** Hover fill: "secondary" (default, `secondary/50`) or "surface" (`surface-hover`). */
  hover?: "secondary" | "surface";
  /** Title weight. Default "medium". */
  titleWeight?: "medium" | "semibold";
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
  (
    { leading, title, badge, description, footer, className, selected, onSelectedChange, media, mediaAspect, mediaGap, radius, padding, hover, titleWeight, ...props },
    ref,
  ) => {
    const id = useId();
    const titleId = `${id}-t`;
    const descId = `${id}-d`;
    const named = padding === undefined || padding === "sm" || padding === "md" || padding === "lg";
    const padVariant = named ? padding : "step";
    // An own accessible name (aria-label) replaces the title; a caller's aria-labelledby wins over both
    // (the spread of `props` comes after and overrides this).
    const labelledBy = (props as { "aria-label"?: string })["aria-label"] ? undefined : titleId;
    return (
      <div
        className={cn(cardVariants(), choiceCardVariants({ radius, padding: padVariant }), className)}
        style={{ borderWidth: "var(--border-width)", ...(named ? null : ({ "--choice-card-pad": `calc(var(--spacing) * ${padding})` } as CSSProperties)) }}
      >
        {selected !== undefined ? (
          // Toggle mode: a plain pressed-state button; `data-state` reuses the radio overlay's checked look.
          <button
            ref={ref as unknown as Ref<HTMLButtonElement>}
            type="button"
            aria-pressed={selected}
            aria-labelledby={labelledBy}
            aria-describedby={description ? descId : undefined}
            data-state={selected ? "checked" : "unchecked"}
            className={overlayVariants({ hover })}
            style={{ borderWidth: "var(--border-width)" }}
            {...(props as ComponentPropsWithoutRef<"button">)}
            onClick={(e) => {
              (props as ComponentPropsWithoutRef<"button">).onClick?.(e);
              if (!e.defaultPrevented) onSelectedChange?.(!selected);
            }}
          />
        ) : (
          <Item
            ref={ref}
            value={props.value ?? ""}
            aria-labelledby={labelledBy}
            aria-describedby={description ? descId : undefined}
            className={overlayVariants({ hover })}
            style={{ borderWidth: "var(--border-width)" }}
            {...props}
          />
        )}
        {media ? <div className={mediaVariants({ padding: padVariant, aspect: mediaAspect, mediaGap })}>{media}</div> : null}
        <div className="flex min-w-0 items-center gap-inline">
          {leading ? <div className="relative z-10 shrink-0">{leading}</div> : null}
          {/* title: truncate (+title attr for plain text); badge never shrinks. */}
          <div id={titleId} title={typeof title === "string" ? title : undefined} className={cn("min-w-0 flex-1 truncate", titleWeight === "semibold" ? "font-semibold" : "font-medium")}>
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
