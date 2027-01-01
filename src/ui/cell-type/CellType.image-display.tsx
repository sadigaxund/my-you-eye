import { cn } from "../../lib/cn";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../dialog";
import { Image } from "../image";
import type { CellTypeLabels } from "./CellType.labels";

export function ImageDisplay({ value, compact, labels }: { value: unknown; compact?: boolean; labels: Required<CellTypeLabels> }) {
  const src = String(value);
  return (
    <Dialog>
      {/* The button is exactly the picture's size and middle-aligned like it, so nothing around it moves.
          The focus line is the picture's own outline, drawn inwards: no container can clip it. */}
      <DialogTrigger asChild>
        <button
          type="button"
          data-cell-reveal=""
          aria-label={labels.imagePreview}
          // Keys stay here: a row around the cell (TreeView) has its own Enter and Space.
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") e.stopPropagation();
          }}
          className="group inline-flex rounded-ui-sm align-middle focus-ring"
        >
          <Image
            src={src}
            alt=""
            radius="sm"
            bordered
            // `compact`: size-thumb (32px, --spacing-thumb) is taller than a
            // TreeView row (24px, --spacing-tree-row) and overflows it — see
            // TODO.md's "Known issues". size-thumb-sm (20px, --spacing-thumb-sm)
            // fits inside a "normal" density row with margin to spare. Default
            // (size-thumb) is unchanged for every other CellType consumer
            // (tables, DataList, etc.) — this is opt-in only.
            className={cn(
              compact ? "size-thumb-sm" : "size-thumb",
              "cursor-pointer hover:opacity-80 transition-opacity",
              "group-focus-visible:outline-solid group-focus-visible:outline-[length:var(--focus-ring-width)] group-focus-visible:-outline-offset-2 group-focus-visible:outline-ring",
            )}
          />
        </button>
      </DialogTrigger>
      <DialogContent className="p-0 overflow-hidden max-w-[90vw] w-auto" closeLabel={labels.close} aria-describedby={undefined}>
        <DialogTitle className="sr-only">{labels.imagePreview}</DialogTitle>
        <Image src={src} alt="" fit="contain" radius="none" className="max-w-[80vw] max-h-[80vh]" />
      </DialogContent>
    </Dialog>
  );
}
