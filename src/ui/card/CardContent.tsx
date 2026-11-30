import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// See CardHeader.tsx for the size-scale rationale. `not-first:pt-0` because
// CardContent normally follows a CardHeader, which already carries its own
// bottom spacing; as the first child (a header-less card) it keeps its full
// padding. Written as one padding class plus a variant so a caller's `p-*`
// replaces the padding evenly (with `first:pt-*`, the top kept the token value).
const cardContentVariants = cva("", {
  variants: {
    size: {
      sm: "p-panel-sm not-first:pt-0",
      md: "p-panel not-first:pt-0",
      lg: "p-panel-lg not-first:pt-0",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface CardContentProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardContentVariants> {}

const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, size, ...props }, ref) => (
    <div ref={ref} className={cn(cardContentVariants({ size }), className)} {...props} />
  ),
);
CardContent.displayName = "CardContent";

export { CardContent, cardContentVariants };
