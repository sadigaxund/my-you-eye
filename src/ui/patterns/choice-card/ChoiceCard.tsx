import { forwardRef, useId } from "react";
import type { AnchorHTMLAttributes, ComponentPropsWithoutRef, CSSProperties, HTMLAttributeAnchorTarget, ReactNode } from "react";
import type { Item } from "@radix-ui/react-radio-group";
import { cn } from "../../../lib/cn";
import { cardVariants } from "../../card";
import { ChoiceCardOverlay } from "./ChoiceCard.Overlay";
import { choiceCardVariants, mediaVariants, TILE_LEADING } from "./ChoiceCard.styles";

export interface ChoiceCardProps
  extends Omit<ComponentPropsWithoutRef<typeof Item>, "title" | "children" | "asChild" | "value"> {
  /** Identifies the card inside its `ChoiceCardGroup` (radio mode). Not used in toggle mode. */
  value?: string;
  /** Toggle mode: when set the card is a standalone `aria-pressed` button (no group, no radio), and
   *  clicking the selected card un-selects it. Controlled: pair with `onSelectedChange`. */
  selected?: boolean;
  /** Toggle mode: called with the new state when the card is clicked. */
  onSelectedChange?: (selected: boolean) => void;
  /**
   * Link mode: the card is an `<a href>` (wins over `selected` and a group): no radio or pressed state,
   * same look, hover and focus ring. A `javascript:` address is ignored. The ref is
   * then the `<a>`. A router can take over in `onClick` with `preventDefault()`. With `disabled` the
   * link has no `href`, `aria-disabled` and is dimmed. Inside a group the arrow keys skip it.
   */
  href?: string;
  /** Link mode: where the link opens; `_blank` adds `rel="noopener"`. */
  target?: HTMLAttributeAnchorTarget;
  /** Link mode: the link's `rel`. */
  rel?: string;
  /** Link mode: download the target instead of opening it, optionally under this file name. */
  download?: AnchorHTMLAttributes<HTMLAnchorElement>["download"];
  /** Picture bleeding edge to edge above the title; the card's radius clips it and `<img>` fills it (object-cover). */
  media?: ReactNode;
  /** Shape of the media box. Default "auto" (the media's own height). */
  mediaAspect?: "auto" | "video" | "square" | "wide";
  /**
   * "row" (default): `leading` beside the title. "tile": `leading` over the title, both centred 6px apart,
   * 12px title, padding 10px above and below and 0 at the sides unless `padding` is given; for a row of
   * three to five short choices. A tile's `leading` icon without a size class is 16px, `badge` and
   * `description` stack under the title, `footer` and `media` stay; `badgePlacement` is ignored.
   */
  layout?: "row" | "tile";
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
  /** Small mark such as a `Badge`, placed by `badgePlacement`. */
  badge?: ReactNode;
  /** "end" (default): the badge sits at the row's end. "title": right after the title, 8px away. */
  badgePlacement?: "end" | "title";
  /** Wraps anywhere; becomes the radio's accessible description. */
  description?: ReactNode;
  /** Pinned to the card's bottom (`mt-auto`) so footers align across a grid row. */
  footer?: ReactNode;
  /** Class for the card (outer element); the radio overlay is internal. */
  className?: string;
}

/** The ref is the overlay: a `<button>` (radio or toggle), or the `<a>` when `href` is set. */
const ChoiceCard = forwardRef<HTMLButtonElement | HTMLAnchorElement, ChoiceCardProps>(
  (
    { leading, title, badge, badgePlacement = "end", description, footer, className, selected, onSelectedChange, href, target, rel, download, media, mediaAspect, mediaGap, radius, padding, hover, titleWeight, layout = "row", ...props },
    ref,
  ) => {
    const id = useId();
    const titleId = `${id}-t`;
    const descId = `${id}-d`;
    const named = padding === undefined || padding === "sm" || padding === "md" || padding === "lg";
    const tile = layout === "tile";
    const padVariant = padding === undefined && tile ? "tile" : named ? padding : "step";
    // An own accessible name (aria-label) replaces the title; a caller's aria-labelledby wins over both
    // (the spread of `props` comes after and overrides this).
    const labelledBy = (props as { "aria-label"?: string })["aria-label"] ? undefined : titleId;
    return (
      <div
        className={cn(cardVariants(), choiceCardVariants({ radius, padding: padVariant, hover }), tile && "gap-1.5 text-center", className)}
        style={{ borderWidth: "var(--border-width)", ...(named ? null : ({ "--choice-card-pad": `calc(var(--spacing) * ${padding})` } as CSSProperties)) }}
      >
        <ChoiceCardOverlay
          ref={ref}
          selected={selected}
          onSelectedChange={onSelectedChange}
          href={href}
          target={target}
          rel={rel}
          download={download}
          labelledBy={labelledBy}
          describedBy={description ? descId : undefined}
          item={props}
        />
        {media ? <div className={mediaVariants({ padding: padVariant, aspect: mediaAspect, mediaGap })}>{media}</div> : null}
        {tile ? (
          <div className="flex min-w-0 flex-col items-center gap-1.5 px-1 text-xs">
            {leading ? <div className={TILE_LEADING}>{leading}</div> : null}
            {/* title: truncates, never touches the border. */}
            <div id={titleId} title={typeof title === "string" ? title : undefined} className={cn("w-full min-w-0 truncate", titleWeight === "semibold" ? "font-semibold" : "font-medium")}>
              {title}
            </div>
            {badge ? <div className="max-w-full">{badge}</div> : null}
          </div>
        ) : (
          <div className="flex min-w-0 items-center gap-inline">
            {leading ? <div className="relative z-10 shrink-0">{leading}</div> : null}
            {/* title: truncate (+title attr for plain text); badge never shrinks. */}
            <div id={titleId} title={typeof title === "string" ? title : undefined} className={cn("min-w-0 truncate", badgePlacement === "end" && "flex-1", titleWeight === "semibold" ? "font-semibold" : "font-medium")}>
              {title}
            </div>
            {badge ? <div className="shrink-0">{badge}</div> : null}
          </div>
        )}
        {/* description: wraps anywhere (never truncates). */}
        {description ? (
          <div id={descId} className={cn("min-w-0 text-sm text-muted wrap-anywhere text-wrap-prose", tile && "px-1 text-xs")}>
            {description}
          </div>
        ) : null}
        {footer ? <div className={cn("mt-auto min-w-0 pt-inline", tile && "px-1")}>{footer}</div> : null}
      </div>
    );
  },
);
ChoiceCard.displayName = "ChoiceCard";

export { ChoiceCard, choiceCardVariants };
