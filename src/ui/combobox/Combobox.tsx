import { forwardRef, useState, useMemo, useRef, useEffect, useId } from "react";
import type { KeyboardEvent } from "react";
import { WidestValue } from "../select/Select.Widest";
import { Popover, PopoverTrigger, PopoverContent } from "../popover";
import { cn } from "../../lib/cn";
import { isTyping, skipsSearchFocus } from "../../lib/search-focus";
import { MENU_POPUP_COMPACT, menuPopupWidthStyle } from "../dropdown-menu/DropdownMenu.styles";
import { ComboboxList } from "./Combobox.List";
import { ComboboxSearch } from "./Combobox.Search";
import type { ComboboxProps } from "./Combobox.props";
import { buildSections, optionKey, toggleKey } from "./Combobox.model";
import type { ComboboxGroup, ComboboxOptionAction, NavItem } from "./Combobox.model";

export type { ComboboxGroup, ComboboxOption, ComboboxOptionAction } from "./Combobox.model";
export type { ComboboxProps } from "./Combobox.props";

export const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>(function Combobox(
  {
    options, groups, value, defaultValue, onChange, placeholder = "Search...", searchPlaceholder,
    emptyText = "No results found", className, disabled, trigger, popupClassName, fitOptions,
    searchVariant, selectedStyle = "check", matchTriggerWidth, popupWidth, listHeight = "picker", density = "default", groupSeparator = true, searchFocus = "always", align = "start",
  },
  ref,
) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeKey, setActiveKey] = useState<string | undefined>();
  // "plain" selected style: the active fill only shows once the user has pointed or arrowed.
  const [touched, setTouched] = useState(false);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  // Key of the option whose action button is the active descendant (null = the option itself).
  const [actionKey, setActionKey] = useState<string | undefined>();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const compact = density === "compact";
  // `popupWidth` wins; `matchTriggerWidth` is its "trigger" alias. A bare custom trigger keeps the w-64 default.
  const widthMode = popupWidth ?? (matchTriggerWidth ? "trigger" : undefined);
  const customHeight = listHeight !== "picker" && listHeight !== "available";

  // `value` wins when provided, otherwise internal state; `onChange` fires in both.
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const isControlled = value !== undefined;
  const selected = isControlled ? value : internalValue;

  const allGroups = useMemo<ComboboxGroup[]>(() => groups ?? [{ options: options ?? [] }], [groups, options]);
  const { sections, nav } = useMemo(
    () => buildSections(allGroups, query, expanded, listId),
    [allGroups, query, expanded, listId],
  );
  // With nothing explicitly active (fresh open, or just typed) the first stop is.
  const activeNav = nav.find((n) => n.key === activeKey) ?? nav[0];
  const actionOf = (n: NavItem | undefined): ComboboxOptionAction | undefined =>
    n?.kind === "option" ? allGroups[n.group]?.options.find((o) => o.value === n.value)?.action : undefined;
  const activeAction = actionOf(activeNav);
  const onAction = activeAction && actionKey === activeNav?.key;
  // Any other way of moving the highlight leaves the action.
  const activate = (key: string | undefined) => { setTouched(true); setActiveKey(key); setActionKey(undefined); };
  const selectedLabel = allGroups.flatMap((g) => g.options).find((o) => o.value === selected)?.label ?? "";

  useEffect(() => {
    if (!open || !activeNav) return;
    listRef.current?.querySelector(`#${CSS.escape(activeNav.id)}`)?.scrollIntoView({ block: "nearest" });
  }, [open, activeNav?.id]);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    setActionKey(undefined);
    setTouched(false);
    if (next) {
      const gi = allGroups.findIndex((g) => g.options.some((o) => o.value === selected));
      setActiveKey(gi >= 0 ? optionKey(gi, selected) : undefined);
    } else setQuery("");
  };

  const commit = (next: string) => {
    if (!isControlled) setInternalValue(next);
    onChange?.(next);
    changeOpen(false);
  };

  const setGroupOpen = (gi: number, isOpen: boolean) => {
    setExpanded((e) => ({ ...e, [gi]: isOpen }));
    setActiveKey(toggleKey(gi));
  };

  const pick = (n: NavItem) => {
    if (n.kind === "option" && n.value !== undefined) commit(n.value);
    else setGroupOpen(n.group, !(expanded[n.group] ?? allGroups[n.group]?.defaultOpen ?? false));
  };

  const move = (to: number) => {
    if (nav.length > 0) activate(nav[(to + nav.length) % nav.length].key);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const idx = activeNav ? nav.indexOf(activeNav) : 0;
    const group = activeNav ? allGroups[activeNav.group] : undefined;
    const groupOpen = activeNav ? (expanded[activeNav.group] ?? group?.defaultOpen ?? false) : false;
    // Row-level keys only apply without search text: with text the arrows/space belong to the caret.
    const browsing = query === "";
    const onToggle = activeNav?.kind === "toggle";
    switch (e.key) {
      case "ArrowDown": e.preventDefault(); move(idx + 1); break;
      case "ArrowUp": e.preventDefault(); move(idx - 1); break;
      case "Home": e.preventDefault(); move(0); break;
      case "End": e.preventDefault(); move(nav.length - 1); break;
      case "ArrowRight": {
        const input = e.target instanceof HTMLInputElement ? e.target : null; // null: the list itself has the focus
        if (activeAction && !onAction && (!input || input.selectionStart === input.value.length)) {
          e.preventDefault();
          setActionKey(activeNav!.key);
          break;
        }
        if (browsing && onToggle && !groupOpen) { e.preventDefault(); setGroupOpen(activeNav!.group, true); }
        break;
      }
      case "ArrowLeft":
        if (onAction) { e.preventDefault(); setActionKey(undefined); break; }
        if (browsing && group?.collapsible && groupOpen) { e.preventDefault(); setGroupOpen(activeNav!.group, false); }
        break;
      case " ":
        if (browsing && onToggle) { e.preventDefault(); pick(activeNav!); }
        break;
      case "Enter":
        if (!activeNav) return;
        e.preventDefault();
        if (onAction) activeAction.onAction();
        else pick(activeNav);
        break;
      case "Escape": e.preventDefault(); changeOpen(false); break;
      default: break;
    }
  };

  // The list has the focus (touch opening): same keys, Space picks, and typing continues in the search field.
  const onListKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return;
    if (isTyping(e)) inputRef.current?.focus();
    else if (e.key === " " && activeNav && !onAction) { e.preventDefault(); pick(activeNav); }
    else onKeyDown(e);
  };
  const activeId = onAction ? `${activeNav!.id}-action` : activeNav?.id;

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      {trigger ? (
        <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      ) : (
        <PopoverTrigger asChild>
          <button
            ref={ref}
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={listId}
            disabled={disabled}
            className={cn(
              "flex w-full items-center justify-between rounded-ui border border-border bg-bg px-3 py-2 text-sm text-left ring-offset-bg",
              "focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset",
              "disabled:cursor-not-allowed disabled:opacity-50",
              !selectedLabel && "text-muted",
              className,
            )}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); changeOpen(true); }
            }}
          >
            {/* Cap-centred like Select's value (`text-trim-line` keeps the 20px line, so the 38px box is unchanged). */}
            {fitOptions ? (
              <WidestValue
                labels={[placeholder, ...allGroups.flatMap((g) => g.options.map((o) => o.label))]}
                className="min-w-0 truncate text-trim-line"
                title={selectedLabel || undefined}
              >
                {selectedLabel || placeholder}
              </WidestValue>
            ) : (
              <span className="min-w-0 truncate text-trim-line" title={selectedLabel || undefined}>{selectedLabel || placeholder}</span>
            )}
            <svg viewBox="0 0 8 8" className="size-3 shrink-0 fill-current opacity-dim">
              <path d="M0 2l4 4 4-4" />
            </svg>
          </button>
        </PopoverTrigger>
      )}
      <PopoverContent
        side="bottom"
        align={align}
        style={menuPopupWidthStyle(widthMode)}
        className={cn(
          trigger && !widthMode ? "w-64" : widthMode && widthMode !== "trigger" ? undefined : "w-[var(--radix-popover-trigger-width)]",
          "p-0 overflow-hidden",
          compact && MENU_POPUP_COMPACT,
          // A custom list height is also capped by the room there is, or a popup flipped upwards hides its search row.
          listHeight !== "picker" && "flex max-h-[var(--radix-popover-content-available-height)] flex-col",
          popupClassName,
        )}
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          if (skipsSearchFocus(searchFocus)) (listRef.current?.querySelector<HTMLElement>("[role=listbox]") ?? (e.currentTarget as HTMLElement)).focus({ preventScroll: true });
          else inputRef.current?.focus();
        }}
      >
        <ComboboxSearch
          ref={inputRef}
          searchVariant={searchVariant}
          compact={compact}
          value={query}
          onChange={(e) => { setQuery(e.target.value); activate(undefined); }}
          onKeyDown={onKeyDown}
          placeholder={searchPlaceholder ?? placeholder}
          role="combobox"
          data-owns-layer=""
          aria-expanded
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={activeId}
        />
        <div
          ref={listRef}
          style={customHeight ? { maxHeight: listHeight } : undefined}
          className={cn("overflow-auto rounded-b-[inherit]", listHeight === "available" ? "min-h-0 flex-1" : customHeight ? "min-h-0" : "max-h-picker-list")}
        >
          <ComboboxList
            id={listId}
            sections={sections}
            selected={selected}
            activeKey={selectedStyle === "plain" && !touched ? undefined : activeNav?.key}
            accentMark={selectedStyle === "plain"}
            compact={compact}
            groupSeparator={groupSeparator}
            actionKey={onAction ? activeNav?.key : undefined}
            emptyText={emptyText}
            activeId={activeId}
            onKeyDown={onListKeyDown}
            onActivate={activate}
            onPick={pick}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
});
Combobox.displayName = "Combobox";
