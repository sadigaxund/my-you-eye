import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Combobox } from "../combobox";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../select";
import { FieldTrigger } from ".";

const longLabel = "Remastered deluxe anniversary edition with bonus live recordings and previously unreleased studio outtakes";
const unbroken = "x".repeat(220);

const presets = [
  { value: "flat", label: "Flat" },
  { value: "bass", label: "Bass boost" },
  { value: "vocal", label: "Vocal" },
];

function SideBySideDemo() {
  const [preset, setPreset] = useState("bass");
  const label = presets.find((o) => o.value === preset)?.label;
  return (
    <div className="mx-auto flex w-72 flex-col gap-3">
      <Select defaultValue="bass">
        <SelectTrigger aria-label="Preset (Select)"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="flat">Flat</SelectItem>
          <SelectItem value="bass">Bass boost</SelectItem>
          <SelectItem value="vocal">Vocal</SelectItem>
        </SelectContent>
      </Select>
      <Combobox
        options={presets}
        value={preset}
        onChange={setPreset}
        searchPlaceholder="Find a preset…"
        trigger={<FieldTrigger value={label} placeholder="Choose a preset" aria-label="Preset (searchable)" />}
        popupClassName="w-[var(--radix-popover-trigger-width)]"
      />
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "FieldTrigger",
  group: "inputs",
  parent: "Select",
  description: "A closed Select's look on a plain button, for pickers that open a Combobox or Popover instead of a Select list.",
  demos: [
    {
      name: "Next to a Select",
      description: "Top: a Select. Bottom: a FieldTrigger opening a searchable Combobox. Closed and open, they match.",
      render: () => <SideBySideDemo />,
    },
    {
      name: "Sizes and states",
      render: () => (
        <div className="mx-auto flex w-72 flex-col gap-3">
          <FieldTrigger size="sm" value="Late night" aria-label="Small" />
          <FieldTrigger value="Late night" aria-label="Medium" />
          <FieldTrigger placeholder="Choose a preset" aria-label="Placeholder" />
          <FieldTrigger invalid placeholder="Required" aria-label="Invalid" />
          <FieldTrigger disabled value="Locked" aria-label="Disabled" />
        </div>
      ),
    },
    {
      name: "Fit to longest value",
      description: "fitOptions reserves the width of the widest value, so the field does not resize when the choice changes.",
      render: () => (
        <div className="mx-auto flex items-center justify-center gap-3">
          <FieldTrigger className="w-auto" value="Flat" fitOptions={["Flat", "Bass boost", "Vocal"]} aria-label="Preset" />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A 220-character value, a long sentence and the empty state inside w-80: one line, truncated.",
      render: () => (
        <div className="mx-auto flex w-80 max-w-full flex-col gap-3">
          <FieldTrigger value={unbroken} aria-label="Unbroken value" />
          <FieldTrigger size="sm" value={longLabel} aria-label="Long value" />
          <FieldTrigger value="Flat" fitOptions={["Flat", longLabel]} aria-label="Fit options, long list" />
          <FieldTrigger placeholder="Nothing chosen" aria-label="Empty" />
        </div>
      ),
    },
  ],
};
export default entry;
