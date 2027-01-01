import { forwardRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Input } from "../input";

export interface FindOptions {
  caseSensitive?: boolean;
  wholeWord?: boolean;
  regex?: boolean;
}

/** The words of a FindWidget. Each has an English default. */
export interface FindWidgetLabels {
  /** Placeholder and name of the search field. Default "Find". */
  find?: string;
  toggleReplace?: string;
  matchCase?: string;
  wholeWord?: string;
  regex?: string;
  previous?: string;
  next?: string;
  close?: string;
  /** Placeholder of the replace field. Default "Replace". */
  replace?: string;
  /** Name of the replace field. Default "Replace with". */
  replaceWith?: string;
  /** Text of the replace button. Default "Replace". */
  replaceOne?: string;
  /** Text of the replace-all button. Default "All". */
  replaceAll?: string;
  noResults?: string;
  /** The counter; `active` counts from 1. Default "{active} of {total}". */
  count?: (active: number, total: number) => string;
}

const LABELS: Required<FindWidgetLabels> = {
  find: "Find", toggleReplace: "Toggle replace row", matchCase: "Match case", wholeWord: "Match whole word",
  regex: "Use regular expression", previous: "Previous match", next: "Next match", close: "Close",
  replace: "Replace", replaceWith: "Replace with", replaceOne: "Replace", replaceAll: "All", noResults: "No results",
  count: (active, total) => `${active} of ${total}`,
};

export interface FindWidgetProps extends Omit<HTMLAttributes<HTMLDivElement>, "onClose"> {
  /** Search text; controlled only. */
  query: string;
  /** Called as the search text is typed. */
  onQueryChange: (query: string) => void;
  /** Total matches for the current query; omit renders no counter. */
  matchCount?: number;
  /** Zero-based active match; rendered as "activeMatch + 1 of matchCount". */
  activeMatch?: number;
  /** Render the replace row (gate it off yourself for read-only surfaces). */
  replaceable?: boolean;
  /** Replacement text; controlled, shown when `replaceable`. */
  replaceValue?: string;
  /** Called as the replacement text is typed. */
  onReplaceValueChange?: (value: string) => void;
  /** Which of case-sensitive, whole-word and regex are on. */
  options: FindOptions;
  /** Called with the new options when a toggle is pressed. */
  onOptionsChange?: (options: FindOptions) => void;
  /** Called by the next button and Enter in the search field. */
  onNext?: () => void;
  /** Called by the previous button and Shift+Enter in the search field. */
  onPrevious?: () => void;
  /** Called to replace the active match; without it the button is disabled. */
  onReplace?: () => void;
  /** Called to replace every match; without it the button is disabled. */
  onReplaceAll?: () => void;
  /** Called by the close button and Escape. */
  onClose: () => void;
  /** Words to show and read in place of the English ones. */
  labels?: FindWidgetLabels;
}

// Engine-agnostic floating find/replace card (#4): a positioned overlay that
// docks to the top-right of an arbitrary `position: relative` container —
// NOT a modal, and never pushes content down. The consumer owns the search
// engine (CodeMirror's @codemirror/search, a text scan, anything) and all
// state; this widget is fully controlled. Keyboard contract: Enter = next,
// Shift+Enter = previous, Enter in the replace field = replace, Escape
// anywhere closes.
const FindWidget = forwardRef<HTMLDivElement, FindWidgetProps>(
  (
    {
      className,
      query, onQueryChange, matchCount, activeMatch,
      replaceable = false, replaceValue, onReplaceValueChange,
      options, onOptionsChange,
      onNext, onPrevious, onReplace, onReplaceAll, onClose,
      labels,
      ...props
    },
    ref,
  ) => {
    const [replaceOpen, setReplaceOpen] = useState(false);
    const showReplaceRow = replaceable && replaceOpen;
    const text = { ...LABELS, ...labels };

    const toggle = (key: keyof FindOptions) => () =>
      onOptionsChange?.({ ...options, [key]: !options[key] });

    return (
      <div
        ref={ref}
        role="search"
        className={cn(
          "@container/find absolute end-2 top-2 z-20 flex w-80 max-w-[calc(100%-1rem)] flex-col gap-1 rounded-ui border border-border bg-surface-opaque p-1 shadow-elevated",
          className,
        )}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            onClose();
          }
        }}
        {...props}
      >
        <div className="flex items-center gap-1">
          {replaceable && (
            <button
              type="button"
              aria-expanded={replaceOpen ? true : undefined}
              aria-label={text.toggleReplace}
              onClick={() => setReplaceOpen((o) => !o)}
              className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-ui-sm text-muted hover:bg-surface-hover focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring"
            >
              <svg viewBox="0 0 12 12" aria-hidden="true" className={cn("size-3 fill-none stroke-current transition-transform duration-[var(--duration-fast)]", showReplaceRow ? "rotate-90" : "rtl:rotate-180")}>
                <path d="M4 2l4 4-4 4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          <Input
            size="sm"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (e.shiftKey) onPrevious?.();
                else onNext?.();
              }
            }}
            placeholder={text.find}
            aria-label={text.find}
            className="h-7 min-w-16 flex-1"
          />
          <FindToggle pressed={Boolean(options.caseSensitive)} onPress={toggle("caseSensitive")} label={text.matchCase}>
            <path d="M3 11L6.5 3l3.5 8M4.4 8h4.2M12.5 5v4a1.5 1.5 0 003 0V5" />
          </FindToggle>
          <FindToggle pressed={Boolean(options.wholeWord)} onPress={toggle("wholeWord")} label={text.wholeWord}>
            <path d="M2 9h10M4 4.5a2 2 0 104 0V6a2 2 0 11-4 .5z" />
          </FindToggle>
          <FindToggle pressed={Boolean(options.regex)} onPress={toggle("regex")} label={text.regex}>
            <path d="M3 11h1.5M6 3l4 8M10 3L6 11" />
          </FindToggle>
          {typeof matchCount === "number" && (
            <span aria-live="polite" className={cn("shrink-0 whitespace-nowrap px-1 font-mono text-xs", matchCount === 0 && "text-danger")}>
              {/* Zero state: "No results" while the widget has room, a bare "0" when it is squeezed below
                  its 20rem design width (the other state is display:none, so it is never announced). */}
              {matchCount === 0 ? (
                <>
                  <span className="@max-[19rem]/find:hidden">{text.noResults}</span>
                  <span className="hidden @max-[19rem]/find:inline">0</span>
                </>
              ) : (
                text.count((activeMatch ?? 0) + 1, matchCount)
              )}
            </span>
          )}
          <FindIconButton label={text.previous} onClick={onPrevious}>
            <path d="M8 3L4 7l4 4" className="origin-center rtl:-scale-x-100" />
          </FindIconButton>
          <FindIconButton label={text.next} onClick={onNext}>
            <path d="M6 3l4 4-4 4" className="origin-center rtl:-scale-x-100" />
          </FindIconButton>
          <FindIconButton label={text.close} onClick={onClose}>
            <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />
          </FindIconButton>
        </div>
        {showReplaceRow && (
          <div className="flex items-center gap-1 ps-7">
            <Input
              size="sm"
              value={replaceValue ?? ""}
              onChange={(e) => onReplaceValueChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onReplace?.();
                }
              }}
              placeholder={text.replace}
              aria-label={text.replaceWith}
              className="h-7 min-w-0 flex-1"
            />
            <button
              type="button"
              onClick={onReplace}
              disabled={!onReplace}
              className="min-h-6 shrink-0 cursor-pointer rounded-ui-sm px-2 py-1 text-xs hover:bg-surface-hover focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <span className="block text-trim-line">{text.replaceOne}</span>
            </button>
            <button
              type="button"
              onClick={onReplaceAll}
              disabled={!onReplaceAll}
              className="min-h-6 shrink-0 cursor-pointer rounded-ui-sm px-2 py-1 text-xs hover:bg-surface-hover focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
            >
              <span className="block text-trim-line">{text.replaceAll}</span>
            </button>
          </div>
        )}
      </div>
    );
  },
);
FindWidget.displayName = "FindWidget";

function FindToggle({
  pressed, onPress, label, children,
}: {
  pressed: boolean;
  onPress: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed ? true : undefined}
      aria-label={label}
      title={label}
      onClick={onPress}
      className={cn(
        "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-ui-sm fill-none stroke-current",
        pressed
          ? "bg-primary/15 text-primary"
          : "text-muted hover:bg-surface-hover hover:text-fg",
        "focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
      )}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 stroke-current" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}

function FindIconButton({
  label, onClick, children,
}: {
  label: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={!onClick}
      className={cn(
        "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-ui-sm fill-none stroke-current text-muted",
        "hover:bg-surface-hover hover:text-fg focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
        "disabled:pointer-events-none disabled:opacity-50",
      )}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5 stroke-current" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}

export { FindWidget };
