import { forwardRef } from "react";
import type { AnchorHTMLAttributes, ComponentPropsWithoutRef, Ref } from "react";
import * as Radix from "@radix-ui/react-radio-group";
import { cn } from "../../../lib/cn";
import { safeHref } from "../../../lib/safe-href";
import { OVERLAY } from "./ChoiceCard.styles";

type ItemProps = Omit<ComponentPropsWithoutRef<typeof Radix.Item>, "title" | "children" | "asChild" | "value"> & { value?: string };

const NO_MODE =
  "ChoiceCard needs one of: `href` (a link), `selected` (a toggle button), or a <ChoiceCardGroup> around it (a radio).";

// Radix's item-level provider: a plain function that only reads the radio group's context (hooks, no
// effects), so calling it tells whether there is a group, on the server too. Any Radix group counts.
type Probe = (props: { __scopeRadioGroup?: unknown; value: string; children: null }) => unknown;
const probe = (Radix as unknown as { unstable_ItemProvider?: Probe }).unstable_ItemProvider;

/** The radio Item, with Radix's "must be used within `RadioGroup`" replaced by our three ways out. */
const RadioOverlay = forwardRef<HTMLButtonElement, ComponentPropsWithoutRef<typeof Radix.Item>>((props, ref) => {
  try {
    probe?.({ value: "", children: null });
  } catch {
    throw new Error(NO_MODE);
  }
  return <Radix.Item ref={ref} {...props} />;
});
RadioOverlay.displayName = "ChoiceCardRadio";

export interface ChoiceCardOverlayProps {
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  href?: string;
  target?: string;
  rel?: string;
  download?: AnchorHTMLAttributes<HTMLAnchorElement>["download"];
  labelledBy?: string;
  describedBy?: string;
  /** The rest of the card's props; they land on the overlay. */
  item: ItemProps;
}

/** The card's press area and focus ring: a link, a toggle button or a radio. */
export const ChoiceCardOverlay = forwardRef<HTMLButtonElement | HTMLAnchorElement, ChoiceCardOverlayProps>(
  ({ selected, onSelectedChange, href, target, rel, download, labelledBy, describedBy, item }, ref) => {
    const shared = { "aria-labelledby": labelledBy, "aria-describedby": describedBy, "data-choice": "" };
    if (href !== undefined) {
      // Button-only props stay off the <a>.
      const { disabled, onClick, className, ...rest } = item as ItemProps & ComponentPropsWithoutRef<"button">;
      delete rest.value;
      delete rest.type;
      delete (rest as { required?: boolean }).required;
      return (
        <a
          ref={ref as Ref<HTMLAnchorElement>}
          {...shared}
          data-state="unchecked"
          href={disabled ? undefined : safeHref(href)}
          // A link without `href` has no role of its own.
          role={disabled ? "link" : undefined}
          aria-disabled={disabled || undefined}
          target={target}
          rel={target === "_blank" ? [...new Set([...(rel?.split(/\s+/) ?? []), "noopener"])].filter(Boolean).join(" ") : rel}
          download={download}
          {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
          onClick={disabled ? undefined : (onClick as unknown as AnchorHTMLAttributes<HTMLAnchorElement>["onClick"])}
          className={cn(OVERLAY, disabled && "cursor-not-allowed", className)}
        />
      );
    }
    if (selected !== undefined) {
      // Toggle mode: a plain pressed-state button; `data-state` reuses the radio overlay's checked look.
      const button = item as ComponentPropsWithoutRef<"button">;
      return (
        <button
          ref={ref as Ref<HTMLButtonElement>}
          type="button"
          aria-pressed={selected}
          {...shared}
          data-state={selected ? "checked" : "unchecked"}
          className={OVERLAY}
          {...button}
          onClick={(e) => {
            button.onClick?.(e);
            if (!e.defaultPrevented) onSelectedChange?.(!selected);
          }}
        />
      );
    }
    return <RadioOverlay ref={ref as Ref<HTMLButtonElement>} value={item.value ?? ""} {...shared} className={OVERLAY} {...item} />;
  },
);
ChoiceCardOverlay.displayName = "ChoiceCardOverlay";
