import { createContext, forwardRef, useContext, useEffect, useId, useRef, useState } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { useStepperContext } from "./Stepper";

interface StepperPanelContextValue {
  titleId: string;
  /** Whether the title mounting right now should steal focus — mirrors the
   * root's changeCount (see StepperPanelTitle's docblock). */
  shouldFocus: boolean;
  /** Whether this panel is the current step's (always true unless `stablePanels` keeps it mounted hidden). */
  active: boolean;
  registerTitle: () => void;
}

const StepperPanelContext = createContext<StepperPanelContextValue | null>(null);

export interface StepperPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** The step id this panel belongs to. Renders nothing unless it matches
   * the Stepper's current step — or, with `Stepper stablePanels`, renders
   * hidden (`invisible inert aria-hidden`) in a shared grid cell. */
  step: string;
}

const StepperPanel = forwardRef<HTMLDivElement, StepperPanelProps>(
  ({ step, className, children, ...rest }, ref) => {
    const { current, steps, changeCount, orientation, stablePanels } = useStepperContext();
    const titleId = useId();
    const [hasTitle, setHasTitle] = useState(false);
    const registerTitle = () => setHasTitle(true);

    const active = step === current;
    if (!active && !stablePanels) return null;

    return (
      <StepperPanelContext.Provider value={{ titleId, shouldFocus: changeCount > 0, active, registerTitle }}>
        <div
          ref={ref}
          role="region"
          aria-labelledby={hasTitle ? titleId : undefined}
          aria-label={hasTitle ? undefined : steps.find((s) => s.id === step)?.label}
          data-step={step}
          aria-hidden={active ? undefined : true}
          inert={active ? undefined : true}
          className={cn(
            "flex flex-col gap-stack",
            orientation === "vertical" && "min-w-0 flex-1",
            // One shared grid cell: the region is as tall as the tallest panel.
            stablePanels && (orientation === "vertical" ? "col-start-2 row-start-1" : "col-start-1 row-start-2"),
            !active && "invisible",
            className,
          )}
          {...rest}
        >
          {children}
        </div>
      </StepperPanelContext.Provider>
    );
  },
);
StepperPanel.displayName = "StepperPanel";

export interface StepperPanelTitleProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Heading level to render. Default `"h3"`. */
  as?: "h2" | "h3" | "h4";
}

/**
 * Renders the current panel's heading and manages focus on step advance.
 *
 * Focus is moved to this heading whenever the Stepper's `current` step
 * changes AFTER mount — but never on the very first mount. That distinction
 * matters because a Stepper is frequently opened inside a Dialog: Radix
 * moves initial focus to the dialog's own first focusable element, and a
 * Stepper that grabbed focus for itself on mount would fight that. We rely
 * on the root Stepper's `changeCount` (0 until the first advance, then
 * incrementing) surfaced here as `shouldFocus` via the panel context: a new
 * StepperPanelTitle instance mounts each time `current` changes (its parent
 * StepperPanel unmounts/remounts), so "focus on mount, but only when
 * shouldFocus is true" is exactly "focus on every advance, never on first
 * mount". `shouldFocus` is read through a ref so the mount effect does not
 * need it in its dependency array and does not refire while this instance
 * stays mounted.
 */
const StepperPanelTitle = forwardRef<HTMLHeadingElement, StepperPanelTitleProps>(
  ({ as: Heading = "h3", className, ...rest }, forwardedRef) => {
    const panelCtx = useContext(StepperPanelContext);
    const headingRef = useRef<HTMLHeadingElement | null>(null);
    const shouldFocusRef = useRef(panelCtx?.shouldFocus ?? false);
    shouldFocusRef.current = panelCtx?.shouldFocus ?? false;

    const active = panelCtx?.active ?? true;
    useEffect(() => {
      panelCtx?.registerTitle();
    }, []);

    // Focus the heading each time its panel becomes the current one after
    // mount — never on first mount (shouldFocus is false until `current`
    // has changed once).
    useEffect(() => {
      if (active && shouldFocusRef.current) headingRef.current?.focus();
      // Deps are [active] only: without `stablePanels` the instance mounts
      // active once per step change (so this runs once per mount); with it,
      // the instance stays mounted and this runs when its panel becomes
      // current. shouldFocus is read via a ref so it never refires the effect.
    }, [active]);

    const setRefs = (node: HTMLHeadingElement | null) => {
      headingRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    return (
      <Heading
        ref={setRefs}
        id={panelCtx?.titleId}
        tabIndex={-1}
        className={cn("text-base font-semibold text-fg outline-none", className)}
        {...rest}
      />
    );
  },
);
StepperPanelTitle.displayName = "StepperPanelTitle";

export { StepperPanel, StepperPanelTitle };
