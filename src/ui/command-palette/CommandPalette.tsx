import { forwardRef, useState, useMemo, useRef, useEffect, useCallback, useId } from "react";
import { Input } from "../input";
import { Dialog, DialogContent, DialogTitle } from "../dialog";
import { ScrollArea } from "../scroll-area";
import { CommandItem } from "./CommandPalette.Item";

export interface CommandAction {
  id: string;
  label: string;
  /** A second line under the label, cut to one line. It is not searched. */
  description?: React.ReactNode;
  /**
   * Makes the row a real link. A click or Enter calls `onSelect` and follows it; Ctrl, Cmd or the
   * middle button (and Ctrl/Cmd+Enter in the search field) open a new tab and leave the palette open.
   * A `javascript:` address is ignored.
   */
  href?: string;
  keywords?: string[];
  icon?: React.ReactNode;
  shortcut?: string;
}

export interface CommandPaletteProps {
  /** Whether the palette dialog is shown; controlled only. */
  open: boolean;
  /** Called with false on Escape, outside click or after a selection. */
  onOpenChange: (open: boolean) => void;
  /** All commands that can be listed and selected. */
  actions: CommandAction[];
  /** `event` is the click or key press; on a row with `href`, `event.preventDefault()` stops the navigation. */
  onSelect: (action: CommandAction, event?: React.MouseEvent | React.KeyboardEvent) => void;
  /** Called as the search text changes, also with "" when reopening clears it. */
  onQueryChange?: (query: string) => void;
  /** Default true. `false` shows `actions` as given, unfiltered and in order: for results searched elsewhere. */
  filter?: boolean;
  /** Hint in the search field; default "Search commands...". */
  placeholder?: string;
  /** Shown when no action matches; default "No results found". */
  emptyText?: string;
  /** Headed sections by action id; when given, actions in no group are not shown. */
  groups?: { label: string; actionIds: string[] }[];
  /** Accessible name of the dialog, the search field and the list. Default "Command palette". */
  label?: string;
  /** The result count read aloud as the search changes. Default "1 result", "{n} results". */
  resultsLabel?: (count: number) => string;
}

export const CommandPalette = forwardRef<HTMLDivElement, CommandPaletteProps>(
  function CommandPalette(
    { open, onOpenChange, actions, onSelect, placeholder = "Search commands...", emptyText = "No results found", groups, onQueryChange, filter = true, label = "Command palette", resultsLabel = (count) => `${count} result${count === 1 ? "" : "s"}` },
    ref,
  ) {
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const reported = useRef(""); // the query the app last heard of

  const filtered = useMemo(
    () =>
      !filter ? actions : actions.filter((a) => {
        const q = query.toLowerCase();
        return (
          a.label.toLowerCase().includes(q) ||
          (a.keywords && a.keywords.some((k) => k.toLowerCase().includes(q)))
        );
      }),
    [actions, query, filter],
  );

  const groupedFiltered = useMemo(() => {
    if (!groups) return null;
    const byId = new Map(filtered.map((a) => [a.id, a]));
    return groups
      .map((g) => ({
        ...g,
        actions: g.actionIds.map((id) => byId.get(id)).filter((a) => a !== undefined),
      }))
      .filter((g) => g.actions.length > 0);
  }, [groups, filtered]);

  // The rows in the order they are drawn: what the arrow keys, Enter and the count go by.
  const flatItems = groupedFiltered
    ? groupedFiltered.flatMap((g) => g.actions)
    : filtered;
  // `actions` may shrink under the highlight (results searched elsewhere).
  const current = Math.max(0, Math.min(activeIdx, flatItems.length - 1));

  // Combobox pattern: focus stays in the field, which names the highlighted option.
  const baseId = useId();
  const listId = `${baseId}list`;
  const optionId = (index: number) => `${baseId}option-${index}`;

  const item = (action: CommandAction, index: number) => (
    <CommandItem
      key={action.id}
      id={optionId(index)}
      action={action}
      active={index === current}
      onActivate={activate(action)}
      onMouseEnter={() => setActiveIdx(index)}
    />
  );

  // Keyboard contract completion (#32): the active item follows ArrowUp/Down
  // visually too, even deep in a long filtered list.
  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [current, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIdx(0);
      if (reported.current) onQueryChange?.((reported.current = ""));
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const select = (action: CommandAction, event: React.MouseEvent | React.KeyboardEvent) => {
    onSelect(action, event);
    onOpenChange(false);
  };

  const activate = (action: CommandAction) => (event: React.MouseEvent, link: boolean) => {
    // A modified click on a link is the browser's: a new tab or window, the palette stays.
    if (link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    select(action, event);
  };

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIdx(Math.min(current + 1, Math.max(flatItems.length - 1, 0)));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIdx(Math.max(current - 1, 0));
      } else if (e.key === "Enter" && (e.target as Element).tagName === "A") {
        return; // a focused link row follows itself
      } else if (e.key === "Enter" && flatItems[current]) {
        e.preventDefault();
        const link = listRef.current?.querySelector('a[data-active="true"]');
        if (link) {
          // The link's own click: it selects and navigates, and keeps the modifiers for a new tab.
          const { ctrlKey, metaKey, shiftKey } = e;
          link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey, metaKey, shiftKey }));
        } else select(flatItems[current], e);
      } else if (e.key === "Escape") {
        onOpenChange(false);
      }
    },
    [flatItems, current, onSelect, onOpenChange],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <div ref={ref}>
      <DialogContent size="lg" className="p-0 overflow-hidden gap-0" aria-describedby={undefined}>
        <DialogTitle className="sr-only">{label}</DialogTitle>
        {/* px-1 + Input's own 12px = the list's p-2 + item px-2: the search icon lines up with the items. */}
        <div className="border-b border-border-subtle px-1">
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveIdx(0); onQueryChange?.((reported.current = e.target.value)); }}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            role="combobox"
            aria-label={label}
            aria-expanded={flatItems.length > 0}
            aria-autocomplete="list"
            aria-controls={listId}
            aria-activedescendant={flatItems.length ? optionId(current) : undefined}
            variant="bare"
            leading={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" className="size-4 text-muted"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3 3" /></svg>}
            className="h-12"
          />
        </div>
        {/* rounded-b-[inherit]: this ScrollArea sits flush against
            DialogContent's rounded bottom corners (DialogContent is
            overflow-hidden via the className override above). Matching its
            own radius to the inherited one keeps its scrollbar's clip in
            sync with the curve instead of a mismatched ancestor clip cutting
            across it. See AGENTS.md §0.10 / TODO.md A4. */}
        {/* Live-region contract (#32): the filtered count is announced
            politely as the query changes — WIG's dynamic-update rule. The
            query lives in internal state, so this must be internal too;
            consumers get it for free. */}
        <p role="status" aria-live="polite" className="sr-only">
          {resultsLabel(flatItems.length)}
        </p>
        {/* tabIndex -1: with no tabbable row inside, Chromium would make the scroller itself a Tab stop. */}
        <ScrollArea tabIndex={-1} className="max-h-80 rounded-b-[inherit]">
          <div ref={listRef} className="p-2" onKeyDown={handleKeyDown}>
          {flatItems.length === 0 && <p className="px-2 py-8 text-sm text-muted text-center">{emptyText}</p>}
          <div id={listId} role="listbox" aria-label={label}>
          {groupedFiltered ? (
            groupedFiltered.map((group, g) => (
              <div key={group.label} role="group" aria-labelledby={`${baseId}group-${g}`}>
                <p id={`${baseId}group-${g}`} role="presentation" className="px-2 py-1 text-xs font-semibold text-muted uppercase tracking-wider">
                  {group.label}
                </p>
                {group.actions.map((action) => item(action, flatItems.indexOf(action)))}
              </div>
            ))
          ) : (
            filtered.map(item)
          )}
          </div>
        </div>
        </ScrollArea>
      </DialogContent>
    </div>
    </Dialog>
  );
},
);
CommandPalette.displayName = "CommandPalette";
