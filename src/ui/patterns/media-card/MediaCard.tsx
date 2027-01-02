import { forwardRef, useId } from "react";
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../lib/cn";
import { Image } from "../../image";
import { TitleLead, TitleLeadLabel, TitleText, hasLead, titleHint } from "../media-row/MediaRow.Title";
import { CoverCheckbox, SelectTick, SELECTED_BORDER_CLASS, type SelectionLook } from "../media-row/MediaRow.Select";
import { CoverBadge } from "./MediaCard.CoverBadge";

const mediaCardVariants = cva(
  "group relative flex min-w-0 flex-col gap-2 rounded-ui border border-transparent p-2 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
  {
    variants: {
      active: { true: "border-primary bg-primary-soft", false: "" },
      interactive: { true: "hover:bg-surface-hover", false: "" },
      // Picked (selection mode): tint without `active`'s border; the filled tick on the cover is the other cue.
      selected: { true: "bg-primary-soft", false: "" },
    },
    compoundVariants: [
      { active: true, interactive: true, class: "hover:bg-primary-soft" },
      { selected: true, interactive: true, class: "hover:bg-primary-soft" },
    ],
    defaultVariants: { active: false, interactive: false, selected: false },
  },
);

const NoteIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-1/3" aria-hidden="true">
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
);

export interface MediaCardProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onSelect">,
    Pick<VariantProps<typeof mediaCardVariants>, "active">,
    SelectionLook {
  /** Name under the cover, truncated to one line. */
  title: string;
  /** Secondary part of the title, drawn after it in the subtitle style; one shared truncation. See `MediaRow.titleSuffix`. */
  titleSuffix?: string;
  /**
   * A small decorative mark before the title; same slot as `MediaRow.titleLead` (1cap tall, on the baseline,
   * 0.3em before the name, never cut). With `align="center"` the name stays centred as if the mark were not
   * there and the mark hangs before it; a longer name uses the free room, then slides, then truncates.
   * An svg with padding inside its viewBox looks smaller than the capitals: crop the viewBox to the artwork.
   */
  titleLead?: ReactNode;
  /** What `titleLead` means, in words: screen-reader text read after the title and suffix. Ignored without `titleLead`. */
  titleLeadLabel?: string;
  /** Muted second line, truncated. */
  subtitle?: string;
  /** Cover image URL; `fallbackIcon` shows when empty or failing. */
  cover?: string | null;
  /** Shown when there is no cover or it fails to load. Default: a music note. */
  fallbackIcon?: ReactNode;
  /** Cover shape; default "square". */
  shape?: "square" | "circle";
  /** Action over the cover (e.g. Play). Shown on hover/focus, always on touch; never triggers `onSelect`. */
  overlayAction?: ReactNode;
  /**
   * Always-visible marker on the cover (a count, "New", a duration). Caller-supplied: a `Badge`
   * (or any single element); for `coverBadgePlacement="scrim"` plain text. It is truncated with
   * an ellipsis to the cover width (full text in `title` when it is plain text). Decorative to
   * pointer input: clicks fall through to the card.
   */
  coverBadge?: ReactNode;
  /**
   * Where `coverBadge` sits. Same rule on both shapes except `inset`.
   * - `tab` (default): centred on the bottom edge, half over the cover, cut out by a ring.
   * - `edge`: straddles the bottom-end edge (square: the corner; circle: the 45-degree point of
   *   the circle), ring cut-out. Wide badges grow inward on squares.
   * - `scrim`: no chip; a gradient rises inside the artwork (clipped by the cover's own radius)
   *   with the badge text bottom-centre. Colours: `--shadow-scrim` / `--cover-scrim-fg`.
   * - `inset`: the previous chip inside the bottom-end corner (14.6% in on circles). Natural on squares.
   *
   * Ring colour (`tab`/`edge`) is `var(--media-card-ring, var(--color-bg))`, i.e. the page
   * background. On a card sitting on another surface set the custom property, e.g.
   * `className="[--media-card-ring:var(--color-surface)]"`. `tab`/`edge` reserve
   * `--spacing-cover-badge-reserve` between cover and title only when a badge is present.
   *
   * With `overlayAction` (which owns the bottom-end corner) every placement flips to the top
   * edge (`tab` top-centre, `edge` top-end corner, `scrim` rising from the top, `inset` top-end).
   */
  coverBadgePlacement?: "inset" | "edge" | "tab" | "scrim";
  /**
   * Keeps the room a hanging `coverBadge` takes on a card that has none, so names line up in a row that
   * mixes both. Same place and conditions as with a badge (`tab`, or `edge` on a square; above the cover
   * with `overlayAction`); nothing for `scrim` and `inset`. Default `false`.
   */
  reserveBadge?: boolean;
  /** Alignment of title and subtitle under the cover. Default `start`; `center` suits cover grids with a `tab` badge. Truncation is unchanged. */
  align?: "start" | "center";
  /**
   * Unavailable item: cover and text are dimmed (the library's disabled opacity), no hover fill,
   * `aria-disabled="true"` on the select button; `overlayAction` and `coverBadge` stay at full
   * strength. `onSelect` STILL fires so the app can say why. See `MediaRow.disabled`.
   */
  disabled?: boolean;
  /** Selection mode, part 1: a checkbox on the cover (top-start) on hover / focus starts selecting; not drawn on touch (long-press via `useRowSelection`). See `MediaRow.selectable`. */
  selectable?: boolean;
  /**
   * Selection mode, part 2: the grid is selecting. A round tick sits on the cover (top-start),
   * `overlayAction` is hidden, and a click anywhere on the card toggles it (`onSelectedChange`)
   * instead of calling `onSelect`; the title button becomes `role="checkbox"` with `aria-checked`.
   * A `disabled` card can still be picked. See `MediaRow.selecting`.
   */
  selecting?: boolean;
  /** Picked: tinted (distinct from `active`), filled tick, `aria-checked`. */
  selected?: boolean;
  /** Called with the new state from the cover checkbox, or a card click while `selecting`. */
  onSelectedChange?: (selected: boolean, event: MouseEvent<HTMLElement>) => void;
  /** Accessible name of the cover checkbox. Default `Select <title>`. */
  selectLabel?: string;
  /** Without it the card is static (no button). */
  onSelect?: () => void;
}

/**
 * Cover tile with ONE click target: the title is a "stretched" button whose `::after`
 * covers the card, so no interactive element is nested. `overlayAction` sits above it (`z-10`).
 */
const MediaCard = forwardRef<HTMLDivElement, MediaCardProps>(
  ({ title, titleSuffix, titleLead, titleLeadLabel, subtitle, cover, fallbackIcon, shape = "square", overlayAction, coverBadge, coverBadgePlacement = "tab", reserveBadge = false, align = "start", active, disabled, selectable, selecting, selected, selectedBorder, tickSize, tickShape, tickRestTone, onSelectedChange, selectLabel, onSelect, className, ...props }, ref) => {
    const subId = useId();
    const textAlign = align === "center" ? "text-center" : "text-start";
    const lead = hasLead(titleLead);
    // Centred with a mark: [mark | name | rest]. The outer tracks are equal while there is room, so the name is
    // centred as if the mark were absent; then the start track stops at the mark's width, the name slides, and
    // only then truncates (the idea of Button's `iconPlacement="edge"` label grid).
    const centredLead = lead && align === "center";
    const titleCls = cn(
      "block w-full truncate text-sm font-medium text-fg",
      textAlign,
      centredLead && "grid grid-cols-[minmax(max-content,1fr)_minmax(0,max-content)_minmax(0,1fr)] items-baseline",
    );
    const text = <TitleText title={title} suffix={titleSuffix} />;
    const titleContent = lead ? (
      <>
        <TitleLead className={centredLead ? "justify-self-end" : undefined}>{titleLead}</TitleLead>
        {centredLead ? <span className="min-w-0 truncate">{text}</span> : text}
        <TitleLeadLabel label={titleLeadLabel} />
      </>
    ) : text;
    const dim = disabled && "opacity-50";
    const hint = titleHint(title, titleSuffix);
    // A chip that hangs past the cover edge needs room so it never meets the title.
    const hangs = (!!coverBadge || reserveBadge) && (coverBadgePlacement === "tab" || (coverBadgePlacement === "edge" && shape === "square"));
    return (
      <div
        ref={ref}
        role="listitem"
        data-active={active || undefined}
        className={cn(mediaCardVariants({ active: !!active, interactive: (!!onSelect && !disabled) || !!selecting, selected: !!selecting && !!selected }), selecting && selected && selectedBorder && SELECTED_BORDER_CLASS, className)}
        data-selected={(selecting && selected) || undefined}
        {...props}
      >
        <div
          className={cn(
            "relative",
            hangs && (overlayAction ? "mt-cover-badge-reserve" : "mb-cover-badge-reserve"),
          )}
        >
          <Image
            src={cover ?? ""}
            alt=""
            aspect="square"
            radius={shape === "circle" ? "full" : "md"}
            className={cn("w-full", dim)}
            fallback={fallbackIcon ?? NoteIcon}
          />
          {coverBadge && <CoverBadge placement={coverBadgePlacement} shape={shape} top={!!overlayAction}>{coverBadge}</CoverBadge>}
          {selecting && <SelectTick shape={tickShape} selected={!!selected} large={tickSize === "lg"} className="absolute start-2 top-2 z-10" restTone={tickRestTone} unpickedClass={tickRestTone === "border" ? "bg-bg/70" : "border-fg/80 bg-bg/70"} />}
          {selectable && !selecting && (
            <CoverCheckbox selected={!!selected} label={selectLabel ?? `Select ${title}`} onChange={onSelectedChange} shape={shape} tickShape={tickShape} radiusClass="rounded-ui" size="md" className="inset-0 z-10 group-hover:opacity-100 group-focus-within:opacity-100" />
          )}
          {overlayAction && !selecting && (
            <div className="absolute bottom-2 end-2 z-10 opacity-0 transition-opacity duration-[var(--duration-fast)] group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
              {overlayAction}
            </div>
          )}
        </div>
        <div className={cn("flex min-w-0 flex-col", dim)}>
          {/* Text strategy: truncate (+ title with the full string). */}
          {onSelect || selecting ? (
            <button
              type="button"
              role={selecting ? "checkbox" : undefined}
              aria-checked={selecting ? !!selected : undefined}
              title={hint}
              aria-current={active ? "true" : undefined}
              aria-disabled={disabled && !selecting ? "true" : undefined}
              aria-describedby={subtitle ? subId : undefined}
              data-row-main=""
              onClick={selecting ? (e) => onSelectedChange?.(!selected, e) : onSelect}
              className={cn(
                titleCls,
                disabled && !selecting ? "cursor-not-allowed" : "cursor-pointer",
                "focus-ring after:absolute after:inset-0 after:rounded-ui after:content-[''] focus-visible:after:ring-[length:var(--focus-ring-width)] focus-visible:after:ring-ring focus-visible:after:ring-inset",
              )}
            >
              {titleContent}
            </button>
          ) : (
            <span title={hint} className={titleCls}>{titleContent}</span>
          )}
          {subtitle && <span id={subId} title={subtitle} className={cn("truncate text-xs text-muted", align === "center" && "text-center")}>{subtitle}</span>}
        </div>
      </div>
    );
  },
);
MediaCard.displayName = "MediaCard";

export { MediaCard, mediaCardVariants };
