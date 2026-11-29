import { isValidElement } from "react";
import type { ReactNode } from "react";
import { cn } from "../../../lib/cn";

export type CoverBadgePlacement = "inset" | "edge" | "tab" | "scrim";

interface CoverBadgeProps {
  placement: CoverBadgePlacement;
  shape: "square" | "circle";
  /** Hug the top edge instead of the bottom (the bottom-end corner belongs to `overlayAction`). */
  top: boolean;
  children: ReactNode;
}

/** Plain text of the badge when it is a string/number or a single element wrapping one (for `title`). */
function plainText(node: ReactNode): string | undefined {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (isValidElement<{ children?: ReactNode }>(node)) return plainText(node.props.children);
  return undefined;
}

// Text strategy: truncate. The wrapper is capped to the cover width; a Badge (or any single
// element) inside is forced to one line with an ellipsis (`block` because text-overflow does not
// render on an inline-flex box; the line-height equals the chip's min-height so it stays centred).
const FIT = "[&>*]:block [&>*]:truncate [&>*]:py-0 [&>*]:leading-(--density-chip-min-h)";
// Ring cut-out in the card's surrounding colour; `--media-card-ring` overrides it per card.
const RING = "rounded-ui-sm shadow-[0_0_0_var(--spacing-cover-badge-ring)_var(--media-card-ring,var(--color-bg))]";

/** Overlay for the cover's relative box. Everything is decorative: clicks fall through to the card. */
export function CoverBadge({ placement, shape, top, children }: CoverBadgeProps): ReactNode {
  const title = plainText(children);
  const circle = shape === "circle";
  if (placement === "scrim") {
    return (
      <div
        data-cover-badge="scrim"
        className={cn(
          "pointer-events-none absolute inset-0 z-10 flex overflow-hidden",
          circle ? "rounded-full" : "rounded-ui",
          top ? "items-start bg-gradient-to-b" : "items-end bg-gradient-to-t",
          "from-[color-mix(in_oklab,var(--shadow-scrim)_var(--cover-scrim-strength),transparent)] from-0% to-transparent to-38%",
        )}
      >
        <span title={title} className={cn("mx-auto min-w-0 max-w-full truncate py-[9%]", circle ? "px-[15%]" : "px-2", " text-center text-xs font-semibold tabular-nums text-(--cover-scrim-fg)")}>
          {children}
        </span>
      </div>
    );
  }
  if (placement === "tab") {
    return (
      <div className={cn("pointer-events-none absolute inset-x-0 z-10 flex justify-center", top ? "top-0 -translate-y-1/2" : "bottom-0 translate-y-1/2")}>
        <div data-cover-badge="tab" title={title} className={cn("flex min-w-0 max-w-full overflow-hidden", RING, FIT)}>{children}</div>
      </div>
    );
  }
  const pos =
    placement === "edge"
      ? circle
        ? cn(top ? "top-cover-badge-circle -translate-y-1/2" : "bottom-cover-badge-circle translate-y-1/2", "end-[calc(var(--spacing-cover-badge-circle)-var(--spacing-cover-badge-edge-reach))] max-w-[70%]")
        : cn(top ? "-top-cover-badge-overhang" : "-bottom-cover-badge-overhang", "-end-cover-badge-overhang max-w-full")
      : cn(circle ? cn(top ? "top-cover-badge-circle" : "bottom-cover-badge-circle", "end-cover-badge-circle max-w-[70%]") : cn(top ? "top-2" : "bottom-2", "end-2 max-w-full"));
  return (
    <div
      data-cover-badge={placement}
      title={title}
      className={cn(
        "pointer-events-none absolute z-10 flex min-w-0 overflow-hidden",
        pos,
        placement === "edge" ? RING : "rounded-ui-sm",
        FIT,
      )}
    >
      {children}
    </div>
  );
}
