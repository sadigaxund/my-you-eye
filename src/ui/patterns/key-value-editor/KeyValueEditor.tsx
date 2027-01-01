import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { Button } from "../../button";
import { KeyValueRowView } from "./KeyValueEditor.Row";

export interface KeyValueRow {
  name: string;
  value: string;
  /** The value is stored elsewhere and never handed to the editor: a saved secret shows the
   *  "Saved" placeholder, and leaving its field empty keeps it. Renaming a row clears this. */
  saved?: boolean;
}

export interface KeyValuePreset {
  /** The chip's text. */
  label: string;
  /** Names the chip adds (when missing) or removes (when all are present), compared case-insensitively. */
  names: string[];
}

export interface KeyValueEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "children"> {
  /** The name and value pairs; controlled only. */
  rows: KeyValueRow[];
  /** Called with the whole new list after an edit, add or removal. */
  onChange: (rows: KeyValueRow[]) => void;
  /** Chips that add several well-known names at once. A chip is pressed while all its names are present. */
  presets?: KeyValuePreset[];
  /** Whether the value of a row with this name is masked (and handled as a stored secret). */
  isSecret?: (name: string) => boolean;
  /** Text of the add chip (write it as an action, "Add header", for screen readers). Default "Add". */
  addLabel?: string;
  /** Accessible name and placeholder of every name field. Default "Name". */
  nameLabel?: string;
  /** Accessible name and placeholder of every value field. Default "Value". */
  valueLabel?: string;
  /** Prefix of each remove button's accessible name; the row's name (or number) follows. Default "Remove". */
  removeLabel?: string;
  /** Placeholder of a saved secret's empty value field. Default "Saved". */
  savedLabel?: string;
  /** "allow" (default): the same name may appear on several rows (HTTP headers can repeat).
   *  "flag": rows that repeat a name (case-insensitive) get an invalid name field. */
  duplicates?: "allow" | "flag";
  /** Shown in place of the rows when there are none. Default: a muted "Nothing added yet." */
  emptyState?: ReactNode;
  /** Disable every field, chip and button; default false. */
  disabled?: boolean;
}

const lc = (s: string) => s.trim().toLowerCase();

const PlusIcon = (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round">
    <path d="M8 3v10M3 8h10" />
  </svg>
);
const XIcon = (
  <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round">
    <path d="M4 4l8 8M12 4l-8 8" />
  </svg>
);

/**
 * Controlled editor for a short list of name / value pairs (HTTP headers, environment
 * variables, labels, query parameters). Optional preset chips add or remove well-known
 * names; names for which `isSecret` is true get a masked value and the stored-secret flow.
 *
 * Layout follows the editor's own width (container query): name and value sit side by side
 * from 28rem, and stack below it. Row identity is kept internally, so typing in a row never
 * loses focus when rows around it are added or removed.
 *
 * Focus: Add moves focus to the new row's name field; removing moves it to the neighbouring
 * row's name field (or to Add when none is left). A preset chip keeps focus on itself.
 *
 * A preset chip that is pressed removes ALL rows carrying its names, including any value the
 * user typed into them, with no confirmation; the toggle is the explicit action.
 */
const KeyValueEditor = forwardRef<HTMLDivElement, KeyValueEditorProps>(
  (
    {
      rows, onChange, presets, isSecret, addLabel = "Add", nameLabel = "Name", valueLabel = "Value", removeLabel = "Remove",
      savedLabel = "Saved", duplicates = "allow", emptyState, disabled, className, ...props
    },
    ref,
  ) => {
    const rootRef = useRef<HTMLDivElement | null>(null);
    const nextId = useRef(0);
    const [ids, setIds] = useState<string[]>(() => rows.map(() => `r${nextId.current++}`));
    // Rows replaced from outside (a reload) keep positional keys; ours move with the edits below.
    const keys = ids.length === rows.length ? ids : rows.map((_, i) => ids[i] ?? `x${i}`);
    const [focusReq, setFocusReq] = useState<{ key: string } | "add" | null>(null);
    const newKey = () => `r${nextId.current++}`;

    const setRef = useCallback((el: HTMLDivElement | null) => {
      rootRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    }, [ref]);

    useEffect(() => {
      if (!focusReq) return;
      const root = rootRef.current;
      const target = focusReq === "add"
        ? root?.querySelector<HTMLElement>("[data-kv-add]")
        : root?.querySelector<HTMLElement>(`[data-kv-row="${focusReq.key}"] input`);
      target?.focus();
      setFocusReq(null);
    }, [focusReq]);

    const commit = (nextRows: KeyValueRow[], nextKeys: string[]) => {
      setIds(nextKeys);
      onChange(nextRows);
    };

    const patch = (i: number, p: Partial<KeyValueRow>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));

    const addRow = () => {
      const key = newKey();
      commit([...rows, { name: "", value: "" }], [...keys, key]);
      setFocusReq({ key });
    };

    const removeRow = (i: number) => {
      const nextKeys = keys.filter((_, j) => j !== i);
      commit(rows.filter((_, j) => j !== i), nextKeys);
      const nearest = nextKeys[Math.min(i, nextKeys.length - 1)];
      setFocusReq(nearest ? { key: nearest } : "add");
    };

    const present = new Set(rows.map((r) => lc(r.name)));
    const togglePreset = (preset: KeyValuePreset, on: boolean) => {
      const names = new Set(preset.names.map(lc));
      if (on) {
        const have = new Set<string>();
        const missing = preset.names.filter((n) => {
          const k = lc(n);
          if (present.has(k) || have.has(k)) return false;
          have.add(k);
          return true;
        });
        commit([...rows, ...missing.map((name) => ({ name, value: "" }))], [...keys, ...missing.map(newKey)]);
      } else {
        const keep = rows.map((r) => !names.has(lc(r.name)));
        commit(rows.filter((_, j) => keep[j]), keys.filter((_, j) => keep[j]));
      }
    };

    const counts = new Map<string, number>();
    if (duplicates === "flag") rows.forEach((r) => { const k = lc(r.name); if (k) counts.set(k, (counts.get(k) ?? 0) + 1); });

    return (
      <div ref={setRef} className={cn("@container/kv flex min-w-0 flex-col gap-2", className)} {...props}>
        <div className="flex min-w-0 flex-wrap gap-2">
          {presets?.map((preset) => {
            const pressed = preset.names.length > 0 && preset.names.every((n) => present.has(lc(n)));
            return (
              <Button
                key={preset.label}
                type="button"
                size="sm"
                variant="secondary"
                shape="round"
                className="max-w-full"
                title={preset.label}
                disabled={disabled}
                pressed={pressed}
                onPressedChange={(next) => togglePreset(preset, next)}
              >
                <span className="min-w-0 truncate">{preset.label}</span>
              </Button>
            );
          })}
          <Button
            type="button"
            size="sm"
            variant="dashed"
            shape="round"
            className="max-w-full"
            data-kv-add=""
            title={addLabel}
            disabled={disabled}
            icon={PlusIcon}
            onClick={addRow}
          >
            <span className="min-w-0 truncate">{addLabel}</span>
          </Button>
        </div>
        {rows.length === 0 ? (
          <div className="text-xs text-muted">{emptyState ?? "Nothing added yet."}</div>
        ) : (
          // Stacked rows get a wider gap so a name/value pair reads as one unit.
          <div className="flex min-w-0 flex-col gap-3 @md/kv:gap-2">
          {rows.map((r, i) => (
            <KeyValueRowView
              key={keys[i]}
              rowKey={keys[i]}
              index={i}
              name={r.name}
              value={r.value}
              saved={Boolean(r.saved)}
              secret={Boolean(isSecret?.(r.name))}
              duplicate={(counts.get(lc(r.name)) ?? 0) > 1}
              disabled={disabled}
              nameLabel={nameLabel}
              valueLabel={valueLabel}
              removeLabel={removeLabel}
              savedLabel={savedLabel}
              removeIcon={XIcon}
              onName={(name) => patch(i, r.saved ? { name, saved: false } : { name })}
              onValue={(value) => patch(i, { value })}
              onRemove={() => removeRow(i)}
            />
          ))}
          </div>
        )}
      </div>
    );
  },
);
KeyValueEditor.displayName = "KeyValueEditor";

export { KeyValueEditor };
