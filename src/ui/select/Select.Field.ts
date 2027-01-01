import { createContext } from "react";

/** What a field (`FormField`) puts on the control it wraps. */
export interface FieldWiring {
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  "data-invalid"?: boolean;
}

// `Select` is Radix's Root, which has no element: these travel to its own trigger. Every Select provides its
// own (possibly empty) value, so one nested deeper in other content never sees an outer Select's.
export const SelectFieldContext = /* @__PURE__ */ createContext<FieldWiring>({});

/** Only the attributes that are set, so that spreading them never overwrites anything with `undefined`. */
export function wiringProps(wiring: FieldWiring): FieldWiring {
  return Object.fromEntries(Object.entries(wiring).filter(([, v]) => v !== undefined));
}

/** `aria-invalid` as a yes or no, for the red edge. */
export const isAriaInvalid = (value: FieldWiring["aria-invalid"]) => value != null && value !== false && value !== "false";
