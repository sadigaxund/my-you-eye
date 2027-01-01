import { forwardRef } from "react";
import type { CSSProperties, KeyboardEventHandler, PointerEventHandler, RefCallback } from "react";
import { Button } from "../button";
import type { ButtonProps } from "../button";
import { cn } from "../../lib/cn";

/**
 * The props bag SortableList hands to `renderItem` (as `state.handleProps`).
 * Spread it on whatever starts a drag — normally `<SortableHandle />`.
 */
export interface SortableHandleProps {
  ref: RefCallback<HTMLButtonElement>;
  "aria-label": string;
  "aria-pressed": boolean;
  "aria-roledescription": string;
  disabled: boolean;
  /** Row-drag mode: the handle is keyboard-only, visually hidden until focused. */
  visuallyHidden?: boolean;
  /** `touch-action: none` so a touch drag does not scroll the page. */
  style: CSSProperties;
  onPointerDown: PointerEventHandler<HTMLElement>;
  onPointerMove: PointerEventHandler<HTMLElement>;
  onPointerUp: PointerEventHandler<HTMLElement>;
  onPointerCancel: PointerEventHandler<HTMLElement>;
  onLostPointerCapture: PointerEventHandler<HTMLElement>;
  onKeyDown: KeyboardEventHandler<HTMLElement>;
  onBlur: () => void;
}

export interface SortableHandleElementProps extends Omit<ButtonProps, keyof SortableHandleProps | "variant" | "size" | "children"> {
  /** The `handleProps` that `renderItem` receives for this row. */
  handleProps: SortableHandleProps;
  /** Merged over the handle's own style. */
  style?: CSSProperties;
}

/** Ghost icon-sm Button with a grip icon; the drag/keyboard handle of a SortableList row. */
const SortableHandle = forwardRef<HTMLButtonElement, SortableHandleElementProps>(
  ({ handleProps, className, style, ...rest }, ref) => {
    const { ref: handleRef, style: handleStyle, visuallyHidden, ...bag } = handleProps;
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        type="button"
        {...bag}
        {...rest}
        ref={(el) => {
          handleRef(el);
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        style={{ ...handleStyle, ...style }}
        className={cn(
          "shrink-0 cursor-grab active:cursor-grabbing",
          // The row (`relative` <li>) anchors the sr-only box. Revealed on keyboard focus only.
          visuallyHidden && "sr-only focus-visible:not-sr-only",
          className,
        )}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-current">
          <circle cx="6" cy="3.5" r="1.25" />
          <circle cx="10" cy="3.5" r="1.25" />
          <circle cx="6" cy="8" r="1.25" />
          <circle cx="10" cy="8" r="1.25" />
          <circle cx="6" cy="12.5" r="1.25" />
          <circle cx="10" cy="12.5" r="1.25" />
        </svg>
      </Button>
    );
  },
);
SortableHandle.displayName = "SortableHandle";

export { SortableHandle };
