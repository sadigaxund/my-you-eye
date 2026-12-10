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

// Phone layout (#166), only below `xl` and only when `controlSize` is set: a two-column grid.
// The label block is `display: contents` so the title, description and control become grid items.
const PHONE_ROW =
  "@max-xl/settings-row:grid @max-xl/settings-row:grid-cols-[minmax(0,1fr)_auto] @max-xl/settings-row:gap-x-panel @max-xl/settings-row:gap-y-0";
const PHONE_LABEL = "@max-xl/settings-row:contents";
const PHONE_TITLE = "@max-xl/settings-row:col-start-1 @max-xl/settings-row:row-start-1 @max-xl/settings-row:min-w-0";
const PHONE_DESC = "@max-xl/settings-row:col-span-2 @max-xl/settings-row:row-start-2 @max-xl/settings-row:mt-tight";
// `descriptionBeside` (short only): the description stays in the name's column, under the name, and the control spans both
// lines at the end, so the description shares its line(s) with the control instead of running full width below.
const PHONE_DESC_BESIDE = "@max-xl/settings-row:col-span-1 @max-xl/settings-row:row-start-2 @max-xl/settings-row:mt-tight";
const PHONE_CONTROL_BESIDE = "@max-xl/settings-row:row-span-2";
/** Width of the control in the phone layout only (`phoneControlWidth`), through `--settings-control-w-phone`. */
export const PHONE_CONTROL_W = "@max-xl/settings-row:w-[var(--settings-control-w-phone)] @max-xl/settings-row:[&>*]:w-full";
const PHONE_CONTROL = {
  short: "@max-xl/settings-row:col-start-2 @max-xl/settings-row:row-start-1 @max-xl/settings-row:self-center",
  wide: "@max-xl/settings-row:col-span-2 @max-xl/settings-row:row-start-3 @max-xl/settings-row:mt-inline",
} as const;

export type SettingsRowAlign = "start" | "center";
export type SettingsControlSize = "short" | "wide";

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
  const wide = controlSize === "wide";
  const beside = descriptionBeside && controlSize === "short";
  return {
    row: cn(
      "flex flex-col gap-inline",
      ROW[bp],
      ALIGN[bp][align],
      JUSTIFY_BETWEEN[bp],
      controlSize && PHONE_ROW,
    ),
    label: cn(
      "flex min-w-0 flex-1 flex-col gap-tight",
      width !== "full" && LABEL[bp],
      controlSize && PHONE_LABEL,
    ),
    title: controlSize && PHONE_TITLE,
    description: controlSize && (beside ? PHONE_DESC_BESIDE : PHONE_DESC),
    control: cn(
      "flex max-w-full shrink-0 items-center justify-start",
      JUSTIFY_END[bp],
      width === "full" && FULL[bp],
      sized && SIZED[bp],
      // Phone + short: keep a sized control's own width beside the name; wide: full line.
      controlSize === "short" && sized && "@max-xl/settings-row:w-[var(--settings-control-w)]",
      (width === "full" || sized) && "[&>*]:w-full",
      controlSize && PHONE_CONTROL[controlSize],
      wide && "@max-xl/settings-row:w-full @max-xl/settings-row:[&>*]:w-full",
      beside && PHONE_CONTROL_BESIDE,
      controlSize && phoneWidth && PHONE_CONTROL_W,
    ),
  };
}
