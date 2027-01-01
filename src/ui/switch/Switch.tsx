import { forwardRef } from "react";
import { Root, Thumb } from "@radix-ui/react-switch";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { withControlLabel } from "../label/Label.Control";
import type { ControlLabelProps } from "../label/Label.Control";

// #37: unchecked track needs a fill-independent edge in dark themes where
// --color-secondary can sit close to --color-bg (near-zero contrast). A
// persistent 1px border + 1px padding (2px inset, border-box) is pixel-
// identical to the old 2px transparent border, so thumb position/travel is
// unchanged; checked state sets border-primary so the border color matches
// the fill and stays invisible under it, keeping that look unchanged too.
const switchVariants = cva(
  // touch-target: an invisible 44px hit area under a coarse pointer, same look (#205).
  "peer touch-target inline-flex shrink-0 cursor-pointer items-center rounded-full border border-border p-px bg-secondary ring-offset-bg transition-colors focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-offset-[length:var(--focus-ring-offset)] disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:border-primary",
  {
    variants: {
      size: {
        sm: "h-5 w-9",
        md: "h-6 w-11",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

// The knob is the track's height less the 2px (border + padding) on each side, and travels the track's
// width less its height: rem only, so the gaps stay equal at any root font size (at 16px: 16px/20px). Mirrored under RTL.
const thumbVariants = cva(
  "pointer-events-none block shrink-0 rounded-full bg-bg shadow-control ring-0 transition-transform",
  {
    variants: {
      size: {
        sm: "size-[calc(var(--spacing)*5-4px)] data-[state=checked]:translate-x-4 rtl:data-[state=checked]:-translate-x-4",
        md: "size-[calc(var(--spacing)*6-4px)] data-[state=checked]:translate-x-5 rtl:data-[state=checked]:-translate-x-5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface SwitchProps
  extends React.ComponentPropsWithoutRef<typeof Root>,
    VariantProps<typeof switchVariants>,
    ControlLabelProps {}

const Switch = forwardRef<React.ComponentRef<typeof Root>, SwitchProps>(
  ({ className, size, label, labelPosition, ...props }, ref) =>
    withControlLabel(
      <Root ref={ref} className={cn(switchVariants({ size }), className)} {...props}>
        <Thumb className={cn(thumbVariants({ size }))} />
      </Root>,
      label,
      labelPosition,
    ),
);
Switch.displayName = "Switch";

export { Switch, switchVariants };
