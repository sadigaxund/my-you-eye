import { Children, createContext, forwardRef, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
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
  Group,
  Label,
  Separator,
} from "@radix-ui/react-select";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { TriggerDirectionContext, useReportDirection } from "../../lib/use-direction";
import type { Direction } from "../../lib/use-direction";
import { useForeignPopup, useContentNode } from "../../lib/popup-foreign";
import { PopupWindowProvider, PopupPortal, useWindowRef } from "../../lib/popup-window";
import { WidestValue } from "./Select.Widest";
import { SelectFieldContext, isAriaInvalid, wiringProps } from "./Select.Field";
import type { FieldWiring } from "./Select.Field";
import { CHEVRON_SLOT, ChevronGlyph } from "./Select.Chevron";
import { MENU_LABEL, MENU_MARK_SLOT, MENU_SEPARATOR, menuItemClass } from "../dropdown-menu/DropdownMenu.styles";

// Radix treats "" as "no value" (SelectValue shows the placeholder). To let an
// "Off" item carry the empty string, "" is swapped for a private sentinel on
// the way in (value / defaultValue / SelectItem value) and back on the way out
// (onValueChange). `undefined` still means "nothing selected" -> placeholder.
// Note: a native form `name` posts the sentinel, not "" -- read the value from
// onValueChange instead.
const EMPTY = "\u0000my-you-eye-empty";
const toInternal = (v: string | undefined) => (v === "" ? EMPTY : v);
const fromInternal = (v: string) => (v === EMPTY ? "" : v);

const CloseContext = /* @__PURE__ */ createContext<(() => void) | undefined>(undefined);

export interface SelectProps extends React.ComponentPropsWithoutRef<typeof Root> {
  /** The `SelectTrigger` and `SelectContent`. */
  children?: ReactNode;
  /** Field wiring (`FormField` sets these): the root has no element, so they go to its `SelectTrigger`, where a
   *  prop of the trigger's own wins. */
  id?: string;
  /** Goes to the trigger, like `id`. */
  "aria-label"?: string;
  /** Goes to the trigger, like `id`. */
  "aria-labelledby"?: string;
  /** Goes to the trigger, like `id`. */
  "aria-describedby"?: string;
  /** Goes to the trigger, like `id`, with its `invalid` edge. */
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

/**
 * Select root. Supports an empty-string option: `<SelectItem value="">Off</SelectItem>`
 * is selectable, shows its own label in the trigger (not the placeholder), and
 * `onValueChange("")` reports it back. Pass `value={undefined}` for the placeholder.
 */
function Select({
  value, defaultValue, onValueChange, open: openProp, defaultOpen, onOpenChange,
  id, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, "aria-invalid": ariaInvalid,
  dir, ...props
}: SelectProps) {
  const dataInvalid = (props as FieldWiring)["data-invalid"];
  // Held here so that a press outside can close the list in another window (#241).
  const [openState, setOpenState] = useState(defaultOpen ?? false);
  const open = openProp ?? openState;
  const changeOpen = (next: boolean) => {
    setOpenState(next);
    if (next !== open) onOpenChange?.(next);
  };
  // The root has no element: the trigger reads the direction, and again whenever the list opens.
  const [inherited, report] = useState<Direction>();
  const direction = useMemo(() => ({ report, revision: open }), [open]);
  return (
    <PopupWindowProvider>
      <CloseContext.Provider value={() => changeOpen(false)}>
      <SelectFieldContext.Provider value={wiringProps({
        id, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy,
        "aria-invalid": ariaInvalid, "data-invalid": dataInvalid,
      })}>
      <TriggerDirectionContext.Provider value={direction}>
      <Root
        dir={dir ?? inherited}
        open={open}
        onOpenChange={changeOpen}
        value={toInternal(value)}
        defaultValue={toInternal(defaultValue)}
        onValueChange={onValueChange ? (v) => onValueChange(fromInternal(v)) : undefined}
        {...props}
      />
      </TriggerDirectionContext.Provider>
      </SelectFieldContext.Provider>
      </CloseContext.Provider>
    </PopupWindowProvider>
  );
}

/** The closed field look; `FieldTrigger` reuses it so a custom picker matches a Select pixel for pixel. */
export const triggerVariants = cva(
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
    VariantProps<typeof triggerVariants> {
  /** "md" (default, 40px) or "sm" (32px). "md" is the size for touch: "sm" keeps its 32px there. */
  size?: "sm" | "md" | null;
  /**
   * Labels of every option. The trigger then keeps the width of the widest one, so neighbours in a
   * toolbar or settings row do not move when the choice changes (give the trigger an intrinsic width,
   * e.g. `className="w-auto"`). Each label is drawn invisibly (`aria-hidden`) in the same grid cell as
   * the value; screen readers still read only the current value, and a container narrower than the
   * widest label still truncates the visible value.
   *
   * Why an explicit list: Radix Select only mounts its items while the list is open, so the closed
   * trigger cannot discover the labels itself. Default: none (the trigger sizes to its value).
   */
  fitOptions?: string[];
}

const SelectTrigger = forwardRef<React.ComponentRef<typeof Trigger>, SelectTriggerProps>(
  ({ className, size, invalid, fitOptions, children, onClick, ...props }, ref) => {
    const field = useContext(SelectFieldContext);
    const isInvalid = invalid ?? isAriaInvalid(props["aria-invalid"] ?? field["aria-invalid"]);
    // Touch (#117): Radix opens on `click` for non-mouse pointers, but while the list is open
    // Radix disables pointer events outside it, so the second tap's pointerdown never reaches the
    // trigger: it dismisses the list, then the same tap's click lands on the (re-enabled) trigger and
    // reopens it (a close-then-reopen flash). Watch pointerdowns at the document: a touch/pen press
    // inside the trigger's box while open arms a one-shot flag, and the click that follows is
    // swallowed. Mouse opens on pointerdown in Radix and is untouched; keyboard clicks (detail 0)
    // are never swallowed.
    const el = useRef<HTMLButtonElement | null>(null);
    const armedAt = useRef(-Infinity);
    useEffect(() => {
      const onDown = (e: PointerEvent) => {
        armedAt.current = -Infinity;
        const t = el.current;
        if (!t || e.pointerType === "mouse" || t.dataset.state !== "open") return;
        const r = t.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
          armedAt.current = performance.now();
        }
      };
      const doc = el.current?.ownerDocument ?? document;
      doc.addEventListener("pointerdown", onDown, true);
      return () => doc.removeEventListener("pointerdown", onDown, true);
    }, []);
    const windowRef = useWindowRef(useReportDirection(ref));
    const setRef = useCallback(
      (node: HTMLButtonElement | null) => {
        el.current = node;
        windowRef(node);
      },
      [windowRef],
    );
    return (
    <Trigger
      ref={setRef}
      className={cn("backdrop-blur-ui", triggerVariants({ size, invalid: isInvalid }), className)}
      {...field}
      onClick={(e) => {
        const swallow = e.detail > 0 && performance.now() - armedAt.current < 1000;
        armedAt.current = -Infinity;
        onClick?.(e);
        if (swallow) e.preventDefault();
      }}
      {...props}
    >
      {/* Value slot: shrinks inside the trigger so a long value truncates (ellipsis, full text on
          hover) and the chevron stays visible. Cap-centring (#158): Radix's value span is trimmed itself
          (placeholder text) UNLESS it already holds a trimmed item label (`text-trim-line`, mounted into
          it from the selected SelectItem) -- trimming both stacks two cap trims and shifts the text by
          the font's ascent/descent asymmetry (up to ~1px, different per font). */}
      {fitOptions?.length ? (
        <WidestValue
          labels={fitOptions}
          className="flex min-w-0 items-center text-start [&>span]:min-w-0 [&>span]:max-w-full [&>span:not(:has(.text-trim-line))]:text-trim-line [&>span:has(.text-trim-line)]:flex"
          onMouseEnter={(e) => {
            e.currentTarget.title = e.currentTarget.textContent ?? "";
          }}
        >
          {children}
        </WidestValue>
      ) : (
      <span
        className="flex min-w-0 flex-1 items-center text-start [&>span]:min-w-0 [&>span]:max-w-full [&>span:not(:has(.text-trim-line))]:text-trim-line [&>span:has(.text-trim-line)]:flex"
        onMouseEnter={(e) => {
          e.currentTarget.title = e.currentTarget.textContent ?? "";
        }}
      >
        {children}
      </span>
      )}
      {/* 16px slot (same as the item's trailing check slot) so the chevron and the selected check share a centre. */}
      <Icon className={cn("ms-2", CHEVRON_SLOT)}>
        <ChevronGlyph />
      </Icon>
    </Trigger>
    );
  },
);
SelectTrigger.displayName = "SelectTrigger";

export interface SelectContentProps extends React.ComponentPropsWithoutRef<typeof Content> {
  /**
   * List width. `"trigger"` (default): exactly the trigger's width (at least 8rem), so item text
   * and the check line up with the trigger's text and chevron; long options truncate (full text
   * on hover). `"content"`: at least the trigger's width, growing with the longest option up to
   * the space on screen. Any CSS length (`"20rem"`) sets it outright. Always capped by the
   * available space.
   */
  width?: "trigger" | "content" | (string & {});
}

const SelectContent = forwardRef<React.ComponentRef<typeof Content>, SelectContentProps>(
  ({ className, children, position = "popper", width = "trigger", style, onPointerDownOutside, onPointerDownCapture, onKeyDownCapture, ...props }, ref) => {
    const [content, setRefs] = useContentNode<HTMLDivElement>(ref);
    const close = useContext(CloseContext);
    const foreign = useForeignPopup(content, { close, onPointerDownOutside, items: "[role=option]:not([data-disabled])", start: "[role=option][data-state=checked]" });
    return (
    <PopupPortal portal={Portal}>
      <Content
        ref={setRefs}
        position={position}
        data-slot="select-content"
        className={cn(
          "backdrop-blur-ui relative z-[var(--z-overlay)] max-h-96 max-w-[var(--radix-select-content-available-width)] overflow-hidden rounded-ui border border-border bg-bg text-fg shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out",
          width === "trigger" && "w-[max(8rem,var(--radix-select-trigger-width))]",
          width === "content" && "min-w-[max(8rem,var(--radix-select-trigger-width))]",
          className,
        )}
        style={width !== "trigger" && width !== "content" ? { width, ...style } : style}
        onPointerDownOutside={onPointerDownOutside}
        onPointerDownCapture={(e) => { foreign.onPointerDownCapture(); onPointerDownCapture?.(e); }}
        onKeyDownCapture={(e) => { foreign.onKeyDownCapture(e); onKeyDownCapture?.(e); }}
        {...props}
      >
        {/* No horizontal padding: the content's 1px border + the item's 12px inset (px-3, same as the
            trigger's px-3) put item text on the trigger's text left edge. */}
        <Viewport className="px-0 py-1">{children}</Viewport>
      </Content>
    </PopupPortal>
    );
  },
);
SelectContent.displayName = "SelectContent";

export interface SelectItemProps extends React.ComponentPropsWithoutRef<typeof Item> {
  /** Keep the check mark slot that marks the selected item; default true. */
  showIndicator?: boolean;
}

const SelectItem = forwardRef<React.ComponentRef<typeof Item>, SelectItemProps>(
  ({ className, children, showIndicator = true, value, ...props }, ref) => (
    <Item
      ref={ref}
      value={toInternal(value) as string}
      className={cn(
        // Equal 12px insets (px-3 = the trigger's px-3); the selected mark lives in a trailing 16px slot
        // that is always reserved (Radix ItemText ignores className for its own span, hence the child selector), so text width never changes with selection.
        menuItemClass(),
        "w-full [&>span:first-child]:min-w-0 [&>span:first-child]:flex-1",
        className,
      )}
      {...props}
    >
      {/* Item content is one visual unit: icon + label on a single row that
          never wraps, so consumers compose an icon directly as a child
          without hand-rolling the same wrapper span (#24). */}
      <ItemText>
        {/* Plain-text labels truncate (ellipsis, full text in title) so a long option never widens the list. */}
        <span
          // `align-top`: the trimmed label would otherwise shift the baseline-aligned box by a fraction of a pixel,
          // and an icon-first row would take the icon's bottom edge as its baseline (taller, sagging row). Bare text
          // pieces among rich children are trimmed too, so icon rows centre like plain ones.
          className="inline-flex max-w-full min-w-0 items-center gap-1.5 whitespace-nowrap align-top"
          title={typeof children === "string" ? children : undefined}
        >
          {Children.map(children, (c) => (typeof c === "string" || typeof c === "number" ? <span className="min-w-0 truncate text-trim-line">{c}</span> : c))}
        </span>
      </ItemText>
      {showIndicator && (
        <span className={MENU_MARK_SLOT}>
          <ItemIndicator>
            <svg viewBox="0 0 8 8" className="size-3 fill-current">
              <path d="M1 4l2 2 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </ItemIndicator>
        </span>
      )}
    </Item>
  ),
);
SelectItem.displayName = "SelectItem";

// Group heading + divider: the menus' own label and separator styles. The separator's -mx-1 is
// harmless here (the viewport has no horizontal padding) and keeps one class string for every list.
const SelectLabel = forwardRef<React.ComponentRef<typeof Label>, React.ComponentPropsWithoutRef<typeof Label>>(
  ({ className, ...props }, ref) => <Label ref={ref} className={cn("truncate", MENU_LABEL, className)} {...props} />,
);
SelectLabel.displayName = "SelectLabel";

const SelectSeparator = forwardRef<React.ComponentRef<typeof Separator>, React.ComponentPropsWithoutRef<typeof Separator>>(
  ({ className, ...props }, ref) => <Separator ref={ref} className={cn(MENU_SEPARATOR, "mx-0", className)} {...props} />,
);
SelectSeparator.displayName = "SelectSeparator";

export { Select, SelectTrigger, SelectContent, SelectItem, Value as SelectValue, Group as SelectGroup, SelectLabel, SelectSeparator };
