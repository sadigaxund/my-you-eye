// Class tables for RangePlot (literal strings: Tailwind cannot read interpolated class names).
export const DOT_SIZE = { sm: "size-2.5", md: "size-3" } as const;
export const TEXT_SIZE = { xs: "text-xs", sm: "text-2sm", md: "text-sm" } as const;
export const LABEL_TONE = { secondary: "text-secondary-fg", fg: "text-fg", muted: "text-muted" } as const;
export const ROW_H = { sm: "h-4 @md:h-5", md: "h-5 @md:h-7", lg: "h-7 @md:h-9" } as const;
// layout="inline": the track keeps one height at every width, and the row is padded instead of gapped.
export const ROW_H_INLINE = { sm: "h-4", md: "h-5", lg: "h-7" } as const;
export const VALUE_W = { normal: "font-normal", medium: "font-medium", semibold: "font-semibold" } as const;
export const VALUE_C = { default: "text-fg", muted: "text-muted", primary: "text-primary" } as const;

/** A length, or one length at the base width and another from a 24rem (`@sm`) container up. */
export type RangeWidth = string | { base: string; sm: string };

// Fixed columns: the widths ride CSS variables so the {base, sm} pair needs no JS measuring.
export const FIXED_VARS = "[--rp-lw:var(--rp-lw-base)] [--rp-vw:var(--rp-vw-base)] @sm:[--rp-lw:var(--rp-lw-sm)] @sm:[--rp-vw:var(--rp-vw-sm)]";
export function widthVars(label?: RangeWidth, value?: RangeWidth): Record<string, string> {
  const pick = (w: RangeWidth | undefined, key: "base" | "sm", fallback: string): string => (w === undefined ? fallback : typeof w === "string" ? w : w[key]);
  return {
    "--rp-lw-base": pick(label, "base", "auto"), "--rp-lw-sm": pick(label, "sm", "auto"),
    "--rp-vw-base": pick(value, "base", "auto"), "--rp-vw-sm": pick(value, "sm", "auto"),
  };
}
