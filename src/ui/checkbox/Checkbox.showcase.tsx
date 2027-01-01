import type { ShowcaseEntry } from "../../showcase/types";
import { Checkbox } from ".";

const entry: ShowcaseEntry = {
  title: "Checkbox",
  group: "inputs",
  demos: [
    {
      name: "Sizes",
      render: () => (
        <div className="flex items-center justify-center gap-4">
          <label className="flex items-center gap-2">
            <Checkbox size="sm" /> <span className="text-sm">Small</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox size="md" /> <span className="text-sm">Medium</span>
          </label>
        </div>
      ),
    },
    {
      name: "Shape round",
      description: "shape=\"round\" for a circular tick; square stays the default.",
      render: () => (
        <div className="flex items-center justify-center gap-4">
          <label className="flex items-center gap-2">
            <Checkbox shape="round" size="sm" defaultChecked /> <span className="text-sm">Small</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox shape="round" defaultChecked /> <span className="text-sm">Medium</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox shape="round" /> <span className="text-sm">Unchecked</span>
          </label>
        </div>
      ),
    },
    {
      name: "Some selected",
      description: "checked=\"indeterminate\" draws a dash on the checked ground, in every size and shape.",
      render: () => (
        <div className="flex items-center justify-center gap-4">
          <Checkbox size="sm" checked="indeterminate" aria-label="Some tracks selected, small" />
          <Checkbox checked="indeterminate" aria-label="Some tracks selected" />
          <Checkbox size="sm" shape="round" checked="indeterminate" aria-label="Some albums selected, small" />
          <Checkbox shape="round" checked="indeterminate" aria-label="Some albums selected" />
          <Checkbox defaultChecked="indeterminate" label="Downloads (click to select all)" />
        </div>
      ),
    },
    {
      name: "With label",
      description: "label and labelPosition; a disabled name greys with its checkbox.",
      render: () => (
        <div className="flex flex-col gap-3 items-start w-max mx-auto">
          <Checkbox label="Remember this device" defaultChecked />
          <Checkbox label="Include archived items" labelPosition="start" />
          <Checkbox label="Email me a receipt" disabled />
          <Checkbox label="Required by your organisation" labelPosition="start" disabled defaultChecked />
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="w-80 flex flex-col gap-3 items-start">
          <Checkbox label="I have read the terms of service and the privacy notice, and I accept both of them" />
          <Checkbox label="averyveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryverylongunbrokentoken" disabled />
          <Checkbox aria-label="Without a name" />
        </div>
      ),
    },
    {
      name: "States",
      render: () => (
        <div className="flex flex-col gap-3 items-start w-max mx-auto">
          <label className="flex items-center gap-2">
            <Checkbox defaultChecked /> <span className="text-sm">Checked</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox /> <span className="text-sm">Unchecked</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox disabled /> <span className="text-sm">Disabled</span>
          </label>
          <label className="flex items-center gap-2">
            <Checkbox disabled defaultChecked /> <span className="text-sm">Disabled checked</span>
          </label>
        </div>
      ),
    },
  ],
};
export default entry;
