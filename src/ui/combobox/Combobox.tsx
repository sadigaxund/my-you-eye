import { forwardRef, useState, useMemo, useRef, useEffect, useId } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { WidestValue } from "../select/Select.Widest";
import { Popover, PopoverTrigger, PopoverContent } from "../popover";
import { Input } from "../input";
import { cn } from "../../lib/cn";
import { ComboboxList } from "./Combobox.List";
import { buildSections, optionKey, toggleKey } from "./Combobox.model";
import type { ComboboxGroup, ComboboxOption, ComboboxOptionAction, NavItem } from "./Combobox.model";

export type { ComboboxGroup, ComboboxOption, ComboboxOptionAction } from "./Combobox.model";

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
}

export const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>(function Combobox(
  {
    options, groups, value, defaultValue, onChange, placeholder = "Search...", searchPlaceholder,
    emptyText = "No results found", className, disabled, trigger, popupClassName, fitOptions,
  },
  ref,
) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeKey, setActiveKey] = useState<string | undefined>();
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  // Key of the option whose action button is the active descendant (null = the option itself).
  const [actionKey, setActionKey] = useState<string | undefined>();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();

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
  const activate = (key: string | undefined) => { setActiveKey(key); setActionKey(undefined); };
  const selectedLabel = allGroups.flatMap((g) => g.options).find((o) => o.value === selected)?.label ?? "";

  useEffect(() => {
    if (!open || !activeNav) return;
    listRef.current?.querySelector(`#${CSS.escape(activeNav.id)}`)?.scrollIntoView({ block: "nearest" });
  }, [open, activeNav?.id]);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    setActionKey(undefined);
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
        const input = e.currentTarget as HTMLInputElement;
        if (activeAction && !onAction && input.selectionStart === input.value.length) {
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
        align="start"
        className={cn(
          trigger ? "w-64" : "w-[var(--radix-popover-trigger-width)]",
          "p-0 overflow-hidden",
          popupClassName,
        )}
        onOpenAutoFocus={(e) => { e.preventDefault(); inputRef.current?.focus(); }}
      >
        {/* No side inset, like the list below (and Select's viewport): the search icon lines up with the item text. */}
        <div className="border-b border-border-subtle">
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); activate(undefined); }}
            onKeyDown={onKeyDown}
            placeholder={searchPlaceholder ?? placeholder}
            variant="bare"
            leading={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" className="size-4 text-muted"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>}
            role="combobox"
            data-owns-layer=""
            aria-expanded
            aria-autocomplete="list"
            aria-controls={listId}
            aria-activedescendant={onAction ? `${activeNav!.id}-action` : activeNav?.id}
          />
        </div>
        <div ref={listRef} className="max-h-picker-list overflow-auto rounded-b-[inherit]">
          <ComboboxList
            id={listId}
            sections={sections}
            selected={selected}
            activeKey={activeNav?.key}
            actionKey={onAction ? activeNav?.key : undefined}
            emptyText={emptyText}
            onActivate={activate}
            onPick={pick}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
});
Combobox.displayName = "Combobox";
