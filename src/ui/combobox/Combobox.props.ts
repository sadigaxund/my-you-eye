import type { ReactNode } from "react";
import type { MenuPopupDensity, MenuPopupWidth, MenuSearchVariant } from "../dropdown-menu/DropdownMenu.styles";
import type { SearchFocus } from "../../lib/search-focus";
import type { ComboboxGroup, ComboboxOption } from "./Combobox.model";

export interface ComboboxProps {
  /** Flat option list. Ignored when `groups` is given. */
  options?: ComboboxOption[];
  /** Grouped options: optional labels, and groups that collapse to one row
   * until opened (or until a search matches inside them). */
  groups?: ComboboxGroup[];
  /** Controlled selection. Pass `onChange` with it. Omit for uncontrolled use. */
  value?: string;
  /** Initial selection for uncontrolled use. Ignored when `value` is provided. */
  defaultValue?: string;
  /** Called with the value of the option the user picks. */
  onChange?: (value: string) => void;
  /** Shown on the built-in trigger when nothing is selected. */
  placeholder?: string;
  /** Placeholder of the search field inside the popup. Defaults to `placeholder`. */
  searchPlaceholder?: string;
  /** Zero state when nothing matches. */
  emptyText?: string;
  /** Extra classes for the built-in trigger. */
  className?: string;
  /** Disable the trigger so the popup cannot open; default false. */
  disabled?: boolean;
  /** Built-in trigger only: "md" (default, 40px) or "sm" (32px), as `SelectTrigger`'s. "md" is the size for touch. */
  size?: "sm" | "md";
  /** Red edge and `aria-invalid`, as `SelectTrigger`'s `invalid`. A custom `trigger` gets `aria-invalid` and draws its own edge. */
  invalid?: boolean;
  /** Set on the trigger (a custom `trigger` too, unless it has its own). */
  id?: string;
  /** Accessible name of the trigger. */
  "aria-label"?: string;
  /** Ids that name the trigger; include the trigger's own `id` to have the chosen value read as well. */
  "aria-labelledby"?: string;
  /** Ids of help or error text, set on the trigger. */
  "aria-describedby"?: string;
  /** Set on the trigger; draws the `invalid` edge on the built-in one. */
  "aria-invalid"?: boolean;
  /** Custom trigger (e.g. a Button), rendered through Popover's `asChild`: it
   * must be a single element that forwards its ref and props. When set the
   * built-in field is not rendered and the popup is `w-64` unless overridden
   * via `popupClassName`. Focus returns to it when the popup closes. */
  trigger?: ReactNode;
  /** Built-in trigger only: keep the width of the widest option label (and the placeholder), so
   *  neighbours do not move when the selection changes. Uses the combobox's own option labels
   *  (same recipe as `SelectTrigger`'s `fitOptions`). Give the trigger an intrinsic width
   *  (`className="w-auto"`). Default false. */
  fitOptions?: boolean;
  /** Extra classes for the popup (e.g. a width). */
  popupClassName?: string;
  /** Search row inside the popup: "bare" (default, no box) or "boxed" (a bordered input inset in the row). */
  searchVariant?: MenuSearchVariant;
  /** Selected row: "check" (default, trailing check, and the selected row starts highlighted) or
   *  "plain" (no fill until you point at or arrow to a row; the check is in the accent colour). */
  selectedStyle?: "check" | "plain";
  /** Custom `trigger` only: make the popup exactly as wide as the trigger (the built-in trigger always is).
   *  Alias of `popupWidth="trigger"`. */
  matchTriggerWidth?: boolean;
  /** Popup width: "trigger" (the trigger's width) or any CSS length (`"18rem"`), capped at `100vw - 2rem`. Wins over
   *  `matchTriggerWidth`. Default: the trigger's width for the built-in trigger, `w-64` for a custom one. */
  popupWidth?: MenuPopupWidth;
  /** List height: "picker" (default) caps it at `--spacing-picker-list` (22rem); "available" lets it
   *  grow to the room the viewport leaves, so a long list scrolls only when it must; any other string is a CSS
   *  length or expression used as the list's max-height (`"min(26rem, 55dvh)"`). */
  listHeight?: "picker" | "available" | (string & {});
  /** "compact": 4px popup padding and gap, a 4px search row with no divider, no vertical list padding, and
   *  26px group labels (weight 500). Default "default". */
  density?: MenuPopupDensity;
  /** Draw a 1px rule (4px above and below) between non-empty groups. Default true; `false` removes it. */
  groupSeparator?: boolean;
  /** Label of a collapsible group that has none; default "More". */
  moreLabel?: string;
  /** What takes the focus on opening: "always" (default) the search field; "fine-pointer" the search field, except on a
   *  touch screen (`hover: none`), where the list takes it so no on-screen keyboard covers it (a tap on the field still types). */
  searchFocus?: SearchFocus;
  /** Which edge of the trigger the popup lines up with. Default "start". */
  align?: "start" | "center" | "end";
  /** The list opens below and shrinks to the room; it opens above only when fewer than this many rows fit below and more room is above. Default 4. */
  minRows?: number;
  /** Close when an ancestor of the trigger (the page included) scrolls; never for a scroll inside the list. Default false. */
  closeOnScroll?: boolean;
  /** "optimized" (default) follows the trigger on scroll and resize; "always" re-places every frame, for a trigger moved by a transform alone. */
  updatePositionStrategy?: "optimized" | "always";
}

