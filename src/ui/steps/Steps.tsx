import { Children, forwardRef } from "react";
import type { LiHTMLAttributes, OlHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";
import { stepperMarkerVariants } from "../stepper/Stepper.styles";

export interface StepsProps extends Omit<OlHTMLAttributes<HTMLOListElement>, "reversed" | "type"> {
  /** Number of the first step. Default 1. */
  start?: number;
  /** The `Step`s. With none, nothing is rendered. */
  children?: ReactNode;
}

export interface StepProps extends Omit<LiHTMLAttributes<HTMLLIElement>, "title"> {
  /** What to do. Wraps; the number marker is centred on its first line. */
  title: ReactNode;
  /** Element of the title, so it can join the page's heading outline. Default "div". */
  titleAs?: "div" | "h2" | "h3" | "h4";
  /** Anything that belongs to the step: text, code, pictures. Starts on the title's edge. */
  children?: ReactNode;
}

/**
 * A numbered list of things to do, all shown at once: a real `<ol>` with the `Stepper` marker, a line
 * joining the markers and no state (for a wizard use `Stepper`). Numbers are a CSS counter, so
 * fragments, conditional steps and wrapper components number correctly.
 */
const Steps = forwardRef<HTMLOListElement, StepsProps>(({ className, children, start = 1, style, ...props }, ref) => {
  if (Children.toArray(children).length === 0) return null;
  return (
    // role="list": Safari drops the list semantics of a list without markers.
    <ol ref={ref} role="list" start={start} className={cn("flex min-w-0 list-none flex-col", className)} style={{ counterReset: `step ${start - 1}`, ...style }} {...props}>
      {children}
    </ol>
  );
});
Steps.displayName = "Steps";

const Step = forwardRef<HTMLLIElement, StepProps>(({ className, title, titleAs: Title = "div", children, ...props }, ref) => (
  <li ref={ref} className={cn("group/step relative flex min-w-0 items-start gap-inline pb-panel-lg [counter-increment:step] last:pb-0", className)} {...props}>
    <span className={cn(stepperMarkerVariants(), "tabular-nums before:content-[counter(step)]")} />
    <span aria-hidden="true" className="absolute bottom-0 start-3 top-6 w-px bg-border group-last/step:hidden" />
    {/* Text strategy: wraps anywhere, title and content alike (block flow, so `break-words` does break). */}
    <div className="min-w-0 flex-1 space-y-inline break-words">
      {/* leading-6 = the marker's height: the marker sits on the first line's middle. */}
      <Title className="text-sm font-semibold leading-6 text-fg">{title}</Title>
      {children}
    </div>
  </li>
));
Step.displayName = "Step";

export { Step, Steps };
