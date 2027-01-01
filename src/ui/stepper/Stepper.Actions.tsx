import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button";
import { useStepperContext } from "./Stepper";

export interface StepperActionsProps extends HTMLAttributes<HTMLDivElement> {
  /** Overrides the default Back behaviour (go to the previous step). */
  onBack?: () => void;
  /** Continue / Done handler. Advancing is the consumer's call (mark the step completed, set `current`). */
  onNext?: () => void;
  /** Overrides the Continue / Done label for the current step. */
  nextLabel?: string;
  /** Disables Continue / Done (it is also disabled while the current step has an `error`). */
  nextDisabled?: boolean;
  /** Shows Continue / Done in its loading state and disables Back. */
  busy?: boolean;
  /** Back button label. Default "Back". */
  backLabel?: string;
  /** Label of the primary button on the last or a terminal step. Default "Done". */
  doneLabel?: string;
}

const StepperActions = forwardRef<HTMLDivElement, StepperActionsProps>(
  (
    { onBack, onNext, nextLabel, nextDisabled, busy, backLabel = "Back", doneLabel = "Done", className, ...rest },
    ref,
  ) => {
    const { steps, currentIndex, currentStep, isLast, isTerminal, go, orientation } = useStepperContext();

    const isFirst = currentIndex === 0;
    const showBack = !isFirst && !isTerminal;
    const showNext = Boolean(onNext) || isLast || isTerminal;

    const handleBack = onBack ?? (() => {
      const previous = steps[currentIndex - 1];
      if (previous) go(previous.id);
    });

    const label = nextLabel ?? (isLast || isTerminal ? doneLabel : "Continue");

    return (
      <div ref={ref} className={cn("flex flex-wrap items-center justify-end gap-inline", orientation === "vertical" && "col-span-full basis-full", className)} {...rest}>
        {showBack && (
          <Button variant="ghost" onClick={handleBack} disabled={busy}>
            {backLabel}
          </Button>
        )}
        {showNext && (
          <Button
            variant="primary"
            onClick={onNext}
            loading={busy}
            disabled={nextDisabled || Boolean(currentStep.error)}
          >
            {/* Reserve the width of the widest label so the button never
                resizes (and the right-aligned row never shifts) between steps. */}
            <span className="grid min-w-0 grid-cols-[minmax(0,auto)]">
              <span className="col-start-1 row-start-1 min-w-0 overflow-x-clip text-ellipsis">{label}</span>
              <span aria-hidden="true" className="invisible col-start-1 row-start-1 min-w-0 overflow-x-clip">{nextLabel ?? "Continue"}</span>
              <span aria-hidden="true" className="invisible col-start-1 row-start-1 min-w-0 overflow-x-clip">{doneLabel}</span>
            </span>
          </Button>
        )}
      </div>
    );
  },
);
StepperActions.displayName = "StepperActions";

export { StepperActions };
