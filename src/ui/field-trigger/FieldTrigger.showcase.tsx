import type { ShowcaseEntry } from "../../showcase/types";
import { Popover, PopoverTrigger, PopoverContent } from "../popover";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "../select";
import { FieldTrigger } from ".";

const longLabel = "Remastered deluxe anniversary edition with bonus live recordings and previously unreleased studio outtakes";
const unbroken = "x".repeat(220);

const entry: ShowcaseEntry = {
  title: "FieldTrigger",
  group: "inputs",
  description: "A Select trigger's closed look on a plain button, to open Popover or Combobox pickers.",
  demos: [
    {
      name: "Sizes",
      render: () => (
        <div className="mx-auto flex w-72 flex-col gap-3">
          <FieldTrigger size="sm" value="Late night" aria-label="Preset, small" />
          <FieldTrigger size="md" value="Late night" aria-label="Preset, medium" />
        </div>
      ),
    },
    {
      name: "Next to a Select",
      description: "Same height, border, padding and chevron as SelectTrigger, at sm and md.",
      render: () => (
        <div className="mx-auto flex w-72 flex-col gap-3">
          <Select defaultValue="late">
            <SelectTrigger size="sm" aria-label="Select, small"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="late">Late night</SelectItem></SelectContent>
          </Select>
          <FieldTrigger size="sm" value="Late night" aria-label="FieldTrigger, small" />
          <Select defaultValue="late">
            <SelectTrigger aria-label="Select, medium"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="late">Late night</SelectItem></SelectContent>
          </Select>
          <FieldTrigger value="Late night" aria-label="FieldTrigger, medium" />
        </div>
      ),
    },
    {
      name: "States",
      render: () => (
        <div className="mx-auto flex w-72 flex-col gap-3">
          <FieldTrigger placeholder="Choose a preset" aria-label="Placeholder" />
          <FieldTrigger invalid placeholder="Required" aria-label="Invalid" />
          <FieldTrigger disabled value="Locked" aria-label="Disabled" />
        </div>
      ),
    },
    {
      name: "With Popover",
      description: "Use it as the Popover trigger; the popover carries any content.",
      render: () => (
        <div className="mx-auto w-72">
          <Popover>
            <PopoverTrigger asChild>
              <FieldTrigger placeholder="Pick a time range" aria-label="Time range" />
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] text-sm">Last 7 days, last 30 days, custom</PopoverContent>
          </Popover>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A 220-character value, a long sentence and the empty state inside w-80.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-3">
          <FieldTrigger value={unbroken} aria-label="Unbroken value" />
          <FieldTrigger size="sm" value={longLabel} aria-label="Long value" />
          <FieldTrigger aria-label="Empty" />
        </div>
      ),
    },
  ],
};
export default entry;
