import type { ReactNode } from "react";
import { Label } from "./Label";

export interface ControlLabelProps {
  /** Visible name of the control; also its accessible name. Renders a `<label>` around name and control. */
  label?: ReactNode;
  /** Side of the control the name stands on. Default "end". */
  labelPosition?: "start" | "end";
}

/** The `label` prop of Switch, Checkbox and RadioGroupItem: one `<label>` around control and name, so a press on
 * either works and both grey together when disabled (Label.styles.ts). Without `label` the control is returned
 * as it is. The name wraps anywhere. */
export function withControlLabel(control: ReactNode, label: ReactNode, position: ControlLabelProps["labelPosition"] = "end") {
  if (label == null || label === false || label === "") return control;
  const text = <span className="min-w-0 wrap-anywhere">{label}</span>;
  return (
    <Label className="inline-flex w-fit min-w-0 max-w-full cursor-pointer items-center gap-inline leading-normal [&>button]:shrink-0">
      {position === "start" && text}
      {control}
      {position === "end" && text}
    </Label>
  );
}
