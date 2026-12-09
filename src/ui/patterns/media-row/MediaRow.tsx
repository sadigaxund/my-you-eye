import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../lib/cn";
import { Image } from "../../image";
import { TitleText, titleHint } from "./MediaRow.Title";

const mediaRowVariants = cva(
  "flex min-w-0 items-center rounded-ui border border-transparent pe-1 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
  {
    variants: {
      size: { sm: "", md: "" },
      active: { true: "border-primary bg-primary-soft", false: "" },
      interactive: { true: "hover:bg-surface-hover", false: "" },
    },
    compoundVariants: [{ active: true, interactive: true, class: "hover:bg-primary-soft" }],
    defaultVariants: { size: "md", active: false, interactive: false },
  },
);

const NoteIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-1/2" aria-hidden="true">
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
);

/**
 * Equaliser bars (decorative): equal-width bars centred on one centre line, so the glyph is
 * optically centred on the cover. `animated` scales them (slow, staggered; none under reduced
 * motion); otherwise they rest at fixed, different heights ("paused").
 */
function PlayingGlyph({ animated }: { animated: boolean }) {
  const bar = (rest: string, reduced: string, delay: string) =>
    cn("origin-center [transform-box:fill-box]", animated ? `animate-eq-bar motion-reduce:animate-none ${reduced} ${delay}` : rest);
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" className="size-1/2" aria-hidden="true">
      <rect x="2" y="2" width="3" height="12" rx="1" className={bar("scale-y-50", "motion-reduce:scale-y-50", "[animation-delay:calc(var(--duration-eq)*-0.1)]")} />
      <rect x="6.5" y="2" width="3" height="12" rx="1" className={bar("scale-y-100", "motion-reduce:scale-y-100", "[animation-delay:calc(var(--duration-eq)*-0.45)]")} />
      <rect x="11" y="2" width="3" height="12" rx="1" className={bar("scale-y-75", "motion-reduce:scale-y-75", "[animation-delay:calc(var(--duration-eq)*-0.75)]")} />
    </svg>
  );
}

export interface MediaRowProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onSelect">,
    Pick<VariantProps<typeof mediaRowVariants>, "size"> {
  title: string;
  /**
   * A part that belongs to the title but reads secondary (movement, version, featured artist),
   * drawn after it on the same line in the subtitle style. Title and suffix truncate together
   * (one ellipsis, at the end); the `title` attribute carries "Title · Suffix"; both are part
   * of the accessible name.
   */
  titleSuffix?: string;
  subtitle?: string;
  /**
   * Inline mark before the subtitle text (a status ring, an "explicit" glyph, a verified badge),
   * vertically centred on it. It never shrinks or truncates; only the subtitle text does.
   */
  subtitleLeading?: ReactNode;
  cover?: string | null;
  /** Shown when there is no cover or it fails to load. Default: a music note. */
  fallbackIcon?: ReactNode;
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
  /** Without it the row is static (the main area is a div). */
  onSelect?: () => void;
  /** `title` attribute of the main area. */
  hint?: string;
}

const MediaRow = forwardRef<HTMLDivElement, MediaRowProps>(
  (
    { title, titleSuffix, subtitle, subtitleLeading, cover, fallbackIcon, coverShape = "square", index, meta, actions, active, playing, size = "md", disabled, onSelect, hint, className, ...props },
    ref,
  ) => {
    const coverSize = size === "sm" ? "size-9" : "size-12";
    const body = (
      <>
        {index != null && <span className="w-6 shrink-0 text-center text-sm tabular-nums text-muted">{index}</span>}
        <span className={cn("relative block shrink-0", coverSize)}>
          <Image
            src={cover ?? ""}
            alt=""
            aspect="square"
            radius={coverShape === "circle" ? "full" : "sm"}
            className="size-full"
            // While playing, the activity bars replace the fallback glyph (never stacked on it).
            fallback={playing ? <span /> : (fallbackIcon ?? NoteIcon)}
          />
          {playing && (
            <span
              aria-hidden="true"
              className={cn(
                // Scrim under the bars: opaque with no cover; with a cover, dims it.
                "absolute inset-0 flex items-center justify-center text-primary",
                cover ? "bg-surface-elevated/70" : "bg-surface-elevated",
                coverShape === "circle" ? "rounded-full" : "rounded-ui-sm",
              )}
            >
              <PlayingGlyph animated={playing === true} />
            </span>
          )}
        </span>
        {/* Text strategy: truncate (+ title with the full string). */}
        <span className="flex min-w-0 flex-1 flex-col text-start">
          <span className="truncate text-sm font-medium text-fg" title={titleHint(title, titleSuffix)}><TitleText title={title} suffix={titleSuffix} /></span>
          {subtitleLeading != null ? (
            <span className="flex min-w-0 items-center gap-1 text-xs text-muted">
              <span className="inline-flex shrink-0 items-center">{subtitleLeading}</span>
              {subtitle && <span className="min-w-0 truncate" title={subtitle}>{subtitle}</span>}
            </span>
          ) : (
            subtitle && <span className="truncate text-xs text-muted" title={subtitle}>{subtitle}</span>
          )}
        </span>
        {meta != null && <span className="shrink-0 text-xs tabular-nums text-muted">{meta}</span>}
      </>
    );
    // `data-row-main` marks the main area as a row-drag start inside SortableList dragFrom="row".
    const mainClass = cn("flex min-w-0 flex-1 items-center gap-3 p-1.5", disabled && "opacity-50");
    return (
      <div
        ref={ref}
        data-active={active || undefined}
        className={cn(mediaRowVariants({ size, active: !!active, interactive: !!onSelect && !disabled }), className)}
        {...props}
      >
        {onSelect ? (
          <button
            type="button"
            title={hint}
            aria-current={active ? "true" : undefined}
            aria-disabled={disabled ? "true" : undefined}
            data-row-main=""
            onClick={onSelect}
            className={cn(mainClass, disabled ? "cursor-not-allowed" : "cursor-pointer", "rounded-ui focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset")}
          >
            {body}
          </button>
        ) : (
          <div title={hint} aria-current={active ? "true" : undefined} data-row-main="" className={mainClass}>
            {body}
          </div>
        )}
        {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
      </div>
    );
  },
);
MediaRow.displayName = "MediaRow";

export { MediaRow, mediaRowVariants };
