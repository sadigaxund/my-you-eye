import { forwardRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { alertAccent } from "./Alert.accent";
import type { AlertAccent } from "./Alert.accent";

export type { AlertAccent } from "./Alert.accent";

const alertVariants = cva(
  "relative w-full rounded-ui border",
  {
    variants: {
      variant: {
        info: "border-primary/20 bg-primary/5 text-primary",
        success: "border-success/20 bg-success/5 text-success",
        warning: "border-warning/20 bg-warning/5 text-warning",
        danger: "border-danger/20 bg-danger/5 text-danger",
        // Presentation callouts (TODO.md Q3), not status alerts — a
        // left-accent card rather than a fully-tinted banner, so a
        // narrative "aside"/"pro tip" in a video reads as a distinct
        // visual family from the four status variants above.
        note: "border-border border-l-4 border-l-primary/60 bg-surface text-fg",
        tip: "border-border border-l-4 border-l-success/60 bg-surface text-fg",
      },
      // Same sm/md/lg padding scale as Card (--spacing-panel-sm/-panel/-panel-lg)
      // so density is uniform across Card/Alert/StatCard. md (unchanged) is
      // still the default. xl is a "presentation" density for large-format
      // video callouts (see also the title/body text bump below) — its own
      // --spacing-panel-xl token, not a reuse of -lg.
      size: {
        sm: "p-panel-sm",
        md: "p-panel",
        lg: "p-panel-lg",
        xl: "p-panel-xl",
      },
    },
    defaultVariants: {
      variant: "info",
      size: "md",
    },
  },
);

export interface AlertProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  /** Bold heading above the body; this replaces the native hover `title` attribute. */
  title?: string;
  /** Leading icon before the text; none by default. */
  icon?: ReactNode;
  /** The look, for any variant. "stripe": a card with a 4px line in the variant's colour. "icon": an even border,
   * only the icon coloured. "tint": a light ground and border in the variant's colour. "none": no box or padding,
   * icon and text only, for a note in running text (pass `role="note"` if it should not be announced). Unset: the
   * variant's own look (note and tip: stripe; the others: tint). */
  accent?: AlertAccent;
}

// sm/md/lg keep the original text-sm/text-sm scale byte-for-byte; only xl
// steps the title/body typography up, since "large presentation size" is
// primarily about legibility at video scale, not just outer padding.
const TITLE_TEXT_BY_SIZE = { sm: "text-sm", md: "text-sm", lg: "text-sm", xl: "text-xl" } as const;
const BODY_TEXT_BY_SIZE = { sm: "text-sm", md: "text-sm", lg: "text-sm", xl: "text-base" } as const;

const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant, size, accent, title, icon, children, ...props }, ref) => {
    const resolvedSize = size ?? "md";
    const look = accent ? alertAccent(accent, variant ?? "info") : undefined;
    return (
      <div ref={ref} role="alert" className={cn(alertVariants({ variant: look ? null : variant, size }), look?.root, className)} {...props}>
        <div className="flex gap-stack">
          {icon && <span className={cn("mt-0.5 shrink-0", look?.icon)}>{icon}</span>}
          {/* title and body: a long token wraps inside the box. break-word, not anywhere: that would let a
              shrink-to-fit Alert (a scene callout) collapse and split ordinary words. */}
          <div className="flex min-w-0 flex-col gap-tight wrap-break-word">
            {title && <h5 className={cn(TITLE_TEXT_BY_SIZE[resolvedSize], "font-semibold")}>{title}</h5>}
            <div className={cn(BODY_TEXT_BY_SIZE[resolvedSize], "text-wrap-prose")}>{children}</div>
          </div>
        </div>
      </div>
    );
  },
);
Alert.displayName = "Alert";

export { Alert, alertVariants };
