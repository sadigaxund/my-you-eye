import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Popover, PopoverAnchor, PopoverContent } from "../popover";
import { cn } from "../../lib/cn";
import { suggestOptionId } from "./useSuggest";

export interface SuggestListProps {
  /** The field the list opens under; the list is as wide as this wrapper. */
  children: ReactNode;
  open: boolean;
  listId: string;
  items: string[];
  activeIndex: number;
  onPick: (value: string) => void;
  onActive: (index: number) => void;
  onDismiss: () => void;
}

/**
 * Listbox popover anchored (not triggered) to the field. Focus never leaves
 * the field: auto-focus is prevented and options swallow mousedown. Internal.
 */
export function SuggestList({ children, open, listId, items, activeIndex, onPick, onActive, onDismiss }: SuggestListProps) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current?.querySelector(`#${CSS.escape(suggestOptionId(listId, activeIndex))}`)?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex, listId]);

  return (
    <Popover open={open} onOpenChange={(o) => { if (!o) onDismiss(); }}>
      <PopoverAnchor asChild>
        <div ref={anchorRef} className="min-w-0 w-full">{children}</div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        role="presentation"
        className="w-[var(--radix-popover-trigger-width)] overflow-hidden p-0!"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (anchorRef.current?.contains(e.target as Node)) e.preventDefault();
        }}
      >
        <div ref={listRef} id={listId} role="listbox" className="max-h-60 overflow-auto p-1">
          {items.map((item, i) => (
            <div
              key={item}
              id={suggestOptionId(listId, i)}
              role="option"
              aria-selected={i === activeIndex}
              // truncate: a suggestion longer than the field is cut, full text in the title.
              title={item}
              className={cn(
                "min-h-8 cursor-pointer truncate rounded-ui-sm px-2 py-1.5 text-start text-sm outline-none hover:bg-secondary",
                i === activeIndex && "bg-secondary",
              )}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => onActive(i)}
              onClick={() => onPick(item)}
            >
              {/* Centred on cap height like every menu row (`text-trim-line` keeps the row's height). */}
              <span className="block truncate text-trim-line">{item}</span>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
