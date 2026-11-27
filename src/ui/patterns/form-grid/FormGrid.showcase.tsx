import type { ShowcaseEntry } from "../../../showcase/types";
import { FormGrid } from ".";
import { FormField } from "../form-field";
import { Input } from "../../input";

const entry: ShowcaseEntry = {
  title: "FormGrid",
  group: "patterns",
  parent: "FormField",
  description: "A two-column label and control grid that inline FormFields join, so every control aligns.",
  demos: [
    {
      name: "Label widths",
      description: "labelWidth sets the label column to 8rem, 9rem or 11rem from the sm breakpoint up.",
      render: () => (
        <div className="flex flex-col gap-8">
          <FormGrid labelWidth="sm">
            <FormField layout="inline" label="Name">
              <Input placeholder="Ada Lovelace" />
            </FormField>
            <FormField layout="inline" label="Email">
              <Input placeholder="ada@example.com" />
            </FormField>
          </FormGrid>
          <FormGrid labelWidth="md">
            <FormField layout="inline" label="Name">
              <Input placeholder="Ada Lovelace" />
            </FormField>
            <FormField layout="inline" label="Email">
              <Input placeholder="ada@example.com" />
            </FormField>
          </FormGrid>
          <FormGrid labelWidth="lg">
            <FormField layout="inline" label="Name">
              <Input placeholder="Ada Lovelace" />
            </FormField>
            <FormField layout="inline" label="Email">
              <Input placeholder="ada@example.com" />
            </FormField>
          </FormGrid>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A 220-character unbroken label wraps inside its column, inside a w-80 container, with an empty grid below.",
      render: () => (
        <div className="flex flex-col items-center gap-6">
          <div className="w-80">
            <FormGrid labelWidth="sm">
              <FormField layout="inline" label="Autoscaling group desired capacity for the primary production region" hint="Wraps inside the column">
                <Input placeholder="12" />
              </FormField>
              <FormField
                layout="inline"
                label="LabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabelLabel"
                error="ErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorErrorError"
              >
                <Input invalid placeholder="Value" />
              </FormField>
            </FormGrid>
          </div>
          <FormGrid />
        </div>
      ),
    },
  ],
};
export default entry;
