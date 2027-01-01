import type { ShowcaseEntry } from "../../showcase/types";
import { RadioGroup, RadioGroupItem } from ".";

const entry: ShowcaseEntry = {
  title: "RadioGroup",
  group: "inputs",
  demos: [
    {
      name: "With label",
      description: "RadioGroupItem takes label and labelPosition; disabled names grey too.",
      render: () => (
        <RadioGroup defaultValue="weekly" aria-label="Digest" className="w-max mx-auto">
          <RadioGroupItem value="daily" label="Every day" />
          <RadioGroupItem value="weekly" label="Every week" />
          <RadioGroupItem value="monthly" label="Every month" labelPosition="start" />
          <RadioGroupItem value="never" label="Never (set by your administrator)" disabled />
        </RadioGroup>
      ),
    },
    {
      name: "Default",
      render: () => (
        <div className="max-w-max mx-auto">
        <RadioGroup defaultValue="a">
          <label className="flex items-center gap-2">
            <RadioGroupItem value="a" /> <span className="text-sm">Option A</span>
          </label>
          <label className="flex items-center gap-2">
            <RadioGroupItem value="b" /> <span className="text-sm">Option B</span>
          </label>
          <label className="flex items-center gap-2">
            <RadioGroupItem value="c" disabled /> <span className="text-sm">Option C (disabled)</span>
          </label>
        </RadioGroup>
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <RadioGroup defaultValue="a" aria-label="Stress" className="w-80">
          <RadioGroupItem value="a" label="Keep a local copy of every shared folder, even when the device is offline" />
          <RadioGroupItem value="b" label="averyveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryverylongunbrokentoken" disabled />
        </RadioGroup>
      ),
    },
  ],
};
export default entry;
