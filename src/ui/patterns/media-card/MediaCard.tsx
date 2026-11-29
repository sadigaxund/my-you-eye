import { forwardRef, useId } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../../lib/cn";
import { Image } from "../../image";

const mediaCardVariants = cva(
  "group relative flex min-w-0 flex-col gap-2 rounded-ui border border-transparent p-2 transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)]",
  {
    variants: {
      active: { true: "border-primary bg-primary-soft", false: "" },
      interactive: { true: "hover:bg-surface-hover", false: "" },
    },
    compoundVariants: [{ active: true, interactive: true, class: "hover:bg-primary-soft" }],
    defaultVariants: { active: false, interactive: false },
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
    Pick<VariantProps<typeof mediaCardVariants>, "active"> {
  title: string;
  subtitle?: string;
  cover?: string | null;
  /** Shown when there is no cover or it fails to load. Default: a music note. */
  fallbackIcon?: ReactNode;
  shape?: "square" | "circle";
  /** Action over the cover (e.g. Play). Shown on hover/focus, always on touch; never triggers `onSelect`. */
  overlayAction?: ReactNode;
  /**
   * Always-visible marker on the cover (a count, "New", a duration). Bottom-end corner; on a
   * circle cover its outer corner is anchored on the circle's edge at 45 degrees and the badge extends inward, so every corner stays inside the circle at any badge width.
   * With `overlayAction` also present (which owns the bottom-end corner on hover) the badge moves
   * to the top-end corner so the two never collide. Decorative to pointer input: clicks fall
   * through to the card.
   */
  coverBadge?: ReactNode;
  /** Without it the card is static (no button). */
  onSelect?: () => void;
}

/**
 * Cover tile with ONE click target: the title is a "stretched" button whose `::after`
 * covers the card, so no interactive element is nested. `overlayAction` sits above it (`z-10`).
 */
const MediaCard = forwardRef<HTMLDivElement, MediaCardProps>(
  ({ title, subtitle, cover, fallbackIcon, shape = "square", overlayAction, coverBadge, active, onSelect, className, ...props }, ref) => {
    const subId = useId();
    const titleCls = "block w-full truncate text-start text-sm font-medium text-fg";
    return (
      <div
        ref={ref}
        role="listitem"
        data-active={active || undefined}
        className={cn(mediaCardVariants({ active: !!active, interactive: !!onSelect }), className)}
        {...props}
      >
        <div className="relative">
          <Image
            src={cover ?? ""}
            alt=""
            aspect="square"
            radius={shape === "circle" ? "full" : "md"}
            className="w-full"
            fallback={fallbackIcon ?? NoteIcon}
          />
          {coverBadge && (
            <div
              className={cn(
                "pointer-events-none absolute z-10 flex",
                // Square: the same 0.5rem inset as overlayAction. Circle: the badge's corner sits on the circle edge, the rest extends inward.
                shape === "circle"
                  ? "end-cover-badge-circle"
                  : "end-2",
                overlayAction
                  ? shape === "circle"
                    ? "top-cover-badge-circle"
                    : "top-2"
                  : shape === "circle"
                    ? "bottom-cover-badge-circle"
                    : "bottom-2",
              )}
            >
              {coverBadge}
            </div>
          )}
          {overlayAction && (
            <div className="absolute bottom-2 end-2 z-10 opacity-0 transition-opacity duration-[var(--duration-fast)] group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
              {overlayAction}
            </div>
          )}
        </div>
        <div className="flex min-w-0 flex-col">
          {/* Text strategy: truncate (+ title with the full string). */}
          {onSelect ? (
            <button
              type="button"
              title={title}
              aria-current={active ? "true" : undefined}
              aria-describedby={subtitle ? subId : undefined}
              onClick={onSelect}
              className={cn(
                titleCls,
                "cursor-pointer focus-ring after:absolute after:inset-0 after:rounded-ui after:content-[''] focus-visible:after:ring-[length:var(--focus-ring-width)] focus-visible:after:ring-ring",
              )}
            >
              {title}
            </button>
          ) : (
            <span title={title} className={titleCls}>{title}</span>
          )}
          {subtitle && <span id={subId} title={subtitle} className="truncate text-xs text-muted">{subtitle}</span>}
        </div>
      </div>
    );
  },
);
MediaCard.displayName = "MediaCard";

export { MediaCard, mediaCardVariants };
