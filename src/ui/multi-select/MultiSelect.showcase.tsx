import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { MultiSelect } from ".";
import type { MultiSelectOption } from ".";

const fruits: MultiSelectOption[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
  { value: "date", label: "Date" },
  { value: "elderberry", label: "Elderberry" },
  { value: "fig", label: "Fig" },
  { value: "grape", label: "Grape" },
  { value: "honeydew", label: "Honeydew" },
];

function BasicDemo() {
  const [val, setVal] = useState<string[]>(["apple", "cherry"]);
  return (
    <div className="flex flex-col gap-3 max-w-xs mx-auto">
      <MultiSelect
        options={fruits}
        value={val}
        onChange={setVal}
        placeholder="Pick fruits..."
      />
      <p className="text-xs text-muted text-center">Selected: {val.join(", ") || "none"}</p>
    </div>
  );
}

const stressOptions: MultiSelectOption[] = [
  { value: "long", label: "Remastered deluxe anniversary edition with bonus tracks, alternate takes and live recordings from the 1978 tour" },
  { value: "token", label: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" },
  { value: "short", label: "Year" },
];

const entry: ShowcaseEntry = {
  title: "MultiSelect",
  group: "inputs",
  demos: [
    {
      name: "Basic",
      render: () => <BasicDemo />,
    },
    {
      name: "Sizes and invalid",
      description: "size=\"sm\" is 32px high, \"md\" 40px; invalid draws the red edge.",
      render: () => (
        <div className="mx-auto flex w-full max-w-xs flex-col gap-3">
          <MultiSelect size="sm" options={fruits} defaultValue={["apple"]} aria-label="Fruits, small" />
          <MultiSelect options={fruits} defaultValue={["apple"]} aria-label="Fruits" />
          <MultiSelect invalid options={fruits} aria-label="Fruits, required" />
        </div>
      ),
    },
    {
      name: "Boxed search",
      description: "searchVariant=\"boxed\" insets a bordered input in the popup's search row.",
      render: () => (
        <div className="mx-auto w-full max-w-xs">
          <MultiSelect options={fruits} defaultValue={["apple", "fig"]} searchVariant="boxed" placeholder="Pick fruits..." />
        </div>
      ),
    },
    {
      name: "Compact, fixed width",
      description: "popupWidth=\"18rem\", density=\"compact\" and a listHeight expression on a narrower field.",
      render: () => (
        <div className="mx-auto w-full max-w-[16rem]">
          <MultiSelect
            options={fruits}
            defaultValue={["apple"]}
            searchVariant="boxed"
            popupWidth="18rem"
            listHeight="min(26rem, 55dvh)"
            density="compact"
            placeholder="Pick fruits..."
          />
        </div>
      ),
    },
    {
      name: "Uncontrolled",
      description:
        "With no `value` or `onChange`, `defaultValue` seeds the selection and the component keeps it internally. Open it and use ArrowUp/ArrowDown, Home/End, Enter to toggle and Escape to close.",
      render: () => (
        <div className="max-w-xs mx-auto">
          <MultiSelect
            options={fruits}
            defaultValue={["banana", "fig"]}
            placeholder="Pick fruits..."
          />
        </div>
      ),
    },
    {
      name: "Empty",
      render: () => (
        <div className="max-w-xs mx-auto">
          <MultiSelect options={fruits} placeholder="Pick fruits..." />
        </div>
      ),
    },
    {
      name: "Touch focus and align",
      description: "searchFocus=\"fine-pointer\" leaves the keyboard closed on a touch screen; align=\"end\" lines up the right edges.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md justify-end">
          <MultiSelect options={fruits} placeholder="Pick fruits..." searchFocus="fine-pointer" align="end" popupWidth="18rem" className="w-40" />
        </div>
      ),
    },
    {
      name: "Disabled",
      render: () => (
        <div className="max-w-xs mx-auto">
          <MultiSelect options={fruits} value={["banana"]} placeholder="Pick fruits..." disabled />
        </div>
      ),
    },
    {
      name: "Close on scroll",
      description: "closeOnScroll shuts the list with the page; minRows sets when it opens upward.",
      render: () => (
        <div className="mx-auto w-64">
          <MultiSelect
            closeOnScroll
            minRows={3}
            placeholder="Genres"
            options={[
              { value: "jazz", label: "Jazz" },
              { value: "rock", label: "Rock" },
              { value: "ambient", label: "Ambient" },
              { value: "classical", label: "Classical" },
            ]}
          />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A long sentence and a 220-character token truncate inside a 20rem field; an empty option list shows the empty text.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-3">
          <MultiSelect options={stressOptions} defaultValue={["long", "short"]} placeholder="Pick editions..." />
          <MultiSelect options={[]} placeholder="Nothing to pick" emptyText="No editions available" />
        </div>
      ),
    },
  ],
};
export default entry;
