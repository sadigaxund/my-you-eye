import type { CSSProperties } from "react";

// Progress in the button's own ground (#233). A background image, so no extra element: it lies over the
// background colour and under the label, icon, indicator and the inset focus ring, is clipped by the
// button's radius, and clips nothing else (the 44px touch target stays). The size animates linearly;
// the other three transitions are the button's own.
const BASE =
  "bg-no-repeat bg-origin-border transition-[color,background-color,border-color,background-size] duration-[var(--duration-fast),var(--duration-fast),var(--duration-fast),var(--duration-normal)] ease-[var(--ease-standard),var(--ease-standard),var(--ease-standard),linear] motion-reduce:transition-none";
// Primary and danger: the part not done yet is covered. The cover moves AWAY from the label's lightness
// (black under a light label, white under a dark one), so the label over it never loses contrast;
// mixing --color-bg in did (down to 2.1:1). The `-fg` token's lightness picks black or white.
// `--button-progress-cover` overrides the colour for both,
// `--button-progress-primary-cover` for primary alone (themes whose primary is already near black or white).
const COVER_CLASS = "bg-[linear-gradient(color-mix(in_oklab,var(--button-progress-fill)_var(--button-progress-rest),transparent),color-mix(in_oklab,var(--button-progress-fill)_var(--button-progress-rest),transparent))] bg-right rtl:bg-left [background-size:calc(100%_-_var(--button-progress))_100%]";
// Tailwind reads class names from the source text, so both are written out in full.
const COVER = {
  primary: `${COVER_CLASS} [--button-progress-fill:var(--button-progress-primary-cover,var(--button-progress-cover,oklch(from_var(--color-primary-fg)_calc((0.6_-_l)*100)_0_0)))]`,
  danger: `${COVER_CLASS} [--button-progress-fill:var(--button-progress-cover,oklch(from_var(--color-danger-fg)_calc((0.6_-_l)*100)_0_0))]`,
};
// Secondary and the quiet variants: their ground is too close to the page to cover, so the done part
// is tinted with the label colour.
const TINT =
  "bg-[linear-gradient(color-mix(in_oklab,currentColor_var(--button-progress-tint),transparent),color-mix(in_oklab,currentColor_var(--button-progress-tint),transparent))] bg-left rtl:bg-right [background-size:var(--button-progress)_100%]";

/** Classes and custom property for a `progress` value; empty when it is undefined. */
export function progressProps(progress: number | undefined, variant: string | null | undefined, style: CSSProperties | undefined) {
  if (progress === undefined) return { className: undefined, style };
  const pct = Math.min(100, Math.max(0, progress || 0));
  const ground = !variant || variant === "primary" ? COVER.primary : variant === "danger" ? COVER.danger : TINT;
  return {
    className: `${BASE} ${ground}`,
    style: { "--button-progress": `${pct}%`, ...style } as CSSProperties,
  };
}
