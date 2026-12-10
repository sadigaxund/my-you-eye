import type { ReactNode } from "react";
import type { MenuSearchVariant } from "../dropdown-menu/DropdownMenu.styles";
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
  onChange?: (value: string) => void;
  /** Shown on the built-in trigger when nothing is selected. */
  placeholder?: string;
  /** Placeholder of the search field inside the popup. Defaults to `placeholder`. */
  searchPlaceholder?: string;
  /** Zero state when nothing matches. */
  emptyText?: string;
  className?: string;
  disabled?: boolean;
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
  /** Custom `trigger` only: make the popup exactly as wide as the trigger (the built-in trigger always is). */
  matchTriggerWidth?: boolean;
  /** List height: "picker" (default) caps it at `--spacing-picker-list` (22rem); "available" lets it
   *  grow to the room the viewport leaves, so a long list scrolls only when it must. */
  listHeight?: "picker" | "available";
}
