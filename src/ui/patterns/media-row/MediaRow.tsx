import { forwardRef } from "react";
import type { HTMLAttributes, MouseEvent, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../lib/cn";
import { TitleLead, TitleLeadLabel, TitleText, hasLead, titleHint } from "./MediaRow.Title";
import { RowCover } from "./MediaRow.Cover";
import { CoverCheckbox, SelectTick, SELECTED_BORDER_CLASS, type RowSelectionLook, type SelectionLook } from "./MediaRow.Select";

// Keyboard focus on the main button (`[data-row-main]`, a direct child) rings the WHOLE row, inset so a
// scrolling or `overflow-hidden` list never cuts it. Focus on an action or the cover checkbox rings only that
// control. The ring is a box-shadow, so it composes with a `shadow-*` class on the row.
const ROW_RING =
  "has-[>[data-row-main]:focus-visible]:ring-[length:var(--focus-ring-width)] has-[>[data-row-main]:focus-visible]:ring-ring has-[>[data-row-main]:focus-visible]:ring-inset";

const mediaRowVariants = cva(
  "group/row relative flex min-w-0 items-center rounded-ui border border-transparent pe-1 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
  {
    variants: {
      size: { sm: "", md: "" },
      active: { true: "border-primary bg-primary-soft", false: "" },
      interactive: { true: "hover:bg-surface-hover", false: "" },
      // Picked (selection mode): the tint WITHOUT `active`'s primary border; the filled tick is the other cue.
      selected: { true: "bg-primary-soft", false: "" },
    },
    compoundVariants: [
      { active: true, interactive: true, class: "hover:bg-primary-soft" },
      { selected: true, interactive: true, class: "hover:bg-primary-soft" },
    ],
    defaultVariants: { size: "md", active: false, interactive: false, selected: false },
  },
);

export interface MediaRowProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onSelect">,
    Pick<VariantProps<typeof mediaRowVariants>, "size">,
    SelectionLook,
    RowSelectionLook {
  /** Main line of the row, truncated. */
  title: string;
  /**
   * A part that belongs to the title but reads secondary (movement, version, featured artist),
   * drawn after it on the same line in the subtitle style. Title and suffix truncate together
   * (one ellipsis, at the end); the `title` attribute carries "Title · Suffix"; both are part
   * of the accessible name.
   */
  titleSuffix?: string;
  /**
   * A small decorative mark before the title (pinned, favourite, new, live): 1cap tall, standing on the
   * baseline, 0.3em before the name. It never shrinks or gets cut; the name truncates. An svg fills that
   * height unless it has its own size class (an svg with padding inside its viewBox looks smaller than the
   * capitals: crop the viewBox to the artwork). It is `aria-hidden`; say what it means with `titleLeadLabel`.
   */
  titleLead?: ReactNode;
  /** What `titleLead` means, in words ("Pinned"): screen-reader text read after the title and suffix. Ignored without `titleLead`. */
  titleLeadLabel?: string;
  /** Muted second line, truncated. */
  subtitle?: string;
  /**
   * Inline mark before the subtitle text (a status ring, an "explicit" glyph, a verified badge),
   * vertically centred on it. It never shrinks or truncates; only the subtitle text does.
   */
  subtitleLeading?: ReactNode;
  /** Cover image URL; `fallbackIcon` shows when empty or failing. */
  cover?: string | null;
  /** Shown when there is no cover or it fails to load. Default: a music note. */
  fallbackIcon?: ReactNode;
  /** Cover shape; default "square". */
  coverShape?: "square" | "circle";
  /** Leading position number. */
  index?: number;
  /** Duration, count... (tabular-nums, muted). */
  meta?: ReactNode;
  /** Rendered as siblings of the main button: clicking them never triggers `onSelect`. */
  actions?: ReactNode;
  /** Current item: `aria-current`, primary border and tinted background. */
  active?: boolean;
  /**
   * Decorative activity glyph over the cover: `true` animates the bars, `"paused"` freezes them
   * (a loaded but paused track is still marked); static under reduced motion.
   */
  playing?: boolean | "paused";
  /**
   * Unavailable item (offline, region-locked, removed): the main area is dimmed (the library's
   * disabled opacity), has no hover fill and gets `aria-disabled="true"`; `actions` stay at
   * full strength. `onSelect` STILL fires so the app can say why it cannot be used, which is
   * why this is `aria-disabled` and not a native `disabled` button.
   */
  disabled?: boolean;
  /**
   * Past or finished item (an ended link, a played episode): the cover, index, title and subtitle are dimmed to
   * 60%, while `meta` (the word that says why) and `actions` stay at full strength. Looks only: the row
   * stays a normal, usable row. For something unavailable use `disabled`.
   */
  muted?: boolean;
  /**
   * Selection mode, part 1: show a checkbox over the cover on hover / keyboard focus that starts
   * selecting (not drawn on touch devices; use long-press via `useRowSelection`). Needs `onSelectedChange`.
   */
  selectable?: boolean;
  /**
   * Selection mode, part 2: the LIST is selecting. The end slot (meta, actions) is replaced by a
   * round tick in a box of the SAME width (the real content stays in the layout, invisible), so
   * nothing moves; a click or tap toggles the row (`onSelectedChange`) instead of calling
   * `onSelect`. The main control becomes `role="checkbox"` with `aria-checked`: a row holds
   * nested buttons, which a listbox `option` may not, so a checkbox is the honest pattern.
   * A `disabled` row can still be picked (it is dimmed, `aria-disabled` is dropped): an
   * unavailable track can still be removed or added to a playlist.
   */
  selecting?: boolean;
  /** Picked: tinted (distinct from `active`), filled tick, `aria-checked`. */
  selected?: boolean;
  /** Fires on a tap/click while `selecting` and on the cover checkbox. The event carries Shift / Ctrl / Meta. */
  onSelectedChange?: (selected: boolean, event: MouseEvent<HTMLElement>) => void;
  /** Accessible name of the cover checkbox. Default `Select <title>`. */
  selectLabel?: string;
  /** Without it the row is static (the main area is a div). */
  onSelect?: () => void;
  /** `title` attribute of the main area. */
  hint?: string;
}

const MediaRow = forwardRef<HTMLDivElement, MediaRowProps>(
  (
    { title, titleSuffix, titleLead, titleLeadLabel, subtitle, subtitleLeading, cover, fallbackIcon, coverShape = "square", index, meta, actions, active, playing, size = "md", disabled, muted, selectable, selecting, selected, selectedBorder, tickSize, tickShape, tickAlign, tickRestTone, onSelectedChange, selectLabel, onSelect, hint, onClick, className, ...props },
    ref,
  ) => {
    const coverSize = size === "sm" ? "size-9" : "size-12";
    const picked = !!selecting && !!selected;
    const metaEl = meta != null && <span className="shrink-0 text-xs tabular-nums text-muted">{meta}</span>;
    const dim = muted && !disabled && "opacity-60"; // `disabled` already dims the whole main area
    const body = (
      <>
        {index != null && <span className={cn("w-6 shrink-0 text-center text-sm tabular-nums text-muted", dim)}>{index}</span>}
        <RowCover src={cover} shape={coverShape} sizeClass={cn(coverSize, dim)} playing={playing} fallbackIcon={fallbackIcon} />
        {/* Text strategy: truncate (+ title with the full string). */}
        <span className={cn("flex min-w-0 flex-1 flex-col text-start", dim)}>
          {/* A title that stands alone is cap-centred; above a subtitle the two lines centre as a block. */}
          <span className={cn("truncate text-sm font-medium text-fg", !subtitle && subtitleLeading == null && "text-trim-line")} title={titleHint(title, titleSuffix)}>
            {hasLead(titleLead) && <TitleLead>{titleLead}</TitleLead>}
            <TitleText title={title} suffix={titleSuffix} />
            {hasLead(titleLead) && <TitleLeadLabel label={titleLeadLabel} />}
          </span>
          {subtitleLeading != null ? (
            <span className="flex min-w-0 items-center gap-1 text-xs text-muted">
              <span className="inline-flex shrink-0 items-center">{subtitleLeading}</span>
              {subtitle && <span className="min-w-0 truncate" title={subtitle}>{subtitle}</span>}
            </span>
          ) : (
            subtitle && <span className="truncate text-xs text-muted" title={subtitle}>{subtitle}</span>
          )}
        </span>
        {!selecting && metaEl}
      </>
    );
    // `data-row-main` marks the main area as a row-drag start inside SortableList dragFrom="row".
    const mainClass = cn("flex min-w-0 flex-1 items-center gap-3 p-1.5", disabled && "opacity-50");
    // The button keeps only the (transparent, forced-colors) outline; the visible ring is the row's (ROW_RING).
    const ring = "rounded-ui focus-ring";
    return (
      <div
        ref={ref}
        data-active={active || undefined}
        data-selected={picked || undefined}
        className={cn(mediaRowVariants({ size, active: !!active, interactive: (!!onSelect && !disabled) || !!selecting, selected: picked }), picked && selectedBorder && SELECTED_BORDER_CLASS, ROW_RING, className)}
        // While selecting a click ANYWHERE on the row toggles it (the main button's own click bubbles here).
        onClick={selecting ? (e) => { onClick?.(e); if (!e.defaultPrevented) onSelectedChange?.(!selected, e); } : onClick}
        {...props}
      >
        {selecting ? (
          <button
            type="button"
            role="checkbox"
            aria-checked={!!selected}
            title={hint}
            aria-current={active ? "true" : undefined}
            data-row-main=""
            className={cn(mainClass, "cursor-pointer", ring)}
          >
            {body}
          </button>
        ) : onSelect ? (
          <button
            type="button"
            title={hint}
            aria-current={active ? "true" : undefined}
            aria-disabled={disabled ? "true" : undefined}
            data-row-main=""
            onClick={onSelect}
            className={cn(mainClass, disabled ? "cursor-not-allowed" : "cursor-pointer", ring)}
          >
            {body}
          </button>
        ) : (
          <div title={hint} aria-current={active ? "true" : undefined} data-row-main="" className={mainClass}>
            {body}
          </div>
        )}
        {selecting ? (
          // The real end content stays in the layout (invisible, inert) so the row keeps its height; the tick's
          // box is as wide as it (`content`) or the content adds no width and the tick is the last item (`end`).
          <div className={cn("grid shrink-0 place-items-center", tickAlign === "end" && "mx-2")}>
            <div aria-hidden="true" inert className={cn("invisible col-start-1 row-start-1 flex items-center", tickAlign === "end" && "w-0 overflow-hidden")}>
              {metaEl && <span className="mx-1.5 flex">{metaEl}</span>}
              {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
            </div>
            <SelectTick shape={tickShape} selected={!!selected} large={tickSize === "lg"} restTone={tickRestTone} />
          </div>
        ) : (
          actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>
        )}
        {selectable && !selecting && (
          <CoverCheckbox selected={!!selected} label={selectLabel ?? `Select ${title}`} onChange={onSelectedChange} shape={coverShape} tickShape={tickShape} size={size === "sm" ? "sm" : "md"}
            className={cn("top-1.5 group-hover/row:opacity-100", index != null ? "start-10.5" : "start-1.5", coverSize)} />
        )}
      </div>
    );
  },
);
MediaRow.displayName = "MediaRow";

export { MediaRow, mediaRowVariants };
