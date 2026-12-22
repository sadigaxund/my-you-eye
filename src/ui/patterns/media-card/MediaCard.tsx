import { forwardRef, useId } from "react";
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../lib/cn";
import { Image } from "../../image";
import { TitleText, titleHint } from "../media-row/MediaRow.Title";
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
  title: string;
  /** Secondary part of the title, drawn after it in the subtitle style; one shared truncation. See `MediaRow.titleSuffix`. */
  titleSuffix?: string;
  subtitle?: string;
  cover?: string | null;
  /** Shown when there is no cover or it fails to load. Default: a music note. */
  fallbackIcon?: ReactNode;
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
  ({ title, titleSuffix, subtitle, cover, fallbackIcon, shape = "square", overlayAction, coverBadge, coverBadgePlacement = "tab", align = "start", active, disabled, selectable, selecting, selected, selectedBorder, tickSize, tickShape, tickRestTone, onSelectedChange, selectLabel, onSelect, className, ...props }, ref) => {
    const subId = useId();
    const textAlign = align === "center" ? "text-center" : "text-start";
    const titleCls = cn("block w-full truncate text-sm font-medium text-fg", textAlign);
    const dim = disabled && "opacity-50";
    const hint = titleHint(title, titleSuffix);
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
            // Reserve room for a chip that hangs past the cover edge so it never meets the title.
            coverBadge && !overlayAction && (coverBadgePlacement === "tab" || (coverBadgePlacement === "edge" && shape === "square")) && "mb-cover-badge-reserve",
            coverBadge && overlayAction && (coverBadgePlacement === "tab" || (coverBadgePlacement === "edge" && shape === "square")) && "mt-cover-badge-reserve",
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
          {selecting && <SelectTick selected={!!selected} large={tickSize === "lg"} className="absolute start-2 top-2 z-10" restTone={tickRestTone} unpickedClass={tickRestTone === "border" ? "bg-bg/70" : "border-fg/80 bg-bg/70"} />}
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
              <TitleText title={title} suffix={titleSuffix} />
            </button>
          ) : (
            <span title={hint} className={titleCls}><TitleText title={title} suffix={titleSuffix} /></span>
          )}
          {subtitle && <span id={subId} title={subtitle} className={cn("truncate text-xs text-muted", align === "center" && "text-center")}>{subtitle}</span>}
        </div>
      </div>
    );
  },
);
MediaCard.displayName = "MediaCard";

export { MediaCard, mediaCardVariants };
