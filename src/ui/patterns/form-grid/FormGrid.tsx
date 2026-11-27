import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes } from "react";
import { cn } from "../../../lib/cn";

const LABEL_WIDTH = {
  sm: "var(--width-form-grid-label-sm)",
  md: "var(--width-form-grid-label-md)",
  lg: "var(--width-form-grid-label-lg)",
} as const;

export interface FormGridProps extends HTMLAttributes<HTMLDivElement> {
  /** Label column width from the `sm` breakpoint up. Default "md". */
  labelWidth?: "sm" | "md" | "lg";
}

/**
 * Two-column grid (`label | control`) that `FormField layout="inline"` rows
 * join as subgrids, so every control shares one left edge. Below `sm` it is a
 * single column and the fields stack. It renders a `<div>`; to get fieldset
 * semantics wrap it at the call site (`<fieldset><legend/>…<FormGrid/></fieldset>`).
 */
const FormGrid = forwardRef<HTMLDivElement, FormGridProps>(
  ({ className, labelWidth = "md", style, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "grid min-w-0 grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-[var(--form-grid-label-w)_minmax(0,1fr)]",
        className,
      )}
      style={{ "--form-grid-label-w": LABEL_WIDTH[labelWidth], ...style } as CSSProperties}
      {...props}
    />
  ),
);
FormGrid.displayName = "FormGrid";

export { FormGrid };
