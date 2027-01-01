import { forwardRef, useCallback, useRef } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useTabFocus } from "./EditorTabBar.focus";

export interface EditorTab {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Unsaved-changes dot — sits BESIDE the close button, never replaces it. */
  dirty?: boolean;
  /** Ephemeral preview tab — rendered italic. */
  preview?: boolean;
}

export interface EditorTabBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  /** Open documents, in display order. */
  tabs: EditorTab[];
  /** Id of the selected tab; controlled only. */
  activeId?: string;
  /** Called with the id of a tab chosen by click or arrow keys. */
  onSelect?: (id: string) => void;
  /** Called with a tab's id from its close button or Delete; without it tabs cannot be closed. */
  onClose?: (id: string) => void;
  /** Within-bar drag reorder: dragged tab dropped onto targetId. */
  onMove?: (draggedId: string, targetId: string) => void;
  /** Given a tab, returns the JSON-ready payload written to dataTransfer
   *  under "application/x-tab" on dragstart, so pane-edge drop zones can
   *  dock the dragged document (e.g. { path, paneId, name }). Omit to make
   *  tabs non-draggable to external targets; within-bar reorder still works. */
  dragPayload?: (tab: EditorTab) => Record<string, unknown>;
  /** Trailing slot after the tabs (the home for a "…" overflow trigger). */
  actions?: ReactNode;
  /** Accessible name of the unsaved-changes dot. Default "Unsaved changes". */
  unsavedLabel?: string;
  /** Accessible name of a tab's close button, given the tab's label. Default "Close {label}". */
  closeLabel?: (label: string) => string;
}

// Document tab strip (#5) — closeable/draggable open-document tabs, distinct
// from `Tabs` (content-switching nav with one active panel). Shares Tabs'
// visual language: underline active state, filing-style scroll behavior.
//
// Keyboard contract: one Tab stop; Left/Right (mirrored under RTL) and Home/End move focus and
// selection together, Enter/Space is a no-op (selection IS activation), Delete closes the focused
// tab when onClose is provided. The close buttons are out of the Tab order.
//
// Right-click pairing: wrap this bar's rows in ContextMenu at the call site
// for per-tab menus ("Split left/right", …) — see the ContextMenu docblock.
const EditorTabBar = forwardRef<HTMLDivElement, EditorTabBarProps>(
  ({ className, tabs, activeId, onSelect, onClose, onMove, dragPayload, actions, unsavedLabel = "Unsaved changes", closeLabel = (label) => `Close ${label}`, "aria-label": ariaLabel, ...props }, ref) => {
    const draggedId = useRef<string | null>(null);
    const focus = useTabFocus(tabs, activeId);
    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        focus.barRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [focus.barRef, ref],
    );

    const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>, index: number) => {
      // Ctrl/Alt/Meta chords belong to the app (history back, tab switching).
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Delete" && onClose) {
        e.preventDefault();
        focus.closing(index);
        onClose(tabs[index].id);
        return;
      }
      const view = e.currentTarget.ownerDocument.defaultView;
      const step = view?.getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1;
      let next: number;
      if (e.key === "ArrowRight") next = index + step;
      else if (e.key === "ArrowLeft") next = index - step;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      else return;
      e.preventDefault();
      const tab = tabs[next];
      if (!tab || next === index) return;
      focus.focusTab(tab.id);
      onSelect?.(tab.id);
    };

    return (
      <div
        ref={setRefs}
        role="tablist"
        aria-label={ariaLabel ?? "Open documents"}
        // With no tab left the bar itself takes the focus that the closed tab had.
        tabIndex={tabs.length ? undefined : -1}
        className={cn("flex min-h-9 items-stretch border-b border-sidebar-border bg-sidebar focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset", className)}
        {...props}
      >
        <div
          className="flex min-w-0 flex-1 items-stretch overflow-x-auto [scrollbar-gutter:stable]"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) focus.left();
          }}
        >
          {tabs.map((tab, i) => {
            const active = tab.id === activeId;
            return (
              <div
                key={tab.id}
                ref={focus.tabRef(tab.id)}
                role="tab"
                aria-selected={active ? true : undefined}
                aria-keyshortcuts={onClose ? "Delete" : undefined}
                tabIndex={tab.id === focus.stopId ? 0 : -1}
                onFocus={() => focus.entered(tab.id)}
                draggable
                onDragStart={(e) => {
                  draggedId.current = tab.id;
                  if (dragPayload) {
                    e.dataTransfer.setData("application/x-tab", JSON.stringify(dragPayload(tab)));
                    e.dataTransfer.effectAllowed = "move";
                  }
                }}
                onDragOver={(e) => {
                  if (draggedId.current && draggedId.current !== tab.id) e.preventDefault();
                }}
                onDrop={(e) => {
                  if (draggedId.current && draggedId.current !== tab.id && onMove) {
                    e.preventDefault();
                    onMove(draggedId.current, tab.id);
                  }
                  draggedId.current = null;
                }}
                onClick={() => onSelect?.(tab.id)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                className={cn(
                  "group relative flex max-w-48 shrink-0 cursor-pointer select-none items-center gap-1.5 border-b-2 px-3 py-1.5 text-sm focus-ring",
                  "-mb-px",
                  active
                    ? "border-primary text-fg"
                    : "border-transparent text-muted hover:bg-sidebar-item-hover hover:text-fg",
                  "focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset",
                )}
              >
                {tab.icon && (
                  <span aria-hidden="true" className="shrink-0 [&>svg]:size-3.5">
                    {tab.icon}
                  </span>
                )}
                <span className={cn("truncate text-trim-cap", tab.preview && "italic")}>{tab.label}</span>
                {/* The dirty dot never replaces the close button — it sits
                    beside it so closing stays discoverable while dirty. */}
                {tab.dirty && (
                  <span aria-label={unsavedLabel} role="img" className="size-1.5 shrink-0 rounded-full bg-warning" />
                )}
                {onClose && (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label={closeLabel(tab.label)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onClose(tab.id);
                    }}
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-full text-muted",
                      // Touch area: to the tab's own edge at the end (never into the neighbour), the tab's
                      // height (more would scroll the strip) and back over the dot or label end: 16px, or 8px
                      // beside a label of up to three characters, which keeps most of itself.
                      "pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2.5 pointer-coarse:after:-end-3 pointer-coarse:after:content-['']",
                      tab.label.length > 3 ? "pointer-coarse:after:-start-4" : "pointer-coarse:after:-start-2",
                      "hover:bg-sidebar-item-active hover:text-fg focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
                    )}
                  >
                    <svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 fill-none stroke-current" strokeWidth={1.25}>
                      <path d="M1 1l6 6M7 1L1 7" />
                    </svg>
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-1 px-2">{actions}</div>
        )}
      </div>
    );
  },
);
EditorTabBar.displayName = "EditorTabBar";

export { EditorTabBar };
