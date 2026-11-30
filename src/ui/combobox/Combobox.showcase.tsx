import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Button } from "../button";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from "../dialog";
import { Combobox } from ".";
import type { ComboboxGroup, ComboboxOption } from ".";

const fruits: ComboboxOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
  { value: "honeydew", label: "Honeydew" },
];

const builtIn: ComboboxOption[] = [
  { value: "title", label: "Title" },
  { value: "artist", label: "Artist" },
  { value: "album", label: "Album" },
  { value: "year", label: "Year" },
  { value: "duration", label: "Duration" },
  { value: "added", label: "Date added" },
  { value: "genre", label: "Genre" },
  { value: "composer", label: "Composer" },
];

const customTags: ComboboxOption[] = [
  { value: "tag-mood", label: "Mood" },
  { value: "tag-energy", label: "Energy" },
  { value: "tag-bpm", label: "BPM" },
  { value: "tag-key", label: "Musical key" },
  { value: "tag-instrumentation", label: "Instrumentation" },
  { value: "tag-language", label: "Language" },
  { value: "tag-label", label: "Record label" },
  { value: "tag-producer", label: "Producer" },
  { value: "tag-mixer", label: "Mixer" },
  { value: "tag-mastering", label: "Mastering engineer" },
  { value: "tag-recorded", label: "Recorded at" },
  { value: "tag-rating", label: "Personal rating" },
  { value: "tag-source", label: "Source" },
  { value: "tag-bitrate", label: "Bitrate" },
  { value: "tag-isrc", label: "ISRC" },
  { value: "tag-catalog", label: "Catalogue number" },
  { value: "tag-edition", label: "Edition" },
  { value: "tag-live", label: "Live venue" },
  { value: "tag-inspiration", label: "Inspiration" },
  { value: "tag-instrumental", label: "Instrumental version" },
  { value: "tag-remixer", label: "Remixer" },
  { value: "tag-workout", label: "Workout playlist" },
  { value: "tag-commute", label: "Commute playlist" },
  { value: "tag-insomnia", label: "Insomnia mix" },
  { value: "tag-install", label: "Installation art" },
];

const fieldGroups: ComboboxGroup[] = [
  { options: builtIn },
  { label: "Custom tags", options: customTags, collapsible: true },
];

function ComboboxGroupsDemo() {
  const [field, setField] = useState("added");
  const label = [...builtIn, ...customTags].find((o) => o.value === field)?.label;
  return (
    <div className="flex justify-center">
      <Combobox
        groups={fieldGroups}
        value={field}
        onChange={setField}
        searchPlaceholder="Find a field…"
        emptyText="No matches"
        trigger={<Button variant="secondary">⇅ {label}</Button>}
      />
    </div>
  );
}

const longLabel = "Remastered deluxe anniversary edition with bonus live recordings and previously unreleased studio outtakes";
const unbroken = "x".repeat(220);

function ComboboxStressDemo() {
  return (
    <div className="mx-auto w-80 space-y-3">
      <Combobox
        defaultValue="long"
        searchPlaceholder="Find a field…"
        emptyText="No matches"
        groups={[
          { label: "Fields", options: [{ value: "long", label: longLabel }, { value: "unbroken", label: unbroken }, { value: "short", label: "Year" }] },
          { label: "Nothing here", options: [] },
          { label: "Custom tags", collapsible: true, options: [{ value: "t1", label: unbroken }, { value: "t2", label: "Mood" }] },
        ]}
      />
      <Combobox groups={[]} placeholder="Zero state: no options" emptyText="No matches" />
    </div>
  );
}

function ComboboxBasicDemo() {
  const [val, setVal] = useState("");
  return (
    <div className="flex flex-col gap-3 mx-auto w-full max-w-xs">
      <Combobox
        options={fruits}
        value={val}
        onChange={setVal}
        placeholder="Pick a fruit..."
      />
      <p className="text-xs text-muted">Selected: {val || "none"}</p>
    </div>
  );
}

function ComboboxDialogDemo() {
  const [val, setVal] = useState("");
  return (
    <Dialog>
      <div className="flex justify-center">
        <DialogTrigger asChild><Button variant="secondary">Batch edit</Button></DialogTrigger>
      </div>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Batch edit</DialogTitle>
        </DialogHeader>
        <Combobox options={fruits} value={val} onChange={setVal} placeholder="Pick a fruit..." />
      </DialogContent>
    </Dialog>
  );
}

const entry: ShowcaseEntry = {
  title: "Combobox",
  group: "inputs",
  demos: [
    {
      name: "Basic",
      render: () => <ComboboxBasicDemo />,
    },
    {
      name: "Groups",
      description:
        "Eight fixed fields plus a collapsible group of 25 tags, opened from a Button. Search filters every group; arrows, Enter and Escape work throughout.",
      render: () => <ComboboxGroupsDemo />,
    },
    {
      name: "In a Dialog",
      description: "Escape closes the open list first, then the dialog.",
      render: () => <ComboboxDialogDemo />,
    },
    {
      name: "Stress",
      description: "A 220-character option, a long sentence, an empty group and the zero state inside w-80.",
      render: () => <ComboboxStressDemo />,
    },
    {
      name: "Uncontrolled",
      description:
        "With no `value` or `onChange`, `defaultValue` seeds the selection and the component keeps it internally. Open it and use ArrowUp/ArrowDown, Home/End, Enter and Escape.",
      render: () => (
        <div className="mx-auto w-full max-w-xs">
          <Combobox
            options={fruits}
            defaultValue="cherry"
            placeholder="Pick a fruit..."
          />
        </div>
      ),
    },
    {
      name: "Disabled",
      render: () => (
        <div className="mx-auto w-full max-w-xs">
          <Combobox
            options={fruits}
            placeholder="Disabled combobox"
            disabled
          />
        </div>
      ),
    },
  ],
};
export default entry;
