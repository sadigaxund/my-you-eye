import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Spinner } from "../spinner";
import { StatusDot } from "../status-dot";
import type { StatusDotProps } from "../status-dot";
import { stackLabels, trimLabel } from "./Button.label";
import { progressProps } from "./Button.progress";

// The 20px micro icon-only tier (#17), shared by `icon-xs` and its deprecated alias `xs` (#222).
const ICON_XS = "size-5 p-0 [--button-icon:var(--icon-size-xs)]";

const buttonVariants = cva(
  // Focus ring: ring-inset consistently (see AGENTS.md §Step-B / TODO.md A5
  // "focus rings: some components use ring-inset, some don't" — this batch
  // standardizes on ring-inset for the components it touches, since an inset
  // ring never gets clipped by an ancestor's overflow-hidden, unlike an
  // outside ring). Transition timing is explicit token duration/ease rather
  // than Tailwind's un-tokenized `transition-colors` default.
  // One line (#268): the height is fixed. `max-w-full` lets a button wider than its container shrink
  // and cut its label; in a row it otherwise keeps its whole label. For several lines pass
  // `whitespace-normal` with a height (`h-auto py-2`).
  "button-icons relative inline-flex max-w-full items-center justify-center gap-inline whitespace-nowrap font-medium transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "backdrop-blur-ui bg-primary text-primary-fg hover:bg-primary/90",
        secondary: "backdrop-blur-ui bg-secondary text-secondary-fg hover:bg-secondary/80",
        // Quiet variants frost only while they draw a background (#131): a permanent blur
        // shows as a dark square on a tinted surface.
        ghost: "text-fg hover:bg-secondary hover:backdrop-blur-ui data-[pressed]:backdrop-blur-ui",
        // Ghost with a quieter hover/focus tint: fg at ~10% (--color-fg-soft).
        "ghost-soft": "text-fg hover:bg-fg-soft focus-visible:bg-fg-soft hover:backdrop-blur-ui focus-visible:backdrop-blur-ui data-[pressed]:backdrop-blur-ui",
        // Quiet destructive (#140): red text/icon, transparent at rest, danger-tinted hover.
        // --color-danger-text is a text-legible red per theme (the fill red fails AA on dark).
        "ghost-danger": "text-danger-text hover:bg-danger/15 hover:backdrop-blur-ui data-[pressed]:backdrop-blur-ui",
        // "Add another" slot (#141): dashed edge, muted text, secondary fill on hover. The border
        // sits inside the fixed h-* of the size tier, so heights match every other variant.
        dashed: "border border-dashed border-border text-muted hover:bg-secondary hover:text-secondary-fg hover:backdrop-blur-ui data-[pressed]:backdrop-blur-ui",
        // Add-row (list footer "+ Add ..."): same dashed edge, quiet surface-hover fill, no blur and a
        // plain outline focus (no inset ring). Pair with size="row" for the 32px text-sm row height.
        "dashed-row": "border border-dashed border-border text-muted hover:bg-surface-hover hover:text-fg focus-visible:ring-0",
        danger: "backdrop-blur-ui bg-danger text-danger-fg hover:bg-danger/90",
      },
      // Text tiers: compact 24px, sm 32px, md 40px, lg 48px.
      // Icon-only tiers (square, no label): icon-xs 20px, icon-sm 24px, icon 32px,
      // icon-lg 48px. `xs` is the deprecated alias of icon-xs; its name reads like a
      // text size, so never put a label in it. `compact` is the small text tier (#89): it
      // fits inside an `sm` Input (h-8) with a 4px inset.
      size: {
        // sm/md get an invisible 44px hit area on coarse pointers (`touch-target`).
        // icon-sm and icon-xs deliberately do NOT: they are dense-toolbar tiers where an
        // expanded hit area would overlap neighbouring controls.
        compact: "h-6 px-2 text-xs touch-target",
        sm: "h-8 px-3 text-xs touch-target",
        // 32px like sm but text-sm: list rows and add-row footers.
        row: "h-8 px-3 text-sm touch-target",
        md: "h-10 px-4 text-sm touch-target",
        lg: "h-12 px-6 text-base [--button-icon:var(--icon-size-lg)]",
        // Compact icon-only control (no text label) — for inline, dense
        // contexts like a table-cell audio player's play/pause toggle,
        // where the text-sized "sm" button's horizontal padding reads as
        // too wide around a single glyph.
        "icon-sm": "size-control p-0",
        // Micro icon-only tier (#17): sidebar-header rows of New/Refresh/
        // Collapse icons at 16–22px, below icon-sm. Composes with Tooltip
        // like any Button (consumers label these via the tooltip).
        "icon-xs": ICON_XS,
        xs: ICON_XS,
        // Icon-only 32px square: matches sm controls (Input sm, SegmentedControl md).
        icon: "size-8 p-0 touch-target",
        // Icon-only 48px square (primary transport / play buttons).
        "icon-lg": "size-12 p-0 [--button-icon:var(--icon-size-lg)]",
      },
      shape: {
        default: "rounded-ui",
        round: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      shape: "default",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** 44px press area on touch for the small icon sizes (`icon-sm`, `icon-xs`), which have none; the look stays.
   *  Leave it off where controls stand closer than that. Other sizes have the area already. */
  touch?: boolean;
  /** Text sizes are `compact`, `sm`, `row`, `md` (default) and `lg`; icon-only sizes are `icon-xs` (20px; `xs` is a deprecated alias of `icon-xs`, for a text use `compact`), `icon-sm`, `icon` and `icon-lg`. */
  size?: VariantProps<typeof buttonVariants>["size"];
  /** Show a spinner over the hidden content and disable the button; default false. */
  loading?: boolean;
  /**
   * Makes the button an independent on/off toggle. When defined (true OR
   * false) the button always carries `aria-pressed`, sets `data-pressed` while
   * on, and renders `pressedVariant` instead of `variant`. Leave undefined for
   * an ordinary button.
   */
  pressed?: boolean;
  /** Called after `onClick` (unless it called `preventDefault`) with the next pressed value. */
  onPressedChange?: (pressed: boolean) => void;
  /** Variant used while pressed. Default "secondary". */
  pressedVariant?: ButtonProps["variant"];
  /** Leading icon. With `iconPlacement="inline"` it sits before the label like any child icon. */
  icon?: ReactNode;
  /**
   * Where the leading `icon` goes. "inline" (default): icon and label are centred together.
   * "edge": the icon is pinned to the start padding edge and the label is centred on the
   * whole button, so equal-width buttons share one label centre line. The label stays
   * centred while it fits, then slides toward the free side, and only then truncates (it never
   * runs under the icon); only the icon side reserves room. Sized
   * from `--button-icon`; an icon with its own size class wider than that is not accounted for.
   */
  iconPlacement?: "inline" | "edge";
  /** Set `false` to drop the backdrop blur primary, secondary and danger draw at rest, for use on
   *  glass or tinted surfaces where the blur shows as a dark square. Default `true` (unchanged). */
  blur?: boolean;
  /**
   * A corner mark for icon buttons ("something is here": unread items, an update): `true` is an `xs`
   * `info` (primary) StatusDot, a StatusDot variant name picks its tone, any other node is placed as
   * given. It sits 2px in from the top end corner, `aria-hidden` and `pointer-events-none`, outside
   * the label/loading layer, so it never changes the button's size or label trimming. The button's own
   * label must carry the meaning. Without it the DOM is unchanged.
   */
  indicator?: boolean | NonNullable<StatusDotProps["variant"]> | ReactNode;
  /**
   * How far an action is, 0 to 100 (clamped), drawn in the button's own ground from the start edge:
   * on `primary` and `danger` the part not done is shaded away from the label colour, so it stays
   * readable (`--button-progress-rest`, `--button-progress-cover`); on `secondary` and the quiet
   * variants the done part is tinted (`--button-progress-tint`).
   * Sets `aria-busy`. It does not disable the button (an upload button may cancel): pass `disabled` or
   * `aria-disabled` yourself. Label changes are not announced; no live region is added. With `loading`
   * the spinner replaces the content and the fill stays.
   */
  progress?: number;
  /**
   * The other labels this button will show ("Saving 100%", "Saved"): its width is the widest one's
   * from the start. They are invisible and `aria-hidden`; the name is the shown label only. `icon` is
   * counted with each, icons written among the children are not (repeat them in the entry).
   */
  reserveLabels?: readonly ReactNode[];
}

// Start offset of the pinned icon = that size tier's horizontal padding (logical, so RTL mirrors).
const EDGE_INSET: Record<string, string> = {
  compact: "start-2",
  sm: "start-3",
  row: "start-3",
  md: "start-4",
  lg: "start-6",
};

const DOT_TONES = { neutral: 1, success: 1, warning: 1, danger: 1, info: 1 };

// Pressed must differ from unpressed by more than hue: a brand-coloured label
// plus an inset 1px primary edge (box-shadow, so no layout shift). Only on the
// quiet variants — on primary/danger the fill is already the loud cue and
// text-primary would vanish into it.
const PRESSED_CUE =
  "text-primary shadow-[inset_0_0_0_1px_var(--color-primary)]";

// Dev-only (#222): an icon size is a fixed square, so a text child spills out of it. Both are
// referenced only inside an `import.meta.env?.DEV` branch, so production builds drop them.
let warnedIconText = false;
const hasText = (n: ReactNode): boolean =>
  Array.isArray(n) ? n.some(hasText) : typeof n === "number" || (typeof n === "string" && n.trim() !== "");

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, shape, loading, disabled, children, pressed, onPressedChange, pressedVariant = "secondary", onClick, icon, iconPlacement = "inline", blur = true, indicator, progress, reserveLabels, style, touch, ...props },
    ref,
  ) => {
    if (import.meta.env?.DEV && !warnedIconText && (size === "xs" || size?.startsWith("icon")) && hasText(children)) {
      warnedIconText = true;
      console.warn(`Button: size="${size}" is icon-only, but it has a text child. For a text use size="compact" (or "sm"); for a symbol, pass an icon element and an aria-label.`);
    }
    const isToggle = pressed !== undefined;
    const resolved = isToggle && pressed ? pressedVariant : variant;
    const quiet = resolved === "secondary" || resolved === "ghost" || resolved === "ghost-soft";
    const fill = progressProps(progress, resolved, style);
    const reserved = reserveLabels?.length ? reserveLabels : null;
    const inline = (label: ReactNode) => (
      <>
        {icon}
        {trimLabel(label)}
      </>
    );
    return (
      <button
        ref={ref}
        aria-busy={loading || progress !== undefined || undefined}
        aria-pressed={isToggle ? pressed : undefined}
        data-pressed={isToggle && pressed ? "" : undefined}
        className={cn(
          buttonVariants({ variant: resolved, size, shape }),
          isToggle && pressed && quiet && PRESSED_CUE,
          !blur && "backdrop-blur-none",
          touch && "touch-target",
          fill.className,
          className,
        )}
        style={fill.style}
        disabled={disabled || loading}
        onClick={
          isToggle
            ? (e) => {
                onClick?.(e);
                if (!e.defaultPrevented) onPressedChange?.(!pressed);
              }
            : onClick
        }
        {...props}
      >
        {/* While loading the content stays in the layout but invisible (the
            button never changes size) and one spinner is centred over it.
            `contents` keeps the children real flex items, so the layout is
            identical to rendering them directly. The spinner is hidden from
            the a11y tree (no second "Loading" name); aria-busy carries state. */}
        <span className={cn("contents", loading && "invisible")}>
          {icon != null && iconPlacement === "edge" ? (
            <>
              <span className={cn("absolute inset-y-0 flex items-center", EDGE_INSET[size ?? "md"] ?? "start-4")}>{icon}</span>
              {/* Label slot (#132): a 3-track grid [>= icon reserve | label | rest]. The label is
                  centred on the whole button while there is room; past that it slides toward the
                  free end, and only then truncates. The empty end spacer restores the old
                  symmetric intrinsic width for auto-width buttons without reserving any room. */}
              <span className="grid min-w-0 flex-1 grid-cols-[minmax(var(--edge),1fr)_minmax(0,max-content)_minmax(0,1fr)] [--edge:calc(var(--button-icon,var(--icon-size-md))+var(--spacing-inline))]">
                {reserved ? (
                  stackLabels(children, reserved, (label) => label, "truncate text-center text-trim-cap", "col-start-2")
                ) : (
                  <span className="col-start-2 min-w-0 truncate text-trim-cap" title={typeof children === "string" ? children : undefined}>
                    {children}
                  </span>
                )}
                <span aria-hidden="true" className="col-start-3 w-[var(--edge)]" />
              </span>
            </>
          ) : reserved ? (
            stackLabels(children, reserved, inline, "flex items-center justify-center gap-inline")
          ) : (
            inline(children)
          )}
        </span>
        {indicator != null && indicator !== false && (
          <span aria-hidden="true" className="pointer-events-none absolute end-0.5 top-0.5 flex">
            {indicator === true || typeof indicator === "string" && indicator in DOT_TONES
              ? <StatusDot size="xs" variant={indicator === true ? "info" : (indicator as StatusDotProps["variant"])} />
              : indicator}
          </span>
        )}
        {loading && (
          <Spinner
            role={undefined}
            aria-label={undefined}
            aria-hidden="true"
            className="absolute inset-0 m-auto size-[var(--button-icon,var(--icon-size-md))]"
          />
        )}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
