import { forwardRef } from "react";
import type { ThHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const headVariants = cva("font-medium text-muted align-middle", {
  variants: {
    density: {
      // Padding-driven, matching TableCell exactly (same p-2/p-3, same
      // text-xs/text-sm) so header and body rows compute the identical
      // height from the same box model instead of a fixed h-8/h-10 that
      // could disagree with the body's content+padding height. See
      // AGENTS.md §Step-B / TODO.md A4 "same vertical rhythm at each density".
      compact: "p-2 text-xs",
      normal: "p-3 text-sm",
    },
    align: {
      // "start" / "end" follow the reading direction; "left" / "right" stay where they say.
      start: "text-start",
      // eslint-disable-next-line no-restricted-syntax -- reason: `align="left"` is a physical side the caller asks for
      left: "text-left",
      center: "text-center",
      // eslint-disable-next-line no-restricted-syntax -- reason: `align="right"` is a physical side the caller asks for
      right: "text-right",
      end: "text-end",
    },
  },
  defaultVariants: {
    density: "normal",
    align: "start",
  },
});

// ThHTMLAttributes: a `<th>` carries scope, colSpan, rowSpan and abbr. `align` is omitted because
// the CVA axis owns the name (see TableCell).
export interface TableHeadProps
  extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "align">,
    VariantProps<typeof headVariants> {}

const TableHead = forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, density, align, scope = "col", ...props }, ref) => (
    <th ref={ref} scope={scope} className={cn(headVariants({ density, align }), className)} {...props} />
  ),
);
TableHead.displayName = "TableHead";

export { TableHead };
