import { cloneElement, forwardRef, isValidElement, useId } from "react";
import type { ReactElement, ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { Label } from "../../label";
import { FIELD_NAME_OF_DISABLED } from "../../label/Label.styles";

export interface FormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  /** "stacked" (default): label above control. "inline": from the `sm`
   * breakpoint the field becomes a two-column subgrid row (label | control,
   * hint/error under the control) and must sit inside a `FormGrid` (or any
   * grid defining two columns). Below `sm` it stacks.
   * "inset": no label row; the label (plus " *" when `required`) is passed to
   * the child as `label` + `labelPlacement="inset"`, so the child must be an
   * Input, TagInput or AutocompleteInput. Hint/error still render below. */
  layout?: "stacked" | "inline" | "inset";
  className?: string;
  children: ReactNode;
}

// A11y wiring contract (issue #29): the single control child gets the label's
// id (native <label for> association), aria-describedby pointing at the
// visible hint/error text, aria-invalid + data-invalid when an error is
// shown. The error line is role="alert" so screen readers announce it the
// moment it appears. Native semantics first: ids only where association
// requires them; everything else is plain visible text.
const FormField = forwardRef<HTMLDivElement, FormFieldProps>(
  ({ label, error, hint, required, layout = "stacked", className, children, ...props }, ref) => {
    const id = useId();
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;
    const describedBy = error ? errorId : hint ? hintId : undefined;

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
        {hint && !error && (
          <p id={hintId} className="text-xs text-muted">
            {hint}
          </p>
        )}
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
          inline && "sm:col-span-full sm:grid sm:grid-cols-subgrid sm:items-center",
          className,
        )}
        {...props}
      >
        {/* Label text strategy: wrap-anywhere (long unbroken labels wrap in
            the label column instead of pushing the control). */}
        {layout !== "inset" && (
          <Label htmlFor={id} className={cn("min-w-0 wrap-anywhere", FIELD_NAME_OF_DISABLED)}>
            {label}
            {required && <span className="ml-1 text-danger">*</span>}
          </Label>
        )}
        {control}
        {/* Inline: hint + error share ONE element in column 2, row 2 so the
            row stays two columns. */}
        {inline ? (
          (hint || error) && <div className="flex min-w-0 flex-col gap-y-1.5 sm:col-start-2 wrap-anywhere">{message}</div>
        ) : (
          message
        )}
      </div>
    );
  },
);
FormField.displayName = "FormField";

export { FormField };
