import { Fragment } from "react";
import type { ReactNode } from "react";

// Optical centring (#158): plain-text runs are wrapped in a cap-trimmed span (`text-trim-cap`, see
// globals.css) so a label sits on the cap-height centre of the fixed-height button, not its line
// box. Adjacent strings/numbers stay ONE span so gap-inline never splits "Count: 3". Elements
// (icons) pass through untouched.
const isText = (n: ReactNode) => typeof n === "string" || typeof n === "number";
export function trimLabel(children: ReactNode): ReactNode {
  if (!Array.isArray(children)) return isText(children) ? <span className="text-trim-cap">{children}</span> : children;
  const out: ReactNode[] = [];
  for (let i = 0; i < children.length; i++) {
    if (!isText(children[i])) { out.push(<Fragment key={i}>{children[i]}</Fragment>); continue; }
    const run = [children[i]];
    while (isText(children[i + 1])) run.push(children[++i]);
    // A whitespace-only run (`<Icon /> <span>Label</span>`) stays a bare text node, which a flex
    // container drops, as it did before the label wrapping: wrapped in a span it became a
    // space-wide flex item and widened the icon-to-label gap.
    if (run.every((t) => typeof t === "string" && t.trim() === "")) out.push(<Fragment key={i}>{run}</Fragment>);
    else out.push(<span key={i} className="text-trim-cap">{run}</span>);
  }
  return out;
}

// Every label the button may show shares one grid cell (#233), so the width is the widest one's from
// the start. The reserved ones are invisible and aria-hidden: only the shown label names the button.
const STACK = "grid min-w-0 grid-cols-[minmax(0,auto)]";
const CELL = "col-start-1 row-start-1 min-w-0";

export function stackLabels(shown: ReactNode, reserved: readonly ReactNode[], render: (label: ReactNode) => ReactNode, cellClass: string, className?: string): ReactNode {
  return (
    <span className={className ? `${STACK} ${className}` : STACK}>
      <span className={`${CELL} ${cellClass}`}>{render(shown)}</span>
      {reserved.map((label, i) => (
        <span key={i} aria-hidden="true" className={`${CELL} ${cellClass} invisible`}>
          {render(label)}
        </span>
      ))}
    </span>
  );
}
