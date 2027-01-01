import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// Width transitions are disabled under prefers-reduced-motion.
const barVariants = cva("h-full transition-[width] duration-[var(--duration-slow)] ease-[var(--ease-standard)] motion-reduce:transition-none", {
  variants: {
    variant: {
      default: "bg-primary",
      success: "bg-success",
      warning: "bg-warning",
      danger: "bg-danger",
    },
    rounded: {
      true: "rounded-full",
      false: "",
    },
  },
  defaultVariants: {
    variant: "default",
    rounded: true,
  },
});

// The size lives on the TRACK (className lands on the outer wrapper).
// md = today's look; sm = thin rounded; xs = 2px flush line with square ends
// that can sit on a card's top edge.
const trackVariants = cva("w-full overflow-hidden bg-secondary", {
  variants: {
    size: {
      xs: "h-0.5",
      sm: "h-1 rounded-full",
      md: "h-2 rounded-full",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

type ProgressVariant = NonNullable<VariantProps<typeof barVariants>["variant"]>;

export interface ProgressSegment {
  value: number;
  variant?: ProgressVariant;
}

export interface ProgressProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children">,
    Pick<VariantProps<typeof barVariants>, "variant">,
    VariantProps<typeof trackVariants> {
  /** Fill percentage 0-100. Ignored when `segments` is given. */
  value?: number;
  /** Equal-share cells in one track, each filled to its own percentage. `aria-valuenow` is the rounded mean. */
  segments?: ProgressSegment[];
  /** Text above the bar; when the label row is hidden it is the bar's accessible name. */
  label?: string;
  /** Show the label row. Defaults to false for `size="xs"`, true otherwise. When hidden the label becomes the accessible name. */
  showLabel?: boolean;
}

const clamp = (n: number): number => Math.min(100, Math.max(0, n));

const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  ({ value = 0, segments, variant, size, label, showLabel, className, ...props }, ref) => {
    const current = segments?.length
      ? segments.reduce((sum, s) => sum + clamp(s.value), 0) / segments.length
      : value;
    const labelVisible = Boolean(label) && (showLabel ?? size !== "xs");
    const rounded = size !== "xs";
    return (
      <div className={cn("flex flex-col gap-tight", className)} {...props}>
        {labelVisible && (
          <div className="flex justify-between text-xs">
            <span className="min-w-0 truncate text-muted" title={label}>{label}</span>
            <span className="shrink-0 ps-2 text-fg font-medium">{Math.round(current)}%</span>
          </div>
        )}
        <div
          ref={ref}
          role="progressbar"
          aria-valuenow={segments?.length ? Math.round(current) : current}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={!labelVisible ? label : undefined}
          className={cn(trackVariants({ size }), segments?.length && "flex")}
        >
          {segments?.length ? (
            segments.map((s, i) => (
              <div key={i} className="h-full min-w-0 flex-1 overflow-hidden">
                <div
                  className={barVariants({ variant: s.variant, rounded: false })}
                  style={{ width: `${clamp(s.value)}%` }}
                />
              </div>
            ))
          ) : (
            <div className={barVariants({ variant, rounded })} style={{ width: `${clamp(value)}%` }} />
          )}
        </div>
      </div>
    );
  },
);
Progress.displayName = "Progress";

export { Progress };
