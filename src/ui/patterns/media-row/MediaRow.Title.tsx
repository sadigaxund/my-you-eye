import type { ReactNode } from "react";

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
