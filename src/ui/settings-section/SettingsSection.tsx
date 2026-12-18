import { forwardRef, useId } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { SettingsSectionContext } from "./SettingsSection.context";
import type { SettingsControlSize, SettingsControlWidth, SettingsRowAlign } from "../settings-row/SettingsRow.styles";

export interface SettingsSectionProps extends HTMLAttributes<HTMLElement> {
  /** Section heading; also labels the `<section>` landmark. */
  title: string;
  /** Short blurb under the heading. */
  description?: ReactNode;
  /**
   * One action for the whole section ("Remove all", "Reset to defaults"), at the end of the
   * title row, centred on the title's line. Under a section container narrower than `@md` it
   * wraps below the description instead.
   */
  actions?: ReactNode;
  /** With `actions`: keep the action on the title's line at every width (the title wraps instead), rather than
   *  dropping below the description under `@md`. Default false. */
  actionsInline?: boolean;
  /** Shared default `controlWidth` for every `SettingsRow` inside, so their
   * control columns line up. A row's own `controlWidth` prop overrides this.
   * Default "md". */
  controlWidth?: SettingsControlWidth;
  /** Shared default `align` for every row (a row's own prop wins). Default "start". */
  align?: SettingsRowAlign;
  /** Shared default `controlSize` (phone layout hint: `"short"`, `"wide"` or `"auto"`, which classifies each control by itself) for every row; a row's own prop wins. */
  controlSize?: SettingsControlSize;
  /** `SettingsRow`s, rendered with a rule between each. */
  children: ReactNode;
}

// `@container/settings-section` lets a future row-layout decision react to
// the section's own width (not just the viewport) — mirrors Toolbar's
// `@container/toolbar` wrapper idiom.
const SettingsSection = forwardRef<HTMLElement, SettingsSectionProps>(
  ({ title, description, actions, actionsInline = false, controlWidth = "md", align, controlSize, className, children, ...props }, ref) => {
    const headingId = useId();
    return (
      <section
        ref={ref}
        aria-labelledby={headingId}
        className={cn("@container/settings-section flex flex-col gap-stack", className)}
        {...props}
      >
        {/* With `actions` the header is a grid so the action shares the title's row (DOM order
            keeps it after the description, which is where it lands when the container is narrow). */}
        <div className={cn("flex flex-col gap-tight", actions && !actionsInline && "@md/settings-section:grid @md/settings-section:grid-cols-[minmax(0,1fr)_auto] @md/settings-section:gap-x-stack", actions && actionsInline && "grid grid-cols-[minmax(0,1fr)_auto] gap-x-stack")}>
          <h3 id={headingId} className="min-w-0 wrap-anywhere text-base font-semibold text-fg">
            {title}
          </h3>
          {description && <p className={cn("min-w-0 text-sm text-muted text-wrap-prose @md/settings-section:col-start-1", actionsInline && "col-start-1")}>{description}</p>}
          {actions && (
            <div
              className={cn(
                "flex flex-wrap items-center gap-tight text-base @md/settings-section:col-start-2 @md/settings-section:row-span-2 @md/settings-section:row-start-1 @md/settings-section:h-[1lh] @md/settings-section:flex-nowrap @md/settings-section:self-start",
                actionsInline && "col-start-2 row-span-2 row-start-1 h-[1lh] flex-nowrap self-start",
              )}
            >
              {actions}
            </div>
          )}
        </div>
        <SettingsSectionContext.Provider value={{ controlWidth, align, controlSize }}>
          <div className="flex flex-col divide-y divide-border">{children}</div>
        </SettingsSectionContext.Provider>
      </section>
    );
  },
);
SettingsSection.displayName = "SettingsSection";

export { SettingsSection };
