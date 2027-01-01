// Controls that stay under 44px on a touch screen (check-touch.mjs). An entry covers what matches `sel`
// (on `page` only, when given) and is at least `min` [width, height]; the first matching entry counts.
// A new control, or one smaller than recorded, fails the check.
const ROWS = "rows and bars that touch or stack keep their own height: a larger area would take the neighbour's presses";

export const KNOWN = [
  // Areas that exist, cut short by a close neighbour.
  { sel: "input[type=range]", min: [44, 16], reason: "Slider: its track box is 44px high; stacked sliders closer than that share the room" },
  { sel: "[data-cell-reveal]", min: [4, 16], reason: "CellType's cut text or picture: as high as its line, as wide as its column; " + ROWS },
  { sel: "[class*='touch-target']", min: [23, 24], reason: "has the touch area; a neighbour closer than 44px takes part of it (demo spacing, list rows, preset swatches)" },
  { sel: "input[type=radio]", min: [23, 24], reason: "SegmentedControl segment (the label carries the area); segments touch each other" },
  { sel: "[role=slider]", min: [20, 32], reason: "RangeSlider thumb / playhead: width kept so two close thumbs keep their sides; the whole track is the press area" },

  // Fields keep their height (md 40px, sm 32px); an <input> draws no ::after. md is the size for touch.
  { sel: "button[role=combobox]", min: [44, 32], reason: "picker field: md 40px, sm 32px" },
  { sel: "input", min: [44, 17], reason: "field: md 40px, sm 32px; the input inside TagInput and AutocompleteInput is lower than its box" },
  { sel: "[role=spinbutton]", min: [44, 24], reason: "NumberStepper's number; the buttons beside it are the press targets" },

  { sel: "a[href]", min: [16, 14], reason: "a link is as high as its line or row; Link size=\"target\" gives 44px" },
  { sel: "[role=tab]", min: [32, 32], reason: "tabs: 32 to 38px; " + ROWS },
  { sel: "button[class*='min-h-8']", min: [32, 32], reason: "NavList rows, 32px: " + ROWS },

  // Small icon buttons: dense tiers without an area (Button `touch` turns it on for its own).
  { sel: "button[class*='size-4']", min: [16, 16], reason: "16px disclosure and close buttons in rows (CheckboxTree arrow, EditorTabBar close)" },
  { sel: "button[class*='size-5']", min: [20, 20], reason: "20px icon buttons (icon-xs, Slider reset, chip remove): dense by design, neighbours stand closer than 44px" },
  { sel: "button[class*='size-control']", min: [24, 24], reason: "icon-sm, 24px: dense toolbars; `touch` turns the area on" },
  { sel: "button[class*='size-6']", min: [24, 24], reason: "24px toolbar buttons (FindWidget, sidebar header)" },
  { sel: "button[class*='size-7']", min: [28, 28], reason: "28px canvas toolbar buttons" },

  { sel: "button", page: "treeview", min: [44, 16], reason: "TreeView rows and their parts (24px): " + ROWS },
  { sel: "button", page: "table", min: [44, 16], reason: "sortable headers and cells: " + ROWS },
  { sel: "button", page: "celltype", min: [44, 16], reason: "cell contents: " + ROWS },
  { sel: "button", page: "virtuallist", min: [44, 28], reason: ROWS },
  { sel: "button", page: "stepper", min: [44, 24], reason: "step buttons: " + ROWS },
  { sel: "button", page: "activitybar", min: [44, 32], reason: ROWS },
  { sel: "button", page: "statusbar", min: [44, 16], reason: "status bar items: the bar is lower than 44px" },
  { sel: "button[class*='h-8']", min: [44, 32], reason: "32px picker and list triggers: " + ROWS },
  { sel: "button[class*='h-10']", min: [44, 40], reason: "40px field trigger: md is the size for touch" },
  { sel: "button[class*='text-trim']", min: [24, 16], reason: "TagInput chip text, as high as its line: " + ROWS },

  // Plain buttons written by hand in demos, not part of a component.
  { sel: "button", page: "splitpane", min: [44, 16], reason: "demo's own text button" },
  { sel: "button", page: "texturedsurface", min: [44, 24], reason: "demo's own buttons" },
  { sel: "button", page: "treeview", min: [44, 24], reason: "demo's own buttons" },
];
