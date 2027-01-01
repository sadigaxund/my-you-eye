import { forwardRef, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ClipboardEvent, CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from "react";
import type { BadgeProps } from "../badge";
import { inputVariants } from "../input";
import { InsetField, isInset } from "../input/Input.Inset";
import type { LabelPlacement } from "../input/Input.Inset";
import { TagChip } from "./TagInput.Chip";
import { HintSlot } from "./TagInput.Hint";
import { useRestingInput } from "./TagInput.useRest";
import { SuggestList } from "../autocomplete-input/SuggestList";
import { suggestOptionId, useSuggest } from "../autocomplete-input/useSuggest";
import { cn } from "../../lib/cn";
import { useSlotWidth } from "../../lib/useSlotWidth";

/** The words TagInput shows or reads aloud. Each has an English default. */
export interface TagInputLabels {
  /** Read on focus when `enterHint` is set; default "Press Enter to add". */
  enterHint?: string;
  /** Accessible name of a chip; default "Edit {value}". */
  edit?: (value: string) => string;
  /** Accessible name of a chip's x button; default "Remove {value}". */
  remove?: (value: string) => string;
  /** Announced after adding; default "Added {values, comma separated}". */
  added?: (values: string[]) => string;
  /** Announced after removing; default "Removed {value}". */
  removed?: (value: string) => string;
  /** Announced for an entry that is a chip already; default "{value} is already added". */
  duplicate?: (value: string) => string;
  /** Announced when `max` stops an entry; default "Limit of {max} reached". */
  limit?: (max: number) => string;
}

export interface TagInputProps {
  /** The chips, in order; controlled only. */
  value: string[];
  /** Called with the whole new list after a chip is added, removed or edited. */
  onChange: (next: string[]) => void;
  /** Async suggestions for the current draft text (called with "" on focus). The caller owns fetching. */
  suggest?: (query: string) => Promise<string[]>;
  /** Ask `suggest` for "" when the field is focused or emptied. Default true. With `false` the list opens only while
   * text is typed, or on ArrowDown, so it never covers the field below in a stacked form. */
  suggestOnEmpty?: boolean;
  /** Extra text that commits the draft when typed or pasted. Default [","]. */
  separators?: string[];
  /** Transform a value before it is added (for example Title Case). Runs before the duplicate check. */
  normalize?: (value: string) => string;
  /** When false, only suggestions can be added. Default true. */
  creatable?: boolean;
  /** Commit pending text on blur. Default true. */
  commitOnBlur?: boolean;
  /** Badge variant of the chips. */
  tone?: BadgeProps["variant"];
  /** Field height: "md" (default, 40px) or "sm" (32px); more rows of chips grow it. */
  size?: "sm" | "md";
  /** Shown only while there are no chips. */
  placeholder?: string;
  /** Disable typing and chip removal; default false. */
  disabled?: boolean;
  /** Delay in ms before `suggest` runs after typing; default 150. */
  debounceMs?: number;
  /** Cap on listed suggestions; default 10. */
  maxSuggestions?: number;
  /** Cap on the number of chips. */
  max?: number;
  /** Called for each value typed or pasted into existence (not for picked suggestions). */
  onCreate?: (value: string) => void;
  /** Extra classes for the field's root. */
  className?: string;
  /** Id of the text input, for an external `<label htmlFor>`. */
  id?: string;
  /** Inset label (#96): the box becomes two lines, this small muted label above
   * the chips + text input. A real `<label for>` on the text input (the field's
   * accessible name). Same fixed height per `size` as Input/AutocompleteInput
   * for one row of chips; further rows grow the box (min-height, not height). */
  label?: string;
  /** Only "inset" exists; `label` alone implies it. */
  labelPlacement?: LabelPlacement;
  /** Slot at the field's trailing edge (a button, unit, status). Same semantics as Input's
   * `trailing`: the field pads itself by the slot's measured width so chips and text never run
   * under it, and a slot that appears later (`trailing={x ? <Go/> : null}`) never remounts
   * the input or drops focus (#161). */
  trailing?: ReactNode;
  /** Shows a small Enter key cap only while the draft text is non-empty and Enter would add it
   * (hidden for a duplicate, at `max`, and for a non-creatable field); adding the chip hides it
   * (#153). The cap overlays the end of the typing line, out of the flow (#198): it never moves
   * a chip or changes the field height, and it hides when the typed text reaches it. The cap is
   * aria-hidden; the instruction ("Press Enter to add") reaches screen readers once, on
   * focus, through an always-present sr-only `aria-describedby` target. */
  enterHint?: boolean;
  /** Accessible name of the text input. */
  "aria-label"?: string;
  /** Ids of the elements naming the text input. */
  "aria-labelledby"?: string;
  /** Ids of help or error text for the text input. */
  "aria-describedby"?: string;
  /** Marks the input invalid and draws the error edge. */
  "aria-invalid"?: boolean;
  /** Words shown or read aloud, in place of the English ones. */
  labels?: TagInputLabels;
}

// The resting input (#226): no width, and `-ms-1` takes back the row's `gap-1`, so it never wraps to
// a line of its own. Still rendered, so Tab and screen readers reach it.
const COLLAPSED = "-ms-1 w-0 min-w-0 flex-none";

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Chip input with async suggestions, creation, paste splitting and
 * edit-on-click. Ref points at the inner text input. With values, an empty
 * draft and no focus, the text input takes no room, so the field is as high
 * as its chips.
 *
 * Keyboard: Enter/Tab commit the draft (Enter picks a highlighted
 * suggestion), Backspace on an empty draft removes the last chip, and on a
 * focused chip Backspace/Delete removes it. Arrow keys walk the chips. The
 * per-chip remove buttons are mouse targets and are skipped by Tab; keyboard
 * users remove via Delete/Backspace on the chip text.
 */
const LABELS: Required<TagInputLabels> = {
  enterHint: "Press Enter to add",
  edit: (v) => `Edit ${v}`,
  remove: (v) => `Remove ${v}`,
  added: (values) => `Added ${values.join(", ")}`,
  removed: (v) => `Removed ${v}`,
  duplicate: (v) => `${v} is already added`,
  limit: (max) => `Limit of ${max} reached`,
};

const TagInput = forwardRef<HTMLInputElement, TagInputProps>(
  (
    {
      value, onChange, suggest, suggestOnEmpty, separators = [","], normalize, creatable = true, commitOnBlur = true,
      tone, size = "md", placeholder, disabled, debounceMs, maxSuggestions, max, onCreate, className, id, label, labelPlacement, trailing, enterHint, labels,
      "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid,
    },
    ref,
  ) => {
    const listId = useId();
    const words = labels ? { ...LABELS, ...labels } : LABELS;
    const [draft, setDraft] = useState("");
    const [status, setStatus] = useState("");
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const sg = useSuggest({ suggest, text: draft, exclude: value, debounceMs, maxSuggestions, suggestOnEmpty });
    const sepRe = useMemo(
      () => (separators.length ? new RegExp(separators.filter(Boolean).map(escapeRe).join("|")) : null),
      [separators],
    );

    const setInputRef = (el: HTMLInputElement | null) => {
      inputRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    };

    const normalizeOne = (raw: string) => (normalize ? normalize(raw.trim()) : raw.trim()).trim();

    /** Chip marked after a duplicate attempt (#198); cleared by a timer. */
    const [marked, setMarked] = useState<string | null>(null);
    const markTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const announceN = useRef(0);
    useEffect(() => () => clearTimeout(markTimer.current), []);
    // Alternating trailing nbsp: an identical message still re-announces in the live region.
    const announce = (msg: string) => setStatus(msg + (announceN.current++ % 2 ? "\u00A0" : ""));
    const flash = (existing: string) => {
      setMarked(existing);
      clearTimeout(markTimer.current);
      markTimer.current = setTimeout(() => setMarked(null), 1400);
    };

    /** The chip a draft would duplicate, compared exactly as `add` does (normalize, case-insensitive). */
    const duplicateOf = (raw: string, base: string[] = value): string | undefined => {
      const t = normalizeOne(raw);
      return t ? base.find((v) => v.toLowerCase() === t.toLowerCase()) : undefined;
    };

    interface AddResult { added: string[]; dups: string[]; full: boolean }
    /**
     * Dedupe case-insensitively after normalize, report once. `added` are the values actually added;
     * `dups` is the typed text of every entry that matched an EXISTING chip (those chips are marked and
     * announced); `full` is true when `max` stopped an entry. Callers keep `dups` text in the draft, so
     * typed text is never dropped silently. Repeats inside one batch are collapsed without a message.
     */
    const add = (raws: string[], base: string[] = value, created = true): AddResult => {
      const seen = new Set(base.map((v) => v.toLowerCase()));
      const added: string[] = [];
      const dups: string[] = [];
      let hit: string | undefined;
      let full = false;
      for (const raw of raws) {
        const t = normalizeOne(raw);
        if (!t) continue;
        if (max !== undefined && base.length + added.length >= max) { full = true; break; }
        if (seen.has(t.toLowerCase())) {
          const existing = duplicateOf(raw, base);
          if (existing !== undefined) { dups.push(raw.trim()); hit ??= existing; }
          continue;
        }
        seen.add(t.toLowerCase());
        added.push(t);
      }
      const notes: string[] = [];
      if (added.length > 0) {
        onChange([...base, ...added]);
        notes.push(words.added(added));
        if (created) added.forEach((v) => onCreate?.(v));
      }
      if (hit !== undefined) { flash(hit); notes.push(words.duplicate(hit)); }
      if (full && max !== undefined) notes.push(words.limit(max));
      if (notes.length > 0) announce(notes.join(". "));
      return { added, dups, full };
    };

    /** Text to keep in the input after an add: the duplicate entries (typed text is never lost silently). */
    const sep0 = separators.find(Boolean) ?? ",";
    const keepText = (r: AddResult, tail = ""): string => [...r.dups, tail].filter((x) => x.trim() !== "").join(sep0);

    const remove = (i: number) => {
      onChange(value.filter((_, j) => j !== i));
      setStatus(words.removed(value[i]));
      inputRef.current?.focus();
    };

    // A suggestion that normalizes into an existing chip keeps the typed text (and marks the chip).
    const pickSuggestion = (item: string) => {
      const r = add([item], value, false);
      if (r.dups.length > 0 || r.full) return;
      setDraft("");
      sg.touch("");
    };

    const onType = (text: string) => {
      if (creatable && sepRe && sepRe.test(text)) {
        const parts = text.split(new RegExp(sepRe.source, "g"));
        const tail = parts.pop() ?? "";
        // Duplicate parts stay in the draft (joined by the first separator) with the tail after them.
        const next = keepText(add(parts), tail);
        setDraft(next);
        sg.touch(next);
        return;
      }
      setDraft(text);
      sg.touch(text);
    };

    // Enter: a duplicate (or a full field) keeps the text, marks the chip and announces it.
    const commitDraft = () => {
      if (!draft.trim() || !creatable) return;
      const r = add([draft]);
      if (r.dups.length > 0 || r.full) return;
      setDraft("");
      sg.touch("");
    };

    const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (sg.navKey(e)) return;
      if (e.key === "Enter") {
        if (sg.open && sg.activeIndex >= 0) { e.preventDefault(); pickSuggestion(sg.items[sg.activeIndex]); return; }
        if (draft.trim()) { e.preventDefault(); commitDraft(); }
        return; // empty draft: native behaviour (form submit)
      }
      if (e.key === "Tab" && !e.shiftKey && draft.trim()) {
        if (sg.open && sg.activeIndex >= 0) { e.preventDefault(); pickSuggestion(sg.items[sg.activeIndex]); }
        // A duplicate draft never traps Tab: focus moves on, and blur marks the chip and keeps the text.
        else if (creatable && !duplicateOf(draft)) { e.preventDefault(); commitDraft(); }
        return;
      }
      if (e.key === "Backspace" && draft === "" && value.length > 0) {
        e.preventDefault();
        remove(value.length - 1);
        return;
      }
      if (e.key === "ArrowLeft" && draft === "" && e.currentTarget.selectionStart === 0 && value.length > 0) {
        rootRef.current?.querySelectorAll<HTMLElement>("[data-chip-text]")[value.length - 1]?.focus();
      }
    };

    const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
      const pasted = e.clipboardData.getData("text");
      if (!creatable || !sepRe || !sepRe.test(pasted)) return;
      e.preventDefault();
      const el = e.currentTarget;
      const text = draft.slice(0, el.selectionStart ?? draft.length) + pasted + draft.slice(el.selectionEnd ?? draft.length);
      // A paste commits everything, including the text after the last separator; duplicates stay in the draft.
      const next = keepText(add(text.split(new RegExp(sepRe.source, "g"))));
      setDraft(next);
      sg.touch(next);
    };

    const onBlur = () => {
      sg.blur();
      if (commitOnBlur && creatable && draft.trim()) {
        const r = add([draft]);
        if (r.dups.length === 0 && !r.full) setDraft("");
      }
    };

    /** Click a chip: commit the pending draft, move the chip text into the input. */
    const editAt = (i: number) => {
      const rest = value.filter((_, j) => j !== i);
      // A draft that duplicates another chip is redundant text, so it is replaced by the edited chip's text.
      if (!(draft.trim() && creatable && add([draft], rest).added.length > 0)) onChange(rest);
      setDraft(value[i]);
      sg.touch(value[i]);
      inputRef.current?.focus();
    };

    const onChipKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
      const chips = rootRef.current?.querySelectorAll<HTMLElement>("[data-chip-text]");
      if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); remove(i); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); chips?.[Math.max(0, i - 1)]?.focus(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); if (i >= value.length - 1) inputRef.current?.focus(); else chips?.[i + 1]?.focus(); }
    };

    // Keep focus in the input while the pointer works the chips.
    const keepFocus = (e: MouseEvent) => e.preventDefault();

    const { resting, wake, rest } = useRestingInput();
    const collapsed = (resting || disabled) && value.length > 0 && draft === "";

    const atMax = max !== undefined && value.length >= max;
    const inset = isInset(label, labelPlacement);
    const autoId = useId();
    const controlId = id ?? autoId;
    const hintId = useId();
    const hintShown = Boolean(enterHint) && creatable && !atMax && !disabled && draft.trim() !== "" && duplicateOf(draft) === undefined;
    const trailingNode: ReactNode = trailing ? <span className="inline-flex items-center gap-1.5">{trailing}</span> : null;
    // Padding follows the measured slot (same recipe as Input, #88): the plain box only; the
    // inset box lays the slot out as a flex sibling, so it needs no padding.
    const [trailRef, trailW] = useSlotWidth(trailingNode !== null && !inset);
    const trailVars = (trailW !== null ? { "--input-trail-w": `${trailW}px` } : undefined) as CSSProperties | undefined;
    const describedBy = [ariaDescribedBy, enterHint ? hintId : undefined].filter(Boolean).join(" ") || undefined;
    // Inset: a narrower minimum so one chip + the input still fit one row in a narrow grid column.
    const lineMin = inset ? "min-w-12" : "min-w-24";
    const input = (
      <input
          ref={setInputRef}
          id={inset ? controlId : id}
          type="text"
          value={draft}
          disabled={disabled}
          readOnly={atMax}
          placeholder={value.length === 0 ? placeholder : undefined}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={sg.open}
          aria-controls={sg.open ? listId : undefined}
          aria-activedescendant={sg.open && sg.activeIndex >= 0 ? suggestOptionId(listId, sg.activeIndex) : undefined}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={describedBy}
          aria-invalid={ariaInvalid}
          className={cn(
            "bg-transparent p-0 outline-none placeholder:text-muted disabled:cursor-not-allowed",
            // With the hint the typing line is the HintSlot box, which carries the flex sizing.
            enterHint ? "w-full min-w-0" : collapsed ? COLLAPSED : cn("flex-1", lineMin),
          )}
          onChange={(e) => onType(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onFocus={() => { wake(); sg.focus(); }}
          onBlur={() => { rest(); onBlur(); }}
        />
    );
    const fieldRow = (
      <>
        {value.map((v, i) => (
          <TagChip
            key={v}
            editLabel={words.edit(v)}
            removeLabel={words.remove(v)}
            value={v}
            tone={tone}
            size={size === "sm" ? "sm" : "md"}
            disabled={disabled}
            marked={marked !== null && marked === v}
            keepFocus={keepFocus}
            onEdit={() => editAt(i)}
            onRemove={() => remove(i)}
            onKeyDown={(e) => onChipKeyDown(e, i)}
          />
        ))}
        {enterHint ? <HintSlot draft={draft} show={hintShown} className={collapsed ? COLLAPSED : cn("flex-1", lineMin)}>{input}</HintSlot> : input}
      </>
    );

    return (
      // `relative`: anchors the sr-only live region (AGENTS.md §3a rule 5).
      <div ref={rootRef} className={cn("relative min-w-0", className)}>
        <SuggestList
          open={sg.open}
          listId={listId}
          items={sg.items}
          activeIndex={sg.activeIndex}
          onPick={pickSuggestion}
          onActive={sg.setActiveIndex}
          onDismiss={sg.dismiss}
        >
          {inset ? (
            // Value line: one chip row tall; more chips wrap and grow the box. With chips, pt-1
            // opens a 4px gap under the label (the line is min-h 26 = 22px chip + 4px, so a
            // single row keeps the fixed field height and further rows grow by chip + gap-1).
            <InsetField
              label={label}
              controlId={controlId}
              size={size}
              grow
              invalid={Boolean(ariaInvalid)}
              disabled={disabled}
              trailing={trailingNode}
            >
              <div className={cn("flex min-h-field-inset-line min-w-0 flex-wrap items-center gap-1", value.length > 0 && "pt-1")}>{fieldRow}</div>
            </InsetField>
          ) : (
            <div
              className={cn(
                inputVariants({ size, invalid: ariaInvalid ? true : undefined }),
                "relative h-auto cursor-text flex-wrap items-center gap-1 py-1 focus-ring-within focus-within:ring-[length:var(--focus-ring-width)] focus-within:ring-ring",
                size === "sm" ? "min-h-8" : "min-h-10",
                trailingNode && "pe-[max(2.75rem,calc(var(--input-trail-w,0px)+0.875rem))]",
                disabled && "cursor-not-allowed opacity-50",
              )}
              style={trailVars}
              onClick={(e) => { if (e.target === e.currentTarget) inputRef.current?.focus(); }}
            >
              {fieldRow}
              {trailingNode && (
                <span ref={trailRef} className="absolute end-2.5 top-1/2 z-10 inline-flex -translate-y-1/2 items-center">
                  {trailingNode}
                </span>
              )}
            </div>
          )}
        </SuggestList>
        {enterHint && <span id={hintId} className="sr-only">{words.enterHint}</span>}
        <span role="status" aria-live="polite" className="sr-only">{status}</span>
      </div>
    );
  },
);
TagInput.displayName = "TagInput";

export { TagInput };
