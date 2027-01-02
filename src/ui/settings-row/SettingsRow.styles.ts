import { cn } from "../../lib/cn";

export type SettingsControlWidth = "auto" | "xs" | "sm" | "md" | "lg" | "full";
export type SettingsRowBreakpoint = "sm" | "md" | "xl";

/** Width of the control's value-slot (`--settings-control-w`), per `controlWidth` step. */
export const CONTROL_WIDTH_VAR = {
  xs: "var(--width-settings-control-xs)",
  sm: "var(--width-settings-control-sm)",
  md: "var(--width-settings-control-md)",
  lg: "var(--width-settings-control-lg)",
} as const;

// Tailwind only emits literal class strings, so every breakpoint spells its classes out. `xl`
// (36rem) is the phone-layout cut-off: a row with `controlSize` switches to the side-by-side layout
// there instead of at `stackAt`.
const ROW = {
  sm: "@sm/settings-row:flex-row @sm/settings-row:flex-wrap @sm/settings-row:gap-x-panel @sm/settings-row:gap-y-inline",
  md: "@md/settings-row:flex-row @md/settings-row:flex-wrap @md/settings-row:gap-x-panel @md/settings-row:gap-y-inline",
  xl: "@xl/settings-row:flex-row @xl/settings-row:flex-wrap @xl/settings-row:gap-x-panel @xl/settings-row:gap-y-inline",
} as const;

const ALIGN = {
  sm: { start: "@sm/settings-row:items-start", center: "@sm/settings-row:items-center" },
  md: { start: "@md/settings-row:items-start", center: "@md/settings-row:items-center" },
  xl: { start: "@xl/settings-row:items-start", center: "@xl/settings-row:items-center" },
} as const;

// Label column: flex-1 with a readable floor, so a control too wide to sit beside it wraps (#155).
// `full` keeps the old equal-halves basis (its control is flex-1 too and never wraps).
const LABEL = {
  sm: "@sm/settings-row:basis-[var(--width-settings-label-min)]",
  md: "@md/settings-row:basis-[var(--width-settings-label-min)]",
  xl: "@xl/settings-row:basis-[var(--width-settings-label-min)]",
} as const;

const JUSTIFY_END = {
  sm: "@sm/settings-row:justify-end",
  md: "@md/settings-row:justify-end",
  xl: "@xl/settings-row:justify-end",
} as const;
const JUSTIFY_BETWEEN = {
  sm: "@sm/settings-row:justify-between",
  md: "@md/settings-row:justify-between",
  xl: "@xl/settings-row:justify-between",
} as const;
const FULL = {
  sm: "w-full @sm/settings-row:flex-1",
  md: "w-full @md/settings-row:flex-1",
  xl: "w-full @xl/settings-row:flex-1",
} as const;
const SIZED = {
  sm: "w-full max-w-full @sm/settings-row:w-[var(--settings-control-w)]",
  md: "w-full max-w-full @md/settings-row:w-[var(--settings-control-w)]",
  xl: "w-full max-w-full @xl/settings-row:w-[var(--settings-control-w)]",
} as const;

// Phone layout (#166, #178), only below `xl` and only when a `controlSize` resolves. A wrapping flex row
// (not a grid) so a short control too wide to sit beside the name wraps UNDER it, at the end, instead of
// squeezing the name below its floor. The label block is `display: contents`, so the title, description and
// control are all items of the one row, ordered title -> control -> description. `phone`, `phone-short` and
// `phone-wide` are custom variants (globals.css) keyed on the row's `data-phone`; for `auto` they classify the
// control by itself. The description's negative offset cancels the row gap, keeping the original `mt-tight`.
const PHONE_ROW = "phone:flex-row phone:flex-wrap phone:gap-x-panel phone:gap-y-inline";
// `align` holds in the phone layout too (#263). Items align per wrapped line: "center" levels the name (or, with
// `descriptionBeside`, the name + description block) with a short control; a description or wide control that
// sits on its own line is not affected.
const PHONE_ALIGN = { start: "phone:items-start", center: "phone:items-center" } as const;
const PHONE_DESC_GAP = "phone:mt-[calc(var(--spacing-tight)-var(--spacing-inline))]";
const PHONE_LABEL = "phone:contents";
const PHONE_TITLE = "phone:order-1 phone:min-w-0 phone-short:flex-[1_1_var(--width-settings-label-min-phone)] phone-wide:basis-full";
const PHONE_DESC = `phone:order-3 phone-wide:order-2 phone:basis-full ${PHONE_DESC_GAP}`;
// `descriptionBeside` (short only): the label stays one block (name + description) and the control sits beside both lines.
const PHONE_LABEL_BESIDE = "phone-short:order-1 phone-short:flex-[1_1_var(--width-settings-label-min-phone)] phone-wide:contents";
const PHONE_TITLE_BESIDE = "phone-wide:order-1 phone-wide:min-w-0 phone-wide:basis-full";
const PHONE_DESC_BESIDE = "phone-wide:order-2 phone-wide:basis-full phone-wide:mt-[calc(var(--spacing-tight)-var(--spacing-inline))]";
/** Width of the control in the phone layout only (`phoneControlWidth`), through `--settings-control-w-phone`. */
export const PHONE_CONTROL_W = "phone:w-[var(--settings-control-w-phone)] phone:[&>*]:w-full";
const PHONE_CONTROL = "phone-wide:[--slider-touch-above:0px] phone-short:order-2 phone-short:ms-auto phone-short:self-center phone-wide:order-3";
// A wide control takes the whole line unless `phoneControlWidth` sizes it.
const PHONE_CONTROL_FILL = "phone-wide:basis-full phone-wide:w-full phone-wide:[&>*]:w-full";
// `auto` only: a wide radio group fills the line (cells `flex: 1 1 auto`).
const PHONE_AUTO_WIDE_GROUP = "phone-wide:[&_[role=radiogroup]]:flex phone-wide:[&_[role=radiogroup]]:w-full phone-wide:[&_[role=radiogroup]>*]:flex-auto";

export type SettingsRowAlign = "start" | "center";
export type SettingsControlSize = "short" | "wide" | "auto";

interface Layout {
  stackAt: "sm" | "md";
  align: SettingsRowAlign;
  controlSize?: SettingsControlSize;
  width: SettingsControlWidth;
  descriptionBeside?: boolean;
  phoneWidth?: boolean;
}

export function settingsRowLayout({ stackAt, align, controlSize, width, descriptionBeside, phoneWidth }: Layout) {
  const bp: SettingsRowBreakpoint = controlSize ? "xl" : stackAt;
  const sized = width !== "auto" && width !== "full";
  // `auto` puts the description beside a short control by default (`descriptionBeside={false}` opts out).
  const beside = (descriptionBeside ?? controlSize === "auto") && controlSize !== "wide";
  return {
    row: cn(
      "flex flex-col gap-inline",
      ROW[bp],
      ALIGN[bp][align],
      JUSTIFY_BETWEEN[bp],
      controlSize && PHONE_ROW,
      controlSize && PHONE_ALIGN[align],
    ),
    label: cn(
      "flex min-w-0 flex-1 flex-col gap-tight",
      width !== "full" && LABEL[bp],
      controlSize && (beside ? PHONE_LABEL_BESIDE : PHONE_LABEL),
    ),
    title: controlSize && (beside ? PHONE_TITLE_BESIDE : PHONE_TITLE),
    description: controlSize && (beside ? PHONE_DESC_BESIDE : PHONE_DESC),
    control: cn(
      "flex max-w-full shrink-0 items-center justify-start",
      JUSTIFY_END[bp],
      width === "full" && FULL[bp],
      sized && SIZED[bp],
      // Phone + short: keep a sized control's own width beside the name.
      controlSize && sized && "phone-short:w-[var(--settings-control-w)]",
      (width === "full" || sized) && "[&>*]:w-full",
      controlSize && PHONE_CONTROL,
      controlSize === "auto" && PHONE_AUTO_WIDE_GROUP,
      controlSize && (phoneWidth ? PHONE_CONTROL_W : PHONE_CONTROL_FILL),
    ),
  };
}
