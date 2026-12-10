import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export interface WidestValueProps extends HTMLAttributes<HTMLSpanElement> {
  /** Every label the value can take. Each is drawn invisibly in the same grid cell as the value, so the
   *  slot is as wide as the widest of them. Hidden from assistive tech and from `textContent`-based
   *  hover titles (they live outside the visible span). */
  labels: readonly string[];
}

/**
 * The "keep the width of the longest option" recipe shared by `SelectTrigger` and `FieldTrigger`
 * (`fitOptions`): the visible value and an `aria-hidden`, `invisible` copy of every label share ONE grid
 * cell, so the cell sizes to the widest while the reader still gets only the current value. The slot is
 * `min-w-0` and the copies truncate, so in a container narrower than the widest label the slot still
 * shrinks and the visible value truncates (§3a.1). The copies are `text-trim-line` like the visible value
 * (#158), so they never make the cell taller than the cap-centred label. `className` and rest props go on the visible span.
 */
export function WidestValue({ labels, className, children, ...rest }: WidestValueProps) {
  return (
    <span className="grid min-w-0 flex-1">
      <span {...rest} className={cn("col-start-1 row-start-1", className)}>
        {children}
      </span>
      {labels.map((label, i) => (
        <span
          key={`${i}:${label}`}
          aria-hidden="true"
          className="pointer-events-none invisible col-start-1 row-start-1 min-w-0 truncate text-start text-trim-line select-none"
        >
          {label}
        </span>
      ))}
    </span>
  );
}
