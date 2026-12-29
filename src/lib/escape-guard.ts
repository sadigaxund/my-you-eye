/**
 * Escape layering for Radix overlay contents (Dialog, Drawer, Popover).
 *
 * Radix's DismissableLayer listens for Escape on the document in the capture
 * phase, before any input's own key handler runs, and an inline suggestion
 * list (AutocompleteInput, TagInput) is not a layer. Without this guard the
 * first Escape closes the whole overlay instead of the list. The guard
 * cancels the layer's dismissal while the event target is an expanded
 * combobox; the input still receives the key and closes its own list.
 *
 * A combobox that is itself the content of a Radix layer (Combobox's search
 * input) opts out with `data-owns-layer`: Radix must close that layer.
 */
import { viewOf } from "./view-of";

const OPEN_INLINE_COMBOBOX = '[role="combobox"][aria-expanded="true"]:not([data-owns-layer])';

export function guardEscape(
  caller?: (event: KeyboardEvent) => void,
): (event: KeyboardEvent) => void {
  return (event) => {
    const target = event.target;
    // The target's own window: an element of a second window is no `instanceof` the main `Element`.
    if (target instanceof viewOf(target as Node).Element && target.matches(OPEN_INLINE_COMBOBOX)) event.preventDefault();
    caller?.(event);
  };
}
