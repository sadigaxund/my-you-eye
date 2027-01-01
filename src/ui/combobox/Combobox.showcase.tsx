import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Button } from "../button";
import { FieldTrigger } from "../field-trigger";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from "../dialog";
import { Combobox } from ".";
import { CompactPickerDemo } from "./Combobox.compact.demo";
import { ScrollingPanelDemo } from "./Combobox.scroll.demo";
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

function PresetsDemo() {
  const [mine, setMine] = useState<ComboboxOption[]>([
    { value: "late", label: "Late night" },
    { value: "podcast", label: "Podcast voice" },
    { value: "garage", label: "Garage band" },
  ]);
  const [value, setValue] = useState("flat");
  const remove = (v: string) => setMine((m) => m.filter((o) => o.value !== v));
  const trash = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="size-4"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M5 4.5l.5 8h5l.5-8" /></svg>;
  const yours: ComboboxOption[] = [
    { value: "late", label: "Late night", action: { icon: trash, label: "Delete", onAction: () => remove("late") } },
    { value: "podcast", label: "Podcast voice", action: { icon: trash, label: "Delete", onAction: () => remove("podcast") } },
    { value: "garage", label: "Garage band", action: { icon: trash, label: "Delete", onAction: () => remove("garage") } },
  ].filter((o) => mine.some((m) => m.value === o.value));
  const groups: ComboboxGroup[] = [
    { label: "Yours", options: yours },
    { label: "Built-in", options: [{ value: "flat", label: "Flat" }, { value: "bass", label: "Bass boost" }, { value: "vocal", label: "Vocal" }] },
  ];
  const label = [...yours, ...groups[1].options].find((o) => o.value === value)?.label;
  return (
    <div className="mx-auto flex w-72 flex-col gap-2">
      <Combobox
        groups={groups}
        value={value}
        onChange={setValue}
        searchPlaceholder="Find a preset…"
        trigger={<FieldTrigger value={label} placeholder="Choose a preset" aria-label="Equalizer preset" />}
        popupClassName="w-[var(--radix-popover-trigger-width)]"
      />
      <p className="text-xs text-muted">Hover a preset of yours for its delete button, or press ArrowRight on it and Enter.</p>
    </div>
  );
}

function PickerLookDemo() {
  const [field, setField] = useState("added");
  const label = [...builtIn, ...customTags].find((o) => o.value === field)?.label;
  return (
    <div className="mx-auto w-72">
      <Combobox
        groups={fieldGroups}
        value={field}
        onChange={setField}
        searchVariant="boxed"
        selectedStyle="plain"
        matchTriggerWidth
        searchPlaceholder="Find a field…"
        trigger={<FieldTrigger value={label} placeholder="Choose a field" aria-label="Field" />}
      />
    </div>
  );
}

function TallListDemo() {
  return (
    <div className="mx-auto w-72">
      <Combobox
        groups={[{ label: "Tags", options: customTags.slice(0, 14) }]}
        defaultValue="tag-bpm"
        listHeight="available"
        searchVariant="boxed"
        placeholder="Pick a tag…"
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
      <Combobox fitOptions defaultValue="short" groups={[{ label: "Fields", options: [{ value: "long", label: longLabel }, { value: "short", label: "Year" }] }]} />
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
      name: "Sizes and invalid",
      description: "size and invalid as on SelectTrigger: 32px or 40px, and a red edge.",
      render: () => (
        <div className="mx-auto flex w-full max-w-xs flex-col gap-3">
          <Combobox size="sm" options={fruits} defaultValue="cherry" aria-label="Fruit, small" />
          <Combobox options={fruits} defaultValue="cherry" aria-label="Fruit" />
          <Combobox invalid options={fruits} placeholder="Pick a fruit..." aria-label="Fruit, required" />
        </div>
      ),
    },
    {
      name: "Groups",
      description:
        "Eight fixed fields plus a collapsible group of 25 tags, opened from a Button. Search filters every group; arrows, Enter and Escape work throughout.",
      render: () => <ComboboxGroupsDemo />,
    },
    {
      name: "Groups with actions",
      description: "A per-option action beside the row: deleting does not pick the preset or close the list. FieldTrigger opens it.",
      render: () => <PresetsDemo />,
    },
    {
      name: "Boxed search, plain selection, trigger width",
      description: "searchVariant=\"boxed\", selectedStyle=\"plain\" (accent check, no fill until you point) and matchTriggerWidth on a custom trigger.",
      render: () => <PickerLookDemo />,
    },
    {
      name: "Compact picker",
      description: "popupWidth=\"18rem\", listHeight=\"min(26rem, 55dvh)\", density=\"compact\" and groupSeparator on a custom trigger.",
      render: () => <CompactPickerDemo />,
    },
    {
      name: "List height available",
      description: "listHeight=\"available\" grows the list to the room the viewport leaves instead of stopping at 22rem.",
      render: () => <TallListDemo />,
    },
    {
      name: "In a Dialog",
      description: "Escape closes the open list first, then the dialog.",
      render: () => <ComboboxDialogDemo />,
    },
    {
      name: "Fit to longest option",
      description: "fitOptions keeps the built-in trigger as wide as the widest option label.",
      render: () => (
        <div className="mx-auto flex justify-center">
          <Combobox className="w-auto" options={fruits} defaultValue="date" fitOptions placeholder="Pick a fruit..." />
        </div>
      ),
    },
    {
      name: "Little room and scrolling",
      description: "Opens below, shrinks to the room, and closeOnScroll closes it with the panel.",
      render: () => <ScrollingPanelDemo />,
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
      name: "Touch focus and align",
      description: "searchFocus=\"fine-pointer\": no keyboard on opening on a touch screen. align=\"end\": the popup ends where the trigger ends.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md justify-end">
          <Combobox options={fruits} defaultValue="cherry" searchFocus="fine-pointer" align="end" popupWidth="18rem" trigger={<Button variant="secondary" size="sm">Sort by</Button>} />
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
