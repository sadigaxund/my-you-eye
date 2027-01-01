import { useLayoutEffect, useState } from "react";
import { cn } from "../../lib/cn";
import { Popover, PopoverTrigger, PopoverContent } from "../popover";
import { useTruncated, ExpandIndicator, EXPAND_POPOVER_STYLE } from "./CellType.shared";

// Cut text is a Tab stop that opens the popover. It comes from the measurement every text cell
// already makes: no extra observers, and cells that fit add nothing to the Tab order.
export function TruncatedCellValue({ value, className }: { value: string; className?: string }) {
  const [ref, isTruncated] = useTruncated<HTMLSpanElement>([value]);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    if (!isTruncated) setOpen(false);
  }, [isTruncated]);

  return (
    <Popover open={open} onOpenChange={(next) => isTruncated && setOpen(next)}>
      <PopoverTrigger asChild disabled={!isTruncated}>
        <span
          className={cn(
            "flex w-full max-w-full min-w-0 items-center",
            isTruncated && "cursor-pointer rounded-ui-sm focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring focus-visible:ring-inset",
          )}
          data-cell-reveal=""
          role={isTruncated ? "button" : undefined}
          tabIndex={isTruncated ? 0 : -1}
          aria-disabled={!isTruncated}
          onKeyDown={(e) => {
            if (!isTruncated || (e.key !== "Enter" && e.key !== " ")) return;
            e.preventDefault();
            e.stopPropagation();
            if (!e.repeat) e.currentTarget.click();
          }}
        >
          <span
            ref={ref}
            className={cn(
              "block min-w-0 flex-1 overflow-hidden whitespace-nowrap",
              !isTruncated && "text-ellipsis",
              className,
            )}
          >
            {value}
          </span>
          {isTruncated && <ExpandIndicator />}
        </span>
      </PopoverTrigger>
      <PopoverContent
        className="p-3 text-sm whitespace-pre-wrap break-words"
        style={EXPAND_POPOVER_STYLE}
      >
        {value}
      </PopoverContent>
    </Popover>
  );
}
