import { forwardRef, useState, useMemo, useRef, useEffect, useId } from "react";
import type { KeyboardEvent } from "react";
import { Popover, PopoverTrigger, PopoverContent } from "../popover";
import { Input } from "../input";
import { ScrollArea } from "../scroll-area";
import { Badge } from "../badge";
import { Checkbox } from "../checkbox";
import { cn } from "../../lib/cn";
import { CHEVRON_SLOT, ChevronGlyph } from "../select/Select.Chevron";
import { isAriaInvalid, wiringProps } from "../select/Select.Field";
import type { FieldWiring } from "../select/Select.Field";
import { useListPlacement } from "../../lib/list-placement";
import { isTyping, skipsSearchFocus } from "../../lib/search-focus";
import type { SearchFocus } from "../../lib/search-focus";
import { MENU_POPUP_COMPACT, MENU_SEARCH_ROW, MENU_SEARCH_ROW_COMPACT, menuPopupWidthStyle } from "../dropdown-menu/DropdownMenu.styles";
import type { MenuPopupDensity, MenuPopupWidth, MenuSearchVariant } from "../dropdown-menu/DropdownMenu.styles";

export interface MultiSelectOption {
  value: string;
  label: string;
}

export interface MultiSelectProps {
  /** Choices listed in the popup. */
  options: MultiSelectOption[];
  /** Controlled selection. Pass `onChange` with it. Omit for uncontrolled use. */
  value?: string[];
  /** Initial selection for uncontrolled use. Ignored when `value` is provided. */
  defaultValue?: string[];
  /** Called with all selected values after each pick or removal. */
  onChange?: (value: string[]) => void;
  /** Shown when nothing is selected and in the search field; default "Select...". */
  placeholder?: string;
  /** Shown when the search matches nothing; default "No results found". */
  emptyText?: string;
  /** Search row in the popup: "bare" (default) or "boxed" (a bordered input inset in the row). */
  searchVariant?: MenuSearchVariant;
  /** Popup width: "trigger" (default) or any CSS length (`"18rem"`), capped at `100vw - 2rem`. */
  popupWidth?: MenuPopupWidth;
  /** List max-height as any CSS length or expression (`"min(26rem, 55dvh)"`). Default 15rem. */
  listHeight?: string;
  /** "compact": 4px popup padding and gap, a 4px search row with no divider. Default "default". */
  density?: MenuPopupDensity;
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
  /** Extra classes for the trigger. */
  className?: string;
  /** Disable the trigger so the popup cannot open; default false. */
  disabled?: boolean;
  /** "md" (default): at least 40px high. "sm": at least 32px, with `text-xs`. "md" is the size for touch. */
  size?: "sm" | "md";
  /** Red edge and `aria-invalid`, as `SelectTrigger`'s `invalid`. */
  invalid?: boolean;
  /** Set on the trigger. */
  id?: string;
  /** Accessible name of the trigger. */
  "aria-label"?: string;
  /** Ids that name the trigger; include the trigger's own `id` to have the chosen values read as well. */
  "aria-labelledby"?: string;
  /** Ids of help or error text, set on the trigger. */
  "aria-describedby"?: string;
  /** Set on the trigger; draws the `invalid` edge. */
  "aria-invalid"?: boolean;
}

export const MultiSelect = forwardRef<HTMLButtonElement, MultiSelectProps>(
  function MultiSelect(
    { options, value, defaultValue, onChange, placeholder = "Select...", emptyText = "No results found", className, disabled, searchVariant = "bare", popupWidth, listHeight, density = "default", searchFocus = "always", align = "start", minRows = 4, closeOnScroll, updatePositionStrategy, size = "md", invalid,
      id, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid, ...rest },
    ref,
  ) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const isInvalid = invalid ?? isAriaInvalid(ariaInvalid);
  const wiring = wiringProps({
    id, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid ?? (invalid || undefined), "data-invalid": (rest as FieldWiring)["data-invalid"],
  });
  const place = useListPlacement(open, minRows);

  // Controlled/uncontrolled fallback, the same shape every other input in the
  // library uses: `value` wins when provided, otherwise internal state does,
  // and `onChange` fires in both modes.
  const [internalValue, setInternalValue] = useState<string[]>(defaultValue ?? []);
  const isControlled = value !== undefined;
  const selected = isControlled ? value : internalValue;

  const filtered = useMemo(
    () => options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())),
    [options, query],
  );

  const toggle = (optionValue: string) => {
    const next = selected.includes(optionValue)
      ? selected.filter((v) => v !== optionValue)
      : [...selected, optionValue];
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
  };

  const selectedLabels = options.filter((o) => selected.includes(o.value));

  const activeId = filtered.length > 0 ? `${listId}-opt-${activeIndex}` : undefined;

  // Opening resets the active option to the top of the list. Deliberately
  // keyed on `open` alone: `filtered` is a fresh array whenever the caller
  // passes an inline `options` literal, so depending on it would reset — and
  // undo arrow-key navigation — on every render. Typing resets it from the
  // input's own onChange instead, and an out-of-range index is inert
  // (`filtered[activeIndex]` is simply undefined).
  useEffect(() => {
    if (open) setActiveIndex(0);
  }, [open]);

  useEffect(() => {
    if (!open || !activeId) return;
    listRef.current?.querySelector(`#${CSS.escape(activeId)}`)?.scrollIntoView({ block: "nearest" });
  }, [open, activeId, place.placed]);

  const move = (delta: number) => {
    if (filtered.length === 0) return;
    setActiveIndex((i) => (i + delta + filtered.length) % filtered.length);
  };

  // Enter toggles without closing — multi-select's whole point is picking
  // several in a row; Escape is how you're done.
  const onListKeyDown = (e: KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); move(1); break;
      case "ArrowUp": e.preventDefault(); move(-1); break;
      case "Home": e.preventDefault(); setActiveIndex(0); break;
      case "End": e.preventDefault(); setActiveIndex(Math.max(0, filtered.length - 1)); break;
      case "Enter": {
        const option = filtered[activeIndex];
        if (!option) return;
        e.preventDefault();
        toggle(option.value);
        break;
      }
      case "Escape": e.preventDefault(); setOpen(false); setQuery(""); break;
      default: break;
    }
  };

  return (
    <Popover open={open} onOpenChange={(v) => { setOpen(v); if (!v) setQuery(""); }}>
      <PopoverTrigger asChild ref={place.triggerRef}>
        <button
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          disabled={disabled}
          ref={ref}
          {...wiring}
          className={cn(
            // `pe-9`: the chevron's place (12px inset, 16px slot, 8px gap), where SelectTrigger has it.
            "relative flex w-full items-center gap-1 flex-wrap rounded-ui border border-border bg-bg ps-3 pe-9 text-start ring-offset-bg",
            size === "sm" ? "min-h-8 py-1 text-xs" : "min-h-10 py-2 text-sm",
            isInvalid && "border-danger ring-danger/30",
            "focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset",
            "disabled:cursor-not-allowed disabled:opacity-50",
            selectedLabels.length === 0 && "text-muted",
            className,
          )}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
              if (!skipsSearchFocus(searchFocus)) setTimeout(() => inputRef.current?.focus(), 0);
            }
          }}
        >
          {selectedLabels.length === 0 ? (
            <span className="min-w-0 truncate text-trim-line">{placeholder}</span>
          ) : selectedLabels.length <= 3 ? (
            selectedLabels.map((opt) => (
              <Badge key={opt.value} variant="neutral" tone="soft">{opt.label}</Badge>
            ))
          ) : (
            <>
              {selectedLabels.slice(0, 2).map((opt) => (
                <Badge key={opt.value} variant="neutral" tone="soft">{opt.label}</Badge>
              ))}
              <Badge variant="neutral" tone="soft">+{selectedLabels.length - 2}</Badge>
            </>
          )}
          <span aria-hidden className={cn("absolute end-3 top-1/2 -translate-y-1/2", CHEVRON_SLOT)}>
            <ChevronGlyph />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        ref={place.contentRef}
        side={place.contentProps.side}
        collisionPadding={place.contentProps.collisionPadding}
        align={align}
        closeOnScroll={closeOnScroll}
        updatePositionStrategy={updatePositionStrategy}
        style={{ ...menuPopupWidthStyle(popupWidth), maxHeight: place.contentProps.maxHeight }}
        className={cn(
          popupWidth && popupWidth !== "trigger" ? undefined : "w-[var(--radix-popover-trigger-width)]",
          "flex flex-col p-0 overflow-hidden",
          density === "compact" && MENU_POPUP_COMPACT,
        )}
        onOpenAutoFocus={(e) => {
          if (!skipsSearchFocus(searchFocus)) return; // Radix focuses the first field: the search
          e.preventDefault();
          listRef.current?.focus({ preventScroll: true });
        }}
      >
        <div className={cn("shrink-0", density === "compact" ? MENU_SEARCH_ROW_COMPACT : MENU_SEARCH_ROW[searchVariant])}>
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); }}
            onKeyDown={onListKeyDown}
            placeholder={placeholder}
            variant={searchVariant === "boxed" ? "default" : "bare"}
            size={searchVariant === "boxed" ? "sm" : undefined}
            leading={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" className="size-4 text-muted"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>}
            aria-controls={listId}
            aria-activedescendant={activeId}
          />
        </div>
        {/* rounded-b-[inherit]: matches PopoverContent's inherited bottom
            radius so this ScrollArea's own scrollbar clips in sync with the
            curve instead of a mismatched ancestor clip. See AGENTS.md §0.10. */}
        <ScrollArea className={cn("min-h-0 rounded-b-[inherit]", closeOnScroll && "overscroll-contain", !listHeight && "max-h-60")} style={listHeight ? { maxHeight: listHeight } : undefined}>
          <div
            className="p-1 outline-none" ref={listRef} role="listbox" aria-multiselectable id={listId} tabIndex={-1} aria-activedescendant={activeId}
            onKeyDown={(e) => {
              if (e.target !== e.currentTarget) return;
              if (isTyping(e)) inputRef.current?.focus();
              else if (e.key === " " && filtered[activeIndex]) { e.preventDefault(); toggle(filtered[activeIndex].value); }
              else onListKeyDown(e);
            }}
          >
            {filtered.length === 0 ? (
              <p className="px-2 py-4 text-sm text-muted text-center">{emptyText}</p>
            ) : (
              filtered.map((option, i) => (
                <label
                  key={option.value}
                  id={`${listId}-opt-${i}`}
                  role="option"
                  aria-selected={selected.includes(option.value)}
                  className={cn(
                    "flex min-h-8 items-center gap-2 px-2 py-1.5 rounded-ui-sm text-sm hover:bg-secondary cursor-pointer",
                    i === activeIndex && "bg-secondary",
                  )}
                  onMouseEnter={() => setActiveIndex(i)}
                >
                  <Checkbox
                    checked={selected.includes(option.value)}
                    onCheckedChange={() => toggle(option.value)}
                  />
                  {/* Truncates (full text in `title`); centred on cap height like every menu row (`text-trim-line` keeps the row's height). */}
                  <span className="min-w-0 truncate text-trim-line" title={option.label}>{option.label}</span>
                </label>
              ))
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
},
);
MultiSelect.displayName = "MultiSelect";
