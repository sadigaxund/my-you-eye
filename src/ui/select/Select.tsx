import { forwardRef } from "react";
import type { ReactNode } from "react";
import {
  Root,
  Trigger,
  Value,
  Icon,
  Portal,
  Content,
  Viewport,
  Item,
  ItemText,
  ItemIndicator,
} from "@radix-ui/react-select";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// Radix treats "" as "no value" (SelectValue shows the placeholder). To let an
// "Off" item carry the empty string, "" is swapped for a private sentinel on
// the way in (value / defaultValue / SelectItem value) and back on the way out
// (onValueChange). `undefined` still means "nothing selected" -> placeholder.
// Note: a native form `name` posts the sentinel, not "" -- read the value from
// onValueChange instead.
const EMPTY = "\u0000my-you-eye-empty";
const toInternal = (v: string | undefined) => (v === "" ? EMPTY : v);
const fromInternal = (v: string) => (v === EMPTY ? "" : v);

export interface SelectProps extends React.ComponentPropsWithoutRef<typeof Root> {
  children?: ReactNode;
}

/**
 * Select root. Supports an empty-string option: `<SelectItem value="">Off</SelectItem>`
 * is selectable, shows its own label in the trigger (not the placeholder), and
 * `onValueChange("")` reports it back. Pass `value={undefined}` for the placeholder.
 */
function Select({ value, defaultValue, onValueChange, ...props }: SelectProps) {
  return (
    <Root
      value={toInternal(value)}
      defaultValue={toInternal(defaultValue)}
      onValueChange={onValueChange ? (v) => onValueChange(fromInternal(v)) : undefined}
      {...props}
    />
  );
}

const triggerVariants = cva(
  "flex w-full items-center justify-between rounded-ui border bg-bg px-3 py-2 text-sm ring-offset-bg placeholder:text-muted focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[placeholder]:text-muted",
  {
    variants: {
      size: {
        sm: "h-8 text-xs",
        md: "h-10 text-sm",
      },
      invalid: {
        true: "border-danger ring-danger/30",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface SelectTriggerProps
  extends React.ComponentPropsWithoutRef<typeof Trigger>,
    VariantProps<typeof triggerVariants> {}

const SelectTrigger = forwardRef<React.ComponentRef<typeof Trigger>, SelectTriggerProps>(
  ({ className, size, invalid, children, ...props }, ref) => (
    <Trigger ref={ref} className={cn("backdrop-blur-ui", triggerVariants({ size, invalid }), className)} {...props}>
      {/* Value slot: shrinks inside the trigger so a long value truncates (ellipsis, full text on
          hover) and the chevron stays visible. */}
      <span
        className="flex min-w-0 flex-1 items-center text-left [&>span]:min-w-0 [&>span]:max-w-full"
        onMouseEnter={(e) => {
          e.currentTarget.title = e.currentTarget.textContent ?? "";
        }}
      >
        {children}
      </span>
      <Icon className="ml-2 shrink-0 opacity-50">
        <svg viewBox="0 0 8 8" className="size-3 fill-current">
          <path d="M0 2l4 4 4-4" />
        </svg>
      </Icon>
    </Trigger>
  ),
);
SelectTrigger.displayName = "SelectTrigger";

const SelectContent = forwardRef<React.ComponentRef<typeof Content>, React.ComponentPropsWithoutRef<typeof Content>>(
  ({ className, children, position = "popper", ...props }, ref) => (
    <Portal>
      <Content
        ref={ref}
        position={position}
        data-slot="select-content"
        className={cn(
          "backdrop-blur-ui relative z-[var(--z-overlay)] max-h-96 min-w-[8rem] max-w-[var(--radix-select-content-available-width)] overflow-hidden rounded-ui border border-border bg-bg text-fg shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out",
          className,
        )}
        {...props}
      >
        <Viewport className="p-1">{children}</Viewport>
      </Content>
    </Portal>
  ),
);
SelectContent.displayName = "SelectContent";

export interface SelectItemProps extends React.ComponentPropsWithoutRef<typeof Item> {
  showIndicator?: boolean;
}

const SelectItem = forwardRef<React.ComponentRef<typeof Item>, SelectItemProps>(
  ({ className, children, showIndicator = true, value, ...props }, ref) => (
    <Item
      ref={ref}
      value={toInternal(value) as string}
      className={cn(
        "relative flex w-full cursor-default select-none [&>span:last-child]:min-w-0 items-center rounded-ui-sm py-1.5 pr-2 text-sm outline-none focus:bg-secondary focus:text-secondary-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        showIndicator ? "pl-8" : "pl-2",
        className,
      )}
      {...props}
    >
      {showIndicator && (
        <span className="absolute left-2 flex size-3.5 items-center justify-center">
          <ItemIndicator>
            <svg viewBox="0 0 8 8" className="size-3 fill-current">
              <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </ItemIndicator>
        </span>
      )}
      {/* Item content is one visual unit: icon + label on a single row that
          never wraps, so consumers compose an icon directly as a child
          without hand-rolling the same wrapper span (#24). */}
      <ItemText>
        {/* Plain-text labels truncate (ellipsis) so a long option never widens the list. */}
        <span className="inline-flex max-w-full min-w-0 items-center gap-1.5 whitespace-nowrap">
          {typeof children === "string" ? <span className="min-w-0 truncate">{children}</span> : children}
        </span>
      </ItemText>
    </Item>
  ),
);
SelectItem.displayName = "SelectItem";

export { Select, SelectTrigger, SelectContent, SelectItem, Value as SelectValue };
