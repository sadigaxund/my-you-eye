import { Children, forwardRef } from "react";
import type { ComponentPropsWithoutRef, ComponentRef, ReactNode } from "react";
import { Root } from "@radix-ui/react-radio-group";

export interface ChoiceCardGroupProps extends ComponentPropsWithoutRef<typeof Root> {
  /** Shown instead of the group when it has no cards. Default: renders nothing. */
  empty?: ReactNode;
}

/**
 * Single-choice group of `ChoiceCard`s on the Radix RadioGroup: one tab stop, arrow keys move
 * AND select, Space selects. Layout is the caller's (`className="grid grid-cols-3 gap-stack"`);
 * put `aria-label` or `aria-labelledby` on it. Zero state: `empty` slot, else nothing at all.
 */
const ChoiceCardGroup = forwardRef<ComponentRef<typeof Root>, ChoiceCardGroupProps>(
  ({ empty = null, children, ...props }, ref) =>
    Children.count(children) === 0 ? (
      empty
    ) : (
      <Root ref={ref} {...props}>
        {children}
      </Root>
    ),
);
ChoiceCardGroup.displayName = "ChoiceCardGroup";

export { ChoiceCardGroup };
