import { useState } from "react";
import { FieldTrigger } from "../field-trigger";
import { Combobox } from ".";
import type { ComboboxGroup } from ".";

const groups: ComboboxGroup[] = [
  { options: [{ value: "off", label: "Off" }] },
  {
    label: "Built-in",
    options: [
      { value: "flat", label: "Flat" },
      { value: "bass", label: "Bass boost" },
      { value: "treble", label: "Treble boost" },
      { value: "vocal", label: "Vocal" },
      { value: "loudness", label: "Loudness" },
      { value: "acoustic", label: "Acoustic" },
      { value: "classical", label: "Classical" },
      { value: "dance", label: "Dance" },
      { value: "electronic", label: "Electronic" },
      { value: "hiphop", label: "Hip hop" },
      { value: "jazz", label: "Jazz" },
      { value: "latin", label: "Latin" },
      { value: "lounge", label: "Lounge" },
      { value: "piano", label: "Piano" },
      { value: "pop", label: "Pop" },
      { value: "rock", label: "Rock" },
    ],
  },
];

/** The popup of a dense app picker: a fixed 18rem width, a viewport-relative list cap, compact spacing and group rules. */
export function CompactPickerDemo() {
  const [value, setValue] = useState("flat");
  const label = groups.flatMap((g) => g.options).find((o) => o.value === value)?.label;
  return (
    <div className="mx-auto w-64">
      <Combobox
        groups={groups}
        value={value}
        onChange={setValue}
        popupWidth="18rem"
        listHeight="min(26rem, 55dvh)"
        density="compact"
        groupSeparator
        searchVariant="boxed"
        selectedStyle="plain"
        searchPlaceholder="Find a profile…"
        trigger={<FieldTrigger value={label} placeholder="Choose a profile" aria-label="EQ profile" />}
      />
    </div>
  );
}
