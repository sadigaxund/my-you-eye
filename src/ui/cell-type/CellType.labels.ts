import type { CodeBlockLabels } from "../code-block";
/** The words CellType shows or reads aloud. Each has an English default. */
export interface CellTypeLabels {
  /** Name of the picture's button and of its preview dialog. Default "Image preview". */
  imagePreview?: string;
  /** Name of the preview dialog's close button. Default "Close". */
  close?: string;
  play?: string;
  pause?: string;
  seek?: string;
  /** Button showing a secret. Default "Reveal". */
  reveal?: string;
  /** Button masking it again. Default "Hide". */
  hide?: string;
  /** Text of an empty list or object. Default "empty". */
  empty?: string;
  /** Count chip of a list. Default "{n} items". */
  items?: (count: number) => string;
  /** Count chip of an object. Default "{n} keys". */
  keys?: (count: number) => string;
  /** Heading of a list's popover. Default "List ({n})". */
  list?: (count: number) => string;
  /** Heading of a tree's popover. Default "Tree". */
  tree?: string;
  /** Age of a "date-human" or "datetime-tz" value; default "just now" (unit "now", count 0) and "{n} days ago". */
  relativeTime?: (count: number, unit: "now" | "minute" | "hour" | "day" | "month" | "year") => string;
  /** Words of the copy button in the "json", "array", "code" and "markdown" popovers. */
  codeBlock?: CodeBlockLabels;
}

export const CELL_LABELS: Required<CellTypeLabels> = {
  imagePreview: "Image preview", close: "Close", play: "Play", pause: "Pause", seek: "Seek", reveal: "Reveal", hide: "Hide",
  empty: "empty", items: (n) => `${n} items`, keys: (n) => `${n} keys`, list: (n) => `List (${n})`, tree: "Tree",
  relativeTime: (n, unit) => (unit === "now" ? "just now" : `${n} ${unit}${n === 1 ? "" : "s"} ago`),
  codeBlock: {},
};
