// Disabled names (#264): name and control grey alike, at the control's 50%, whichever comes first. Each string
// is a literal, so Tailwind emits it. A Label AFTER its control is covered by `peer-disabled:` in Label.tsx.

/** A Label that CONTAINS its disabled control: dimmed as one piece, the control's own 50% reset so it is not
 * applied twice. Plain buttons (an info button beside the name) do not count. */
export const LABEL_HOLDS_DISABLED =
  "has-[:is(input,select,textarea,[role=switch],[role=checkbox],[role=radio]):disabled]:cursor-not-allowed has-[:is(input,select,textarea,[role=switch],[role=checkbox],[role=radio]):disabled]:opacity-50 has-[:is(input,select,textarea,[role=switch],[role=checkbox],[role=radio]):disabled]:[&_:disabled]:opacity-100";

/** FormField's label, BEFORE a disabled Switch, Checkbox or picker button (Select, Combobox, MultiSelect) that is its sibling. */
export const FIELD_NAME_OF_DISABLED =
  "[:has(>:is([role=switch],[role=checkbox],button[role=combobox]):disabled)>&]:cursor-not-allowed [:has(>:is([role=switch],[role=checkbox],button[role=combobox]):disabled)>&]:opacity-50";

/** SettingsRow's name inside `<label htmlFor>`, when the control slot (the row's last child) holds a disabled
 * Switch or Checkbox. The name only: the description often says why and stays readable. */
export const ROW_NAME_OF_DISABLED =
  "[:has(>div:last-child>:is([role=switch],[role=checkbox]):disabled)>label>&]:cursor-not-allowed [:has(>div:last-child>:is([role=switch],[role=checkbox]):disabled)>label>&]:opacity-50";

/** A Label right after a disabled radio. Adjacent only: `peer` would reach every later label of a flat group. */
export const LABEL_AFTER_DISABLED_RADIO = "[[role=radio]:disabled+&]:cursor-not-allowed [[role=radio]:disabled+&]:opacity-50";
