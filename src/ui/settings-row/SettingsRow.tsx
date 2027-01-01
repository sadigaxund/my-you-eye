import { forwardRef } from "react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Label } from "../label";
import { ROW_NAME_OF_DISABLED } from "../label/Label.styles";
import { useSettingsSection } from "../settings-section/SettingsSection.context";
import { CONTROL_WIDTH_VAR, settingsRowLayout } from "./SettingsRow.styles";
import type { SettingsControlSize, SettingsControlWidth, SettingsRowAlign } from "./SettingsRow.styles";

export type { SettingsControlWidth, SettingsControlSize, SettingsRowAlign } from "./SettingsRow.styles";

/** The original row recipe (stack / single row per `stackAt`), kept for consumers that compose it.
 * `SettingsRow` itself now builds its layout from `SettingsRow.styles.ts`, which adds label-floor
 * wrapping, `align` and the phone layout. */
const settingsRowVariants = cva("flex flex-col gap-inline", {
  variants: {
    stackAt: {
      sm: "@sm/settings-row:flex-row @sm/settings-row:items-start @sm/settings-row:justify-between @sm/settings-row:gap-panel",
      md: "@md/settings-row:flex-row @md/settings-row:items-start @md/settings-row:justify-between @md/settings-row:gap-panel",
    },
  },
  defaultVariants: { stackAt: "sm" },
});

export interface SettingsRowProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Setting name, left column. */
  label: ReactNode;
  /** Longer explanation under the label, left column. */
  description?: ReactNode;
  /** Associates the left column's `<Label>` with the control (a Switch's
   * `id`, say) so the whole label+description column becomes its click
   * target. Radix `Label` renders a native `<label>` — when set, keep the
   * left column's children to phrasing content (plain text/spans), the way
   * this component already does. */
  htmlFor?: string;
  /** Overrides the width the row inherits from its `SettingsSection`
   * (`"auto"` when there is no enclosing section and this is unset). */
  controlWidth?: SettingsControlWidth;
  /** Container-query breakpoint (the row's own width, not the viewport) at
   * which it switches from stacked (label above control) to a single row
   * (label left, control right). `"sm"` (default) or `"md"`. */
  stackAt?: "sm" | "md";
  /** Vertical alignment of the control against the label block in the one-line layout:
   * `"start"` (default) pins it to the name's top, `"center"` centres it on the name + description
   * pair. Inherits the section's `align`. Stacked rows are unaffected. In the phone layout (`controlSize`) it levels the
   * name with a short control; with `descriptionBeside`, the name + description block. */
  align?: SettingsRowAlign;
  /** Phone layout hint. `"auto"` classifies the control by itself: a radio group, slider, textarea or text-like input is
   * wide, anything else (switch, checkbox, number input, button, menu trigger) is short; `data-wide` / `data-short` on
   * the control override, and a row's explicit `"short"` / `"wide"` wins over a section's `"auto"`. Below a row width of 36rem, `"short"` (switch, menu button, number) keeps
   * the control on the name's line at the end with the description wrapping below across the full
   * width; `"wide"` (segmented chooser, slider, text field) puts it on its own full-width line
   * under the description. From 36rem the usual side-by-side layout applies. Unset keeps the
   * `stackAt` behaviour. Inherits the section's `controlSize`. */
  controlSize?: SettingsControlSize;
  /** Phone layout, `controlSize="short"` only: the description stays in the name's column (under the name) and the
   * control sits beside both lines at the end, instead of the description running full width below the control.
   * Default false. */
  descriptionBeside?: boolean;
  /** Control width that applies ONLY in the phone layout (below 36rem, needs `controlSize`): `"xs" | "sm" | "md" | "lg"`
   * (the `controlWidth` steps) or any CSS length. Wins over the row's `controlWidth` there; from 36rem on, `controlWidth`
   * applies as before. The child is stretched to that width. Unset: unchanged. */
  phoneControlWidth?: Exclude<SettingsControlWidth, "auto" | "full"> | (string & {});
  /** The control (Switch, Input, Select, ...). */
  children: ReactNode;
}

const SettingsRow = forwardRef<HTMLDivElement, SettingsRowProps>(
  ({ label, description, htmlFor, controlWidth, stackAt = "sm", align, controlSize, descriptionBeside, phoneControlWidth, className, children, ...props }, ref) => {
    const section = useSettingsSection();
    const resolvedWidth: SettingsControlWidth = controlWidth ?? section?.controlWidth ?? "auto";
    const sizedWidth = resolvedWidth !== "auto" && resolvedWidth !== "full" ? resolvedWidth : undefined;
    const resolvedSize = controlSize ?? section?.controlSize;
    const layout = settingsRowLayout({
      stackAt,
      align: align ?? section?.align ?? "start",
      controlSize: resolvedSize,
      width: resolvedWidth,
      descriptionBeside,
      phoneWidth: phoneControlWidth != null,
    });

    const phoneVar = phoneControlWidth != null ? (phoneControlWidth in CONTROL_WIDTH_VAR ? CONTROL_WIDTH_VAR[phoneControlWidth as keyof typeof CONTROL_WIDTH_VAR] : phoneControlWidth) : undefined;
    const controlStyle = sizedWidth || phoneVar
      ? ({ ...(sizedWidth && { "--settings-control-w": CONTROL_WIDTH_VAR[sizedWidth] }), ...(phoneVar && { "--settings-control-w-phone": phoneVar }) } as CSSProperties)
      : undefined;

    const titleSpan = <span className={cn("min-w-0 wrap-anywhere text-sm font-medium text-fg", ROW_NAME_OF_DISABLED, layout.title)}>{label}</span>;
    const descriptionSpan = description && (
      <span className={cn("min-w-0 wrap-anywhere text-sm font-normal text-muted text-wrap-prose", layout.description)}>{description}</span>
    );

    return (
      <div
        ref={ref}
        className={cn("@container/settings-row py-panel-sm", className)}
        data-control-width={resolvedWidth}
        data-phone={resolvedSize}
        {...props}
      >
        <div className={layout.row}>
          {htmlFor ? (
            <Label htmlFor={htmlFor} className={cn("cursor-pointer leading-normal", layout.label)}>
              {titleSpan}
              {descriptionSpan}
            </Label>
          ) : (
            <div className={layout.label}>
              {titleSpan}
              {descriptionSpan}
            </div>
          )}
          <div className={layout.control} style={controlStyle}>
            {children}
          </div>
        </div>
      </div>
    );
  },
);
SettingsRow.displayName = "SettingsRow";

export { SettingsRow, settingsRowVariants };
