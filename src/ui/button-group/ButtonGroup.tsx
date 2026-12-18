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
//   - Overflow: children clip (`overflow-hidden`) so a long label cannot leave its item, EXCEPT an
//     item that hosts an absolutely positioned descendant (a corner count Badge at `-end-2 -top-2`,
//     an edge icon, a spinner): `overflow-visible` there, otherwise the badge is cut off. The item's
//     own background still follows its rounded corners.
//   - Quiet/ghost Buttons draw no blur at rest (#131), so the group sits cleanly on a tinted or
//     translucent surface.
const buttonGroupVariants = cva(
  "inline-flex max-w-full align-middle [&>*]:min-w-0 [&>*]:overflow-hidden [&>*]:[justify-content:safe_center] [&>*]:whitespace-nowrap [&>*]:rounded-none [&>*]:border-border [&>*:has(.absolute)]:overflow-visible",
  {
    variants: {
      // Heights are the Button tiers: sm 32px (= size="icon"/"sm"), md 40px (= size="md").
      // min-width equals the height so an icon-only item is square at either size.
      size: {
        sm: "[&>*]:h-8 [&>*]:min-w-8",
        md: "[&>*]:h-10 [&>*]:min-w-10",
        // 36px (h-9): between the two Button tiers, for toolbars that sit on 36px rows.
        "36": "[&>*]:h-9 [&>*]:min-w-9",
      },
      // "tint": for a tinted or translucent surface. Items drop their own fill and blur for fg at 5%
      // (10% on hover), and the edge and dividers are fg at 10%, so the bar reads on any theme.
      variant: {
        default: "",
        tint: "[&>*]:border-fg/10 [&>*]:backdrop-blur-none [&>*]:hover:bg-fg/10 [&>*]:data-[pressed]:bg-fg/10",
      },
      // "items" (default): each item draws its own edges (top/bottom, a start edge that doubles as the
      // divider, an end edge on the last), so the end items lose 1px of width each. "group" (#185): the
      // GROUP draws one border (and, in the tint variant, the 5% fill) and rounds the corners; items
      // draw only a start divider (inside their own width), so n items of w px make a bar of n*w + 2
      // and the items are 2px shorter than the bar. The group clips to its radius (the corner-badge
      // rule below lifts that), so end items round `radius - 1px`, matching the inside of the border.
      outline: {
        items: "[&>*]:border-y [&>*]:border-s [&>:last-child]:border-e [&>:first-child]:rounded-s-ui [&>:last-child]:rounded-e-ui",
        group: "overflow-hidden rounded-ui border border-border [&:has(.absolute)]:overflow-visible [&>*]:h-auto [&>*+*]:border-s [&>:first-child]:rounded-s-[calc(var(--radius-ui)-1px)] [&>:last-child]:rounded-e-[calc(var(--radius-ui)-1px)]",
      },
    },
    compoundVariants: [
      // Group mode: the group carries the tier height, the items stretch inside its border.
      { outline: "group", size: "sm", className: "h-8" },
      { outline: "group", size: "md", className: "h-10" },
      { outline: "group", size: "36", className: "h-9" },
      { variant: "tint", outline: "items", className: "[&>*]:bg-fg/5" },
      { variant: "tint", outline: "group", className: "border-fg/10 bg-fg/5 [&>*]:bg-transparent" },
    ],
    defaultVariants: { size: "md", variant: "default", outline: "items" },
  },
);

export interface ButtonGroupProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "aria-label">,
    VariantProps<typeof buttonGroupVariants> {
  /** Accessible name of the group (role="group"), e.g. "Playlist actions". */
  "aria-label": string;
}

const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  ({ className, size, variant, outline, role = "group", ...props }, ref) => (
    <div ref={ref} role={role} className={cn(buttonGroupVariants({ size, variant, outline }), className)} {...props} />
  ),
);
ButtonGroup.displayName = "ButtonGroup";

export { ButtonGroup, buttonGroupVariants };
