import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// ButtonGroup is a joined bar of Buttons, done entirely in CSS on the wrapper: no cloning, no
// context, and Button is not forked. Direct children are styled by selector, so a Button, a
// DropdownMenuTrigger asChild Button or a Tooltip asChild Button all join the same way.
//
//   - One border: every child draws its own top/bottom edge, the first its start edge and every
//     later child a start edge that doubles as the divider, the last its end edge. The border
//     lives INSIDE each child's box, so the group is exactly as tall as one Button and an icon
//     item stays a fixed square (a ProgressRing/Spinner swap cannot change its width).
//   - Outer radius only: middle children are rounded-none, first/last take the start/end radius.
//   - Text slot strategy: the group is `max-w-full` and a child `min-w-0 overflow-hidden
//     whitespace-nowrap`, so an overlong label is clipped inside its own item instead of pushing
//     the group past its parent (icon items are the intended use; labels should stay short); `safe center` keeps a clipped label start-aligned instead of cutting both ends.
//   - Quiet/ghost Buttons draw no blur at rest (#131), so the group sits cleanly on a tinted or
//     translucent surface.
const buttonGroupVariants = cva(
  "inline-flex max-w-full align-middle [&>*]:min-w-0 [&>*]:overflow-hidden [&>*]:[justify-content:safe_center] [&>*]:whitespace-nowrap [&>*]:rounded-none [&>*]:border-y [&>*]:border-s [&>*]:border-border [&>:last-child]:border-e [&>:first-child]:rounded-s-ui [&>:last-child]:rounded-e-ui",
  {
    variants: {
      // Heights are the Button tiers: sm 32px (= size="icon"/"sm"), md 40px (= size="md").
      // min-width equals the height so an icon-only item is square at either size.
      size: {
        sm: "[&>*]:h-8 [&>*]:min-w-8",
        md: "[&>*]:h-10 [&>*]:min-w-10",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface ButtonGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "aria-label">,
    VariantProps<typeof buttonGroupVariants> {
  /** Accessible name of the group (role="group"), e.g. "Playlist actions". */
  "aria-label": string;
}

const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  ({ className, size, role = "group", ...props }, ref) => (
    <div ref={ref} role={role} className={cn(buttonGroupVariants({ size }), className)} {...props} />
  ),
);
ButtonGroup.displayName = "ButtonGroup";

export { ButtonGroup, buttonGroupVariants };
