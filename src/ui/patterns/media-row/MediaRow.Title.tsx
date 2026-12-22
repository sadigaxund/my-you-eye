import type { ReactNode } from "react";
import { cn } from "../../../lib/cn";

/** Subtitle style (smaller, muted, regular weight) for a part that belongs to the title line. */
export const TITLE_SUFFIX_CLASS = "ms-1 text-xs font-normal text-muted";

/** Native tooltip for a title slot: the full "Title · Suffix" string. */
export function titleHint(title: string, suffix?: string): string {
  return suffix ? `${title} · ${suffix}` : title;
}

/**
 * Content of a truncating title element (MediaRow, MediaCard): the title, then the suffix in
 * the subtitle style inline. Both live in ONE text run, so the parent's `truncate` ellipsises
 * once at the end; the plain space keeps the accessible name "Title Suffix".
 */
export function TitleText({ title, suffix }: { title: string; suffix?: string }): ReactNode {
  if (!suffix) return title;
  return (
    <>
      {title} <span className={TITLE_SUFFIX_CLASS}>{suffix}</span>
    </>
  );
}

/** Whether a `titleLead` renders: without one the title's DOM is exactly as before. */
export function hasLead(lead: ReactNode): boolean {
  return lead != null && lead !== false && lead !== "";
}

// `titleLead` slot (#224): 1cap tall and bottom-aligned, so its synthesized baseline is its foot and it
// stands on the title's baseline with its top on the cap height. An svg fills that height; the `:where`
// selector has no specificity, so a size class on the svg wins (a taller one grows upward from the baseline).
const TITLE_LEAD_CLASS =
  "inline-flex min-h-[1cap] shrink-0 items-end me-title-lead-gap align-baseline [:where(&)_:where(svg)]:h-[1cap] [:where(&)_:where(svg)]:w-auto";

/** The decorative mark before a title. */
export function TitleLead({ className, children }: { className?: string; children: ReactNode }): ReactNode {
  return (
    <span aria-hidden="true" data-title-lead="" className={cn(TITLE_LEAD_CLASS, className)}>
      {children}
    </span>
  );
}

/**
 * The mark's meaning in words, read after the title. `start-0 top-0` pins the sr-only box to the
 * component's `relative` root: at its static position, past a truncated name, it would widen a scroller.
 */
export function TitleLeadLabel({ label }: { label?: string }): ReactNode {
  return label ? <span className="sr-only start-0 top-0"> {label}</span> : null;
}
