import { cloneElement, forwardRef, isValidElement, useId } from "react";
import type { MouseEvent, ReactElement, ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { Label } from "../../label";
import { FIELD_NAME_OF_DISABLED } from "../../label/Label.styles";
import { FormFieldHint } from "./FormField.Hint";

export interface FormFieldProps {
  /** Visible label of the control. */
  label: string;
  /** Error message under the control; also marks the control invalid and hides `hint`. */
  error?: string;
  /** Help under the control, linked through `aria-describedby`; may hold a link or other markup. Not shown
   * while there is an `error`. */
  hint?: ReactNode;
  /** "muted" (default) or "warning": warning-coloured text with an icon. The field is not marked invalid. */
  hintTone?: "muted" | "warning";
  /** Icon before the hint. `hintTone="warning"` shows a warning triangle when unset. */
  hintIcon?: ReactNode;
  /** Add a " *" to the label; does not set `required` on the control. */
  required?: boolean;
  /** "stacked" (default): label above control. "inline": from the `sm`
   * breakpoint the field becomes a two-column subgrid row (label | control,
   * hint/error under the control) and must sit inside a `FormGrid` (or any
   * grid defining two columns). Below `sm` it stacks.
   * "inset": no label row; the label (plus " *" when `required`) is passed to
   * the child as `label` + `labelPlacement="inset"`, so the child must be an
   * Input, TagInput or AutocompleteInput. Hint/error still render below. */
  layout?: "stacked" | "inline" | "inset";
  /** Extra classes for the field's wrapper. */
  className?: string;
  /** A single control element, which receives `id` and the ARIA attributes. */
  children: ReactNode;
}

// A label of a picker button (Select, Combobox, MultiSelect, a custom trigger) would click it and so open it; like a
// native <select>'s label it only moves the focus there. Every other control keeps the native behaviour.
function focusCombobox(e: MouseEvent<HTMLLabelElement>) {
  const control = e.currentTarget.ownerDocument.getElementById(e.currentTarget.htmlFor);
  if (!control?.matches("button[role=combobox], button[aria-haspopup]")) return;
  e.preventDefault();
  control.focus();
}

// A11y wiring contract (issue #29): the single control child gets the label's
// id (native <label for> association), aria-describedby pointing at the
// visible hint/error text, aria-invalid + data-invalid when an error is
// shown. The error line is role="alert" so screen readers announce it the
// moment it appears. Native semantics first: ids only where association
// requires them; everything else is plain visible text.
const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  ({ label, error, hint, hintTone = "muted", hintIcon, required, layout = "stacked", className, children, ...props }, ref) => {
    const id = useId();
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;
    const hasHint = hint != null && typeof hint !== "boolean" && hint !== "";
    const describedBy = error ? errorId : hasHint ? hintId : undefined;

    const control = isValidElement(children)
      ? cloneElement(children as ReactElement<Record<string, unknown>>, {
          id,
          ...(layout === "inset" && { label: required ? `${label} *` : label, labelPlacement: "inset" }),
          "aria-describedby": describedBy,
          "aria-invalid": error ? true : undefined,
          "data-invalid": error ? true : undefined,
        })
      : children;

    const inline = layout === "inline";
    const message = (
      <>
        {hasHint && !error && <FormFieldHint id={hintId} tone={hintTone} icon={hintIcon}>{hint}</FormFieldHint>}
        {error && (
          <p id={errorId} role="alert" className="text-xs text-danger">
            {error}
          </p>
        )}
      </>
    );

    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col gap-y-1.5",
          // The label stands above: a slider's touch area starts at its knob, so a button in the label answers (#289).
          layout === "stacked" && "[--slider-touch-above:0px]",
          inline && "max-sm:[--slider-touch-above:0px]",
          inline && "sm:col-span-full sm:grid sm:grid-cols-subgrid sm:items-center",
          className,
        )}
        {...props}
      >
        {/* Label text strategy: wrap-anywhere (long unbroken labels wrap in
            the label column instead of pushing the control). */}
        {layout !== "inset" && (
          <Label htmlFor={id} onClick={focusCombobox} className={cn("min-w-0 wrap-anywhere", FIELD_NAME_OF_DISABLED)}>
            {label}
            {required && <span className="ms-1 text-danger">*</span>}
          </Label>
        )}
        {control}
        {/* Inline: hint + error share ONE element in column 2, row 2 so the
            row stays two columns. */}
        {inline ? (
          (hasHint || error) && <div className="flex min-w-0 flex-col gap-y-1.5 sm:col-start-2 wrap-anywhere">{message}</div>
        ) : (
          message
        )}
      </div>
    );
  },
);
FormField.displayName = "FormField";

export { FormField };
