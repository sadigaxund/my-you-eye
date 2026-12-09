import type { ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { Image } from "../../image";

export const NoteIcon = (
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

interface RowCoverProps {
  src: string | null | undefined;
  shape: "square" | "circle";
  /** Tailwind size class of the cover box (`size-12` / `size-9`). */
  sizeClass: string;
  playing?: boolean | "paused";
  fallbackIcon?: ReactNode;
}

/** The cover box of a MediaRow: image (or fallback glyph) plus the decorative "playing" scrim. */
export function RowCover({ src, shape, sizeClass, playing, fallbackIcon }: RowCoverProps) {
  return (
    <span className={cn("relative block shrink-0", sizeClass)}>
      <Image
        src={src ?? ""}
        alt=""
        aspect="square"
        radius={shape === "circle" ? "full" : "sm"}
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
            src ? "bg-surface-elevated/70" : "bg-surface-elevated",
            shape === "circle" ? "rounded-full" : "rounded-ui-sm",
          )}
        >
          <PlayingGlyph animated={playing === true} />
        </span>
      )}
    </span>
  );
}
