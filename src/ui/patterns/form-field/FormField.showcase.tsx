import type { ShowcaseEntry } from "../../../showcase/types";
import { FormField } from ".";
import { Input } from "../../input";
import { FormGrid } from "../form-grid";
import { InsetGridDemo } from "./FormField.InsetDemo";

const entry: ShowcaseEntry = {
  title: "FormField",
  group: "patterns",
  parent: "FormField",
  demos: [
    {
      name: "Default",
      render: () => (
        <div className="flex justify-center">
          <div className="max-w-xs">
            <FormField label="Email">
              <Input placeholder="you@example.com" />
            </FormField>
          </div>
        </div>
      ),
    },
    {
      name: "With hint",
      render: () => (
        <div className="flex justify-center">
          <div className="max-w-xs">
            <FormField label="Password" hint="At least 8 characters">
              <Input type="password" />
            </FormField>
          </div>
        </div>
      ),
    },
    {
      name: "Required with error",
      render: () => (
        <div className="flex justify-center">
          <div className="max-w-xs">
            <FormField label="Full name" required error="Name is required">
              <Input invalid placeholder="Enter your name" />
            </FormField>
          </div>
        </div>
      ),
    },
    {
      name: "Inline layout",
      description: "layout=\"inline\" inside a FormGrid aligns every control on one left edge; hint and error sit under the control.",
      render: () => (
        <FormGrid>
          <FormField layout="inline" label="Name">
            <Input placeholder="Ada Lovelace" />
          </FormField>
          <FormField layout="inline" label="Email address" hint="We only use it for receipts">
            <Input placeholder="ada@example.com" />
          </FormField>
          <FormField layout="inline" label="Display name for the public profile" required error="Name is required">
            <Input invalid placeholder="Enter a name" />
          </FormField>
          <FormField layout="inline" label="Role">
            <Input variant="filled" placeholder="Engineer" />
          </FormField>
        </FormGrid>
      ),
    },
    {
      name: "Inset layout",
      description: "layout=\"inset\" folds the label into the field; Input, TagInput and AutocompleteInput share one height.",
      render: () => <InsetGridDemo />,
    },
    {
      name: "Stress",
      description: "Long labels and messages inside a w-80 container, stacked and inline.",
      render: () => (
        <div className="flex flex-wrap justify-center gap-8">
          <div className="w-80">
            <FormField
              label="LabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabel"
              hint="A hint that goes on and on about what the field expects from the person filling it in"
            >
              <Input placeholder="Value" />
            </FormField>
          </div>
          <div className="w-80">
            <FormField layout="inset" label="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" hint="Hint under an inset field">
              <Input placeholder="Value" />
            </FormField>
          </div>
          <div className="w-80">
            <FormGrid labelWidth="sm">
              <FormField layout="inline" label="Autoscaling group desired capacity for the primary region" error="Must be between 1 and 64 instances for this region">
                <Input invalid placeholder="12" />
              </FormField>
            </FormGrid>
          </div>
        </div>
      ),
    },
  ],
};
export default entry;
