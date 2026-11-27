import { forwardRef } from "react";
import type { SVGAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// Compact determinate ring for inline status (list rows). The geometry lives in
// a fixed 24-unit viewBox, so the stroke scales proportionally with `size`.
const progressRingVariants = cva("shrink-0 -rotate-90", {
  variants: {
    size: {
      xs: "size-progress-ring-xs",
      sm: "size-progress-ring-sm",
      md: "size-progress-ring-md",
    },
  },
  defaultVariants: { size: "xs" },
});

// Fill arc colour. The track is always muted at partial alpha: visible on both
// the light and dark surfaces of every theme, and distinct from every fill by
// more than hue (it is a full circle; the fill is a partial arc).
const fillVariants = cva(
  "fill-none transition-[stroke-dasharray] duration-[var(--duration-slow)] ease-[var(--ease-standard)] motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "stroke-primary",
        muted: "stroke-muted",
        success: "stroke-success",
        warning: "stroke-warning",
        danger: "stroke-danger",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface ProgressRingProps
  extends Omit<SVGAttributes<SVGSVGElement>, "children">,
    VariantProps<typeof progressRingVariants>,
    VariantProps<typeof fillVariants> {
  /** Fill percentage 0-100 (clamped). 0 draws only the track — the "queued" state. */
  value: number;
  /** Accessible name. Passing `aria-hidden` instead drops the progressbar role. */
  label?: string;
}

const clamp = (n: number): number => (Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0);

const R = 10;
const STROKE = 4;

const ProgressRing = forwardRef<SVGSVGElement, ProgressRingProps>(
  ({ value, size, variant, label, className, ...props }, ref) => {
    const v = clamp(value);
    const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true";
    return (
      <svg
        ref={ref}
        viewBox="0 0 24 24"
        role={hidden ? undefined : "progressbar"}
        aria-valuemin={hidden ? undefined : 0}
        aria-valuemax={hidden ? undefined : 100}
        aria-valuenow={hidden ? undefined : v}
        aria-label={hidden ? undefined : label}
        className={cn(progressRingVariants({ size }), className)}
        {...props}
      >
        <circle cx="12" cy="12" r={R} strokeWidth={STROKE} className="fill-none stroke-muted/40" />
        <circle
          cx="12"
          cy="12"
          r={R}
          strokeWidth={STROKE}
          pathLength={100}
          strokeDasharray={`${v} 100`}
          className={fillVariants({ variant })}
        />
      </svg>
    );
  },
);
ProgressRing.displayName = "ProgressRing";

export { ProgressRing, progressRingVariants };
