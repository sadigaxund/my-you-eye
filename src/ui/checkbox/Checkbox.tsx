import { forwardRef } from "react";
import { Root, Indicator } from "@radix-ui/react-checkbox";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { withControlLabel } from "../label/Label.Control";
import type { ControlLabelProps } from "../label/Label.Control";

const checkboxVariants = cva(
  "peer shrink-0 border border-border bg-bg ring-offset-bg focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-fg data-[state=checked]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-fg data-[state=indeterminate]:border-primary",
  {
    variants: {
      size: {
        sm: "size-4",
        md: "size-5",
      },
      // `round` is a circular tick (matches a radio-like selection look); `square` is the default.
      shape: {
        square: "rounded-ui-sm",
        round: "rounded-full",
      },
    },
    defaultVariants: {
      size: "md",
      shape: "square",
    },
  },
);

export interface CheckboxProps
  extends React.ComponentPropsWithoutRef<typeof Root>,
    VariantProps<typeof checkboxVariants>,
    ControlLabelProps {}

const Checkbox = forwardRef<React.ComponentRef<typeof Root>, CheckboxProps>(
  ({ className, size, shape, label, labelPosition, ...props }, ref) =>
    withControlLabel(
      <Root ref={ref} className={cn(checkboxVariants({ size, shape }), className)} {...props}>
        <Indicator className="group/tick flex items-center justify-center text-current">
          <svg viewBox="0 0 12 12" className="size-3 fill-current">
            {/* Tick, or a dash for "indeterminate" (by state, so an uncontrolled box follows too). */}
            <path d="M3 6l2 2 4-4" stroke="currentColor" strokeWidth="2" fill="none" className="group-data-[state=indeterminate]/tick:hidden" />
            <path d="M3 6h6" stroke="currentColor" strokeWidth="2" fill="none" className="hidden group-data-[state=indeterminate]/tick:inline" />
          </svg>
        </Indicator>
      </Root>,
      label,
      labelPosition,
    ),
);
Checkbox.displayName = "Checkbox";

export { Checkbox, checkboxVariants };
