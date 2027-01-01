/** The closed field's chevron: a 16px slot (the item's trailing check slot, so both share a centre) around a
 *  12px glyph. `SelectTrigger`, `FieldTrigger` and `MultiSelect` draw the same one. */
export const CHEVRON_SLOT = "flex size-4 shrink-0 items-center justify-center opacity-50";

export function ChevronGlyph() {
  return (
    <svg viewBox="0 0 8 8" aria-hidden="true" className="size-3 fill-current">
      <path d="M0 2l4 4 4-4" />
    </svg>
  );
}
