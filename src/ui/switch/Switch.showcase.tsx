import type { ShowcaseEntry } from "../../showcase/types";
import { Card } from "../card";
import { Switch } from ".";

const entry: ShowcaseEntry = {
  title: "Switch",
  group: "inputs",
  demos: [
    {
      name: "Sizes",
      render: () => (
        <div className="flex items-center justify-center gap-4">
          <label className="flex items-center gap-2">
            <Switch size="sm" /> <span className="text-sm">Small</span>
          </label>
          <label className="flex items-center gap-2">
            <Switch size="md" /> <span className="text-sm">Medium</span>
          </label>
        </div>
      ),
    },
    {
      name: "States",
      render: () => (
        <div className="flex flex-col gap-3 items-start w-max mx-auto">
          <label className="flex items-center gap-2">
            <Switch /> <span className="text-sm">Off</span>
          </label>
          <label className="flex items-center gap-2">
            <Switch defaultChecked /> <span className="text-sm">On</span>
          </label>
          <label className="flex items-center gap-2">
            <Switch disabled /> <span className="text-sm">Disabled</span>
          </label>
        </div>
      ),
    },
    {
      name: "With label",
      description: "label and labelPosition; a disabled name greys with its switch.",
      render: () => (
        <div className="flex flex-col gap-3 items-start w-max mx-auto">
          <Switch label="Show hidden files" defaultChecked />
          <Switch label="Sync over mobile data" labelPosition="start" />
          <Switch label="Send crash reports" disabled />
          <Switch label="Share usage data" labelPosition="start" disabled defaultChecked />
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="w-80 flex flex-col gap-3 items-start">
          <Switch label="Keep a local copy of every shared folder, even when the device is offline" />
          <Switch label="averyveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryveryverylongunbrokentoken" labelPosition="start" disabled />
          <Switch aria-label="Without a name" />
        </div>
      ),
    },
    {
      name: "On a surface",
      render: () => (
        <Card className="p-panel">
          <div className="flex flex-col gap-3 items-start w-max mx-auto">
            <label className="flex items-center gap-2">
              <Switch /> <span className="text-sm">Show git status in explorer</span>
            </label>
            <label className="flex items-center gap-2">
              <Switch defaultChecked /> <span className="text-sm">Never expires</span>
            </label>
            <label className="flex items-center gap-2">
              <Switch disabled /> <span className="text-sm">Show title</span>
            </label>
          </div>
        </Card>
      ),
    },
  ],
};
export default entry;
