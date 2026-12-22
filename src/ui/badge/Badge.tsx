import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { REMOVABLE_ROOT, RemoveButton } from "./Badge.RemoveButton";
import type { RemoveHover } from "./Badge.RemoveButton";

const badgeVariants = cva(
  // Density tokens (AGENTS.md §7 / Phase 3): min-height + vertical padding
  // come from --density-chip-* so Badge isn't vertically cramped next to
  // its text — was a bare `py-0.5` (2px), which reads as a sliver at
  // default text-xs line-height.
  //
  // w-max + max-w-full + overflow-hidden + wrap-anywhere contain pathological
  // long labels without collapsing table columns. `wrap-anywhere`
  // (`overflow-wrap: anywhere`) breaks an unbroken token inside the badge,
  // but on its own it also shrinks the badge's min-content width to one
  // character, so an auto-layout table column could squeeze a one-word
  // label ("Viewer") into a mid-word wrap. `w-max` (`width: max-content`)
  // makes the badge's min-content contribution its whole label again, while
  // `max-w-full` still caps it inside any definite-width container so the
  // token wraps there instead of overflowing. `overflow-hidden` collapses the
  // flex item's automatic min size so a badge can't push its parent row past
  // the viewport. `overflow-wrap: break-word` is not an option: the label is
  // an anonymous flex item whose min-width is the word, so it never breaks
  // and would just be clipped. We deliberately avoid `truncate`:
  // `text-overflow` doesn't render on an inline-flex box, and
  // `whitespace-nowrap` would change today's wrapping behaviour for
  // multi-word labels.
  "inline-flex items-center w-max max-w-full overflow-hidden wrap-anywhere font-medium",
  {
    variants: {
      variant: {
        neutral: ["text-secondary-fg", "bg-secondary/60"],
        primary: ["text-primary", "bg-primary/15"],
        success: ["text-success", "bg-success/15"],
        warning: ["text-warning", "bg-warning/15"],
        danger: ["text-danger", "bg-danger/15"],
      },
      tone: {
        solid: "",
        soft: "",
      },
      // `md` is the original chip. `sm` (~22px) is for chips inside 32px
      // controls (TagInput size="sm"); its tighter padding comes from
      // --density-chip-sm-* so a 20px icon button still fits inside.
      size: {
        md: "rounded-ui-sm text-xs px-2.5 py-[var(--density-chip-py)] min-h-[var(--density-chip-min-h)]",
        sm: "rounded-ui-sm text-xs px-2 py-[var(--density-chip-sm-py)] min-h-[var(--density-chip-sm-min-h)]",
        // Control height (#130): 32px like Button size="sm" (h-8, px-3, text-xs medium), so a
        // chip row mirrors a row of sm Buttons. The height is fixed, so the label truncates
        // (see labelClass) instead of wrapping.
        // Control height (#130): 32px like Button size="sm" (h-8, px-3, text-xs medium), so a
        // chip row mirrors a row of sm Buttons. The height is fixed, so the label truncates
        // (see labelClass) instead of wrapping.
        control: "h-8 rounded-ui px-3 text-xs",
        // Corner count (#134): 16px pill for the corner of a 32px control (place it with
        // `absolute -end-2 -top-2`). The 2px ring in the opaque surface colour separates it
        // from the control and stays solid on translucent themes; digits are cap-centred (the
        // numeric no-lift rule in labelClass).
        count: "h-4 min-w-4 justify-center rounded-full px-1 text-2xs font-bold tabular-nums ring-2 ring-surface-opaque",
      },
    },
    compoundVariants: [
      {
        tone: "solid",
        variant: "neutral",
        className: "bg-secondary text-secondary-fg",
      },
      {
        tone: "solid",
        variant: "primary",
        className: "bg-primary text-primary-fg",
      },
      {
        tone: "solid",
        variant: "success",
        className: "bg-success text-success-fg",
      },
      {
        tone: "solid",
        variant: "warning",
        className: "bg-warning text-warning-fg",
      },
      {
        tone: "solid",
        variant: "danger",
        className: "bg-danger text-danger-fg",
      },
    ],
    defaultVariants: {
      variant: "neutral",
      tone: "solid",
      size: "md",
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Makes the badge a removable chip: the label plus a small x button with a 24px hit area
   *  (the badge's visual size is unchanged). The button is keyboard reachable (Tab). Without
   *  it, Badge renders exactly as before. */
  onRemove?: () => void;
  /** Accessible name of the x button. Defaults to "Remove <label>" when `children` is a string
   *  or number; pass it explicitly whenever `children` is any other node (it falls back to a
   *  bare "Remove" and warns in development). Only used with `onRemove`. */
  removeLabel?: string;
  /** Custom glyph for the x button, e.g. a lucide `<X className="size-3.5" />` (give it its own size
   *  class, otherwise it takes the xs icon size). Default: the 8px stroke x. Only with `onRemove`. */
  removeIcon?: ReactNode;
  /** Hover colour of the x button: "tint" (the chip's colour at 15%; the default on a solid chip),
   *  "strong" (20%; the default on `tone="soft"`, whose own fill is already 15%), "danger" or "soft". */
  removeHover?: RemoveHover;
  /** `size="count"` only. Colour of the 2px ring: "opaque" (default, `--color-surface-opaque`, solid on
   *  every theme) or "surface" (`--color-surface`, the card colour; see-through on glass/frosted). */
  ringTone?: "opaque" | "surface";
}

// text-trim lifts trimmed text by --text-trim-lift because lowercase mass sits below the cap
// centre. A count ("1", "12", "99+", "4:03") has no lowercase: cap-centred is already optically
// centred, and the lift would push it up (#119). No letters and at least one digit = numeric.
const NUMERIC = /^[^\p{L}]*\p{N}[^\p{L}]*$/u;
const isNumeric = (children: ReactNode) =>
  typeof children === "number" || (typeof children === "string" && NUMERIC.test(children));
const labelClass = (children: ReactNode, size?: BadgeProps["size"]) =>
  // `control` stands beside Buttons, so it is cap-centred like a Button label (no optical lift).
  cn("min-w-0", size === "control" ? "text-trim-cap truncate" : "text-trim wrap-anywhere", isNumeric(children) && "[--text-trim-lift:var(--text-trim-lift-numeric,0px)]");
const titleOf = (children: ReactNode) => (typeof children === "string" ? children : undefined);

const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, tone, size, onRemove, removeLabel, removeIcon, removeHover, ringTone, children, ...props }, ref) => {
    if (!onRemove) {
      return (
        <span ref={ref} className={cn(badgeVariants({ variant, tone, size }), size === "count" && ringTone === "surface" && "ring-surface", className)} {...props}>
          {/* text-trim: the label is cap-centred in the chip (see globals.css). */}
          <span className={labelClass(children, size)} title={size === "control" ? titleOf(children) : undefined}>{children}</span>
        </span>
      );
    }
    const text = typeof children === "string" || typeof children === "number" ? String(children) : undefined;
    const name = removeLabel ?? (text !== undefined ? `Remove ${text}` : "Remove");
    if (import.meta.env?.DEV && removeLabel === undefined && text === undefined) {
      console.warn("Badge: pass removeLabel when children is not a string and onRemove is set.");
    }
    return (
      <span ref={ref} className={cn(badgeVariants({ variant, tone, size }), REMOVABLE_ROOT, className)} {...props}>
        {/* Text slot strategy: wrap-anywhere inside the capped label; min-w-0 lets it shrink. */}
        <span className={labelClass(children, size)} title={size === "control" ? titleOf(children) : undefined}>{children}</span>
        <RemoveButton label={name} onClick={onRemove} icon={removeIcon} hover={removeHover ?? (tone === "soft" ? "strong" : "tint")} round={size !== "sm"} />
      </span>
    );
  },
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
