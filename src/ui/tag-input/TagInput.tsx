import { forwardRef, useId, useMemo, useRef, useState } from "react";
import type { ClipboardEvent, CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from "react";
import type { BadgeProps } from "../badge";
import { inputVariants } from "../input";
import { InsetField, isInset } from "../input/Input.Inset";
import type { LabelPlacement } from "../input/Input.Inset";
import { TagChip } from "./TagInput.Chip";
import { SuggestList } from "../autocomplete-input/SuggestList";
import { suggestOptionId, useSuggest } from "../autocomplete-input/useSuggest";
import { Kbd } from "../kbd";
import { cn } from "../../lib/cn";
import { useSlotWidth } from "../../lib/useSlotWidth";

export interface TagInputProps {
  value: string[];
  onChange: (next: string[]) => void;
  /** Async suggestions for the current draft text (called with "" on focus). The caller owns fetching. */
  suggest?: (query: string) => Promise<string[]>;
  /** Extra text that commits the draft when typed or pasted. Default [","]. */
  separators?: string[];
  /** Transform a value before it is added (for example Title Case). Runs before the duplicate check. */
  normalize?: (value: string) => string;
  /** When false, only suggestions can be added. Default true. */
  creatable?: boolean;
  /** Commit pending text on blur. Default true. */
  commitOnBlur?: boolean;
  tone?: BadgeProps["variant"];
  size?: "sm" | "md";
  placeholder?: string;
  disabled?: boolean;
  debounceMs?: number;
  maxSuggestions?: number;
  /** Cap on the number of chips. */
  max?: number;
  /** Called for each value typed or pasted into existence (not for picked suggestions). */
  onCreate?: (value: string) => void;
  className?: string;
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
  /** Shows a small Enter key cap in the trailing position only while the draft text is
   * non-empty and Enter would add it; adding the chip hides it (#153). The cap is
   * aria-hidden; the instruction ("Press Enter to add") reaches screen readers once, on
   * focus, through an always-present sr-only `aria-describedby` target. */
  enterHint?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Chip input with async suggestions, creation, paste splitting and
 * edit-on-click. Ref points at the inner text input.
 *
 * Keyboard: Enter/Tab commit the draft (Enter picks a highlighted
 * suggestion), Backspace on an empty draft removes the last chip, and on a
 * focused chip Backspace/Delete removes it. Arrow keys walk the chips. The
 * per-chip remove buttons are mouse targets and are skipped by Tab; keyboard
 * users remove via Delete/Backspace on the chip text.
 */
const TagInput = forwardRef<HTMLInputElement, TagInputProps>(
  (
    {
      value, onChange, suggest, separators = [","], normalize, creatable = true, commitOnBlur = true,
      tone, size = "md", placeholder, disabled, debounceMs, maxSuggestions, max, onCreate, className, id, label, labelPlacement, trailing, enterHint,
      "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid,
    },
    ref,
  ) => {
    const listId = useId();
    const [draft, setDraft] = useState("");
    const [status, setStatus] = useState("");
    const rootRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const sg = useSuggest({ suggest, text: draft, exclude: value, debounceMs, maxSuggestions });
    const sepRe = useMemo(
      () => (separators.length ? new RegExp(separators.filter(Boolean).map(escapeRe).join("|")) : null),
      [separators],
    );

    const setInputRef = (el: HTMLInputElement | null) => {
      inputRef.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    };

    /** Dedupe case-insensitively after normalize, report once. Returns the values actually added. */
    const add = (raws: string[], base: string[] = value, created = true): string[] => {
      const seen = new Set(base.map((v) => v.toLowerCase()));
      const added: string[] = [];
      for (const raw of raws) {
        if (max !== undefined && base.length + added.length >= max) break;
        const t = (normalize ? normalize(raw.trim()) : raw.trim()).trim();
        if (!t || seen.has(t.toLowerCase())) continue;
        seen.add(t.toLowerCase());
        added.push(t);
      }
      if (added.length === 0) return added;
      onChange([...base, ...added]);
      setStatus(`Added ${added.join(", ")}`);
      if (created) added.forEach((v) => onCreate?.(v));
      return added;
    };

    const remove = (i: number) => {
      onChange(value.filter((_, j) => j !== i));
      setStatus(`Removed ${value[i]}`);
      inputRef.current?.focus();
    };

    const pickSuggestion = (item: string) => {
      add([item], value, false);
      setDraft("");
      sg.touch("");
    };

    const onType = (text: string) => {
      if (creatable && sepRe && sepRe.test(text)) {
        const parts = text.split(new RegExp(sepRe.source, "g"));
        const tail = parts.pop() ?? "";
        add(parts);
        setDraft(tail);
        sg.touch(tail);
        return;
      }
      setDraft(text);
      sg.touch(text);
    };

    const commitDraft = () => {
      if (!draft.trim() || !creatable) return;
      add([draft]);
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
        else if (creatable) { e.preventDefault(); commitDraft(); }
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
      // A paste commits everything, including the text after the last separator.
      add(text.split(new RegExp(sepRe.source, "g")));
      setDraft("");
      sg.touch("");
    };

    const onBlur = () => {
      sg.blur();
      if (commitOnBlur && creatable && draft.trim()) { add([draft]); setDraft(""); }
    };

    /** Click a chip: commit the pending draft, move the chip text into the input. */
    const editAt = (i: number) => {
      const rest = value.filter((_, j) => j !== i);
      if (!(draft.trim() && creatable && add([draft], rest).length > 0)) onChange(rest);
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

    const atMax = max !== undefined && value.length >= max;
    const inset = isInset(label, labelPlacement);
    const autoId = useId();
    const controlId = id ?? autoId;
    const hintId = useId();
    const hintShown = Boolean(enterHint) && creatable && !atMax && !disabled && draft.trim() !== "";
    const trailingNode: ReactNode = (hintShown || trailing) ? (
      <span className="inline-flex items-center gap-1.5">
        {hintShown && <Kbd aria-hidden="true">↵</Kbd>}
        {trailing}
      </span>
    ) : null;
    // Padding follows the measured slot (same recipe as Input, #88): the plain box only; the
    // inset box lays the slot out as a flex sibling, so it needs no padding.
    const [trailRef, trailW] = useSlotWidth(trailingNode !== null && !inset);
    const trailVars = (trailW !== null ? { "--input-trail-w": `${trailW}px` } : undefined) as CSSProperties | undefined;
    const describedBy = [ariaDescribedBy, enterHint ? hintId : undefined].filter(Boolean).join(" ") || undefined;
    const fieldRow = (
      <>
        {value.map((v, i) => (
          <TagChip
            key={v}
            value={v}
            tone={tone}
            size={size === "sm" ? "sm" : "md"}
            disabled={disabled}
            keepFocus={keepFocus}
            onEdit={() => editAt(i)}
            onRemove={() => remove(i)}
            onKeyDown={(e) => onChipKeyDown(e, i)}
          />
        ))}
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
          // Inset: a narrower minimum so one chip + the input still fit one row in a narrow grid column.
          className={cn("flex-1 bg-transparent p-0 outline-none placeholder:text-muted disabled:cursor-not-allowed", inset ? "min-w-12" : "min-w-24")}
          onChange={(e) => onType(e.target.value)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onFocus={sg.focus}
          onBlur={onBlur}
        />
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
        {enterHint && <span id={hintId} className="sr-only">Press Enter to add</span>}
        <span role="status" aria-live="polite" className="sr-only">{status}</span>
      </div>
    );
  },
);
TagInput.displayName = "TagInput";

export { TagInput };
