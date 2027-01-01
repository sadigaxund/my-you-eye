import { forwardRef, useId } from "react";
import type { KeyboardEvent } from "react";
import { Input } from "../input";
import type { InputProps } from "../input";
import { SuggestList } from "./SuggestList";
import { suggestOptionId, useSuggest } from "./useSuggest";

export interface AutocompleteInputProps extends Omit<InputProps, "value" | "defaultValue" | "onChange" | "role"> {
  /** The input's text; the component is controlled only. */
  value: string;
  /** Called with the new text when the user types or picks a suggestion. */
  onValueChange: (value: string) => void;
  /** Async suggestions for the current text (also called with "" on focus). The caller owns fetching. */
  suggest?: (query: string) => Promise<string[]>;
  /** Ask `suggest` for "" when the field is focused or emptied. Default true. With `false` the list opens only while
   * text is typed, or on ArrowDown. */
  suggestOnEmpty?: boolean;
  /** Fired when a suggestion is chosen (after onValueChange). */
  onPick?: (value: string) => void;
  /** Delay before `suggest` runs after typing. Default 150. */
  debounceMs?: number;
  /** Cap on listed suggestions. Default 10. */
  maxSuggestions?: number;
}

/**
 * Free-text input with async suggestions. Unlike Combobox the typed text is
 * always valid; suggestions only fill it in. Every Input prop passes through.
 */
const AutocompleteInput = forwardRef<HTMLInputElement, AutocompleteInputProps>(
  ({ value, onValueChange, suggest, suggestOnEmpty, onPick, debounceMs, maxSuggestions, onKeyDown, onFocus, onBlur, ...rest }, ref) => {
    const listId = useId();
    const sg = useSuggest({ suggest, text: value, debounceMs, maxSuggestions, suggestOnEmpty });

    const pick = (item: string) => {
      onValueChange(item);
      onPick?.(item);
      sg.dismiss();
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      // An enclosing Radix layer may already have preventDefault()ed Escape (escape-guard);
      // only a caller's own handler cancelling it counts as "handled".
      const pre = e.defaultPrevented;
      onKeyDown?.(e);
      if ((e.key === "Escape" ? e.defaultPrevented && !pre : e.defaultPrevented) || sg.navKey(e)) return;
      if (e.key === "Enter" && sg.open && sg.activeIndex >= 0) {
        e.preventDefault();
        pick(sg.items[sg.activeIndex]);
      }
    };

    return (
      <SuggestList
        open={sg.open}
        listId={listId}
        items={sg.items}
        activeIndex={sg.activeIndex}
        onPick={pick}
        onActive={sg.setActiveIndex}
        onDismiss={sg.dismiss}
      >
        <Input
          {...rest}
          ref={ref}
          value={value}
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={sg.open}
          aria-controls={sg.open ? listId : undefined}
          aria-activedescendant={sg.open && sg.activeIndex >= 0 ? suggestOptionId(listId, sg.activeIndex) : undefined}
          onChange={(e) => { sg.touch(e.target.value); onValueChange(e.target.value); }}
          onKeyDown={handleKeyDown}
          onFocus={(e) => { onFocus?.(e); sg.focus(); }}
          onBlur={(e) => { onBlur?.(e); sg.blur(); }}
        />
      </SuggestList>
    );
  },
);
AutocompleteInput.displayName = "AutocompleteInput";

export { AutocompleteInput };
