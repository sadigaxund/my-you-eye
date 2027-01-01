export type AlertAccent = "stripe" | "icon" | "tint" | "none";
export type AlertTone = "info" | "success" | "warning" | "danger" | "note" | "tip";

// note is primary, tip is success.
type Hue = "primary" | "success" | "warning" | "danger";
const HUE: Record<AlertTone, Hue> = { info: "primary", note: "primary", success: "success", tip: "success", warning: "warning", danger: "danger" };

const STRIPE: Record<Hue, string> = {
  primary: "border-border border-s-4 border-s-primary/60 bg-surface text-fg",
  success: "border-border border-s-4 border-s-success/60 bg-surface text-fg",
  warning: "border-border border-s-4 border-s-warning/60 bg-surface text-fg",
  danger: "border-border border-s-4 border-s-danger/60 bg-surface text-fg",
};
// The status variants' own default recipe.
const TINT: Record<Hue, string> = {
  primary: "border-primary/20 bg-primary/5 text-primary",
  success: "border-success/20 bg-success/5 text-success",
  warning: "border-warning/20 bg-warning/5 text-warning",
  danger: "border-danger/20 bg-danger/5 text-danger",
};
// An icon's own colour must reach 3:1 on bg and surface-opaque in every theme. The plain primary and success
// fills do not everywhere (brutal, glass dark), so they lean 20% towards the text colour.
const ICON: Record<Hue, string> = {
  primary: "text-[color-mix(in_oklab,var(--color-primary)_80%,var(--color-fg))]",
  success: "text-[color-mix(in_oklab,var(--color-success)_80%,var(--color-fg))]",
  warning: "text-warning-text",
  danger: "text-danger-text",
};

/** Root and icon classes of an explicit `accent`. */
export function alertAccent(accent: AlertAccent, tone: AlertTone): { root: string; icon: string } {
  const hue = HUE[tone];
  switch (accent) {
    case "stripe":
      return { root: STRIPE[hue], icon: "" };
    case "icon":
      return { root: "border-border bg-surface text-fg", icon: ICON[hue] };
    case "tint":
      // A status variant's tint is its default look, icon included.
      return { root: TINT[hue], icon: tone === "note" || tone === "tip" ? ICON[hue] : "" };
    case "none":
      return { root: "border-0 bg-transparent p-0 text-fg", icon: ICON[hue] };
  }
}
