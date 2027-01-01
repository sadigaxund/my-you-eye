import { forwardRef } from "react";
import { Root, Item, Indicator } from "@radix-ui/react-radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useInheritedDirection } from "../../lib/use-direction";
import { withControlLabel } from "../label/Label.Control";
import type { ControlLabelProps } from "../label/Label.Control";

const radioGroupItemVariants = cva(
  // 44px wide on touch, no higher than the item plus the group's gap, so a list never overlaps.
  // Radios right beside each other (no names between them) stop at half the gap sideways too.
  "touch-target-capped [--touch-max-y:calc(100%+var(--spacing-inline)+var(--spacing)*0.5)] [[role=radio]~&]:[--touch-max-x:calc(100%+var(--spacing-inline)+var(--spacing)*0.5)] [&:has(~[role=radio])]:[--touch-max-x:calc(100%+var(--spacing-inline)+var(--spacing)*0.5)] aspect-square size-4 rounded-full border border-border bg-bg ring-offset-bg focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary",
);

export type RadioGroupProps = React.ComponentPropsWithoutRef<typeof Root>;

const RadioGroup = forwardRef<React.ComponentRef<typeof Root>, RadioGroupProps>(
  ({ className, dir, ...props }, ref) => {
    // Radix writes `dir="ltr"` unless told otherwise, which would turn a right-to-left page back.
    const [setRef, inherited] = useInheritedDirection(ref);
    return <Root ref={setRef} dir={dir ?? inherited} className={cn("grid gap-inline", className)} {...props} />;
  },
);
RadioGroup.displayName = "RadioGroup";

export interface RadioGroupItemProps
  extends React.ComponentPropsWithoutRef<typeof Item>,
    VariantProps<typeof radioGroupItemVariants>,
    ControlLabelProps {}

const RadioGroupItem = forwardRef<React.ComponentRef<typeof Item>, RadioGroupItemProps>(
  ({ className, label, labelPosition, ...props }, ref) =>
    withControlLabel(
      <Item ref={ref} className={cn(radioGroupItemVariants(), className)} {...props}>
        <Indicator className="flex items-center justify-center">
          <span className="size-2 rounded-full bg-primary" />
        </Indicator>
      </Item>,
      label,
      labelPosition,
    ),
);
RadioGroupItem.displayName = "RadioGroupItem";

export { RadioGroup, RadioGroupItem, radioGroupItemVariants };
