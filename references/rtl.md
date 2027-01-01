# Right to left

Set `dir="rtl"` on `<html>` (with the page's `lang`), or on a container for one part of a page. No
provider and no prop is needed.

## What follows `dir`

- Text alignment, paddings, margins, borders and positions that mean "start" or "end". `TableHead`,
  `TableCell` and `DataTable` / `TreeList` columns default to `align="start"`.
- `Select`, `RadioGroup`, `ChoiceCardGroup`, `Tabs`, `DropdownMenu` and `ContextMenu` read the
  direction they inherit after mounting and hand it to Radix, so the arrow keys and submenus follow.
  A `dir` prop of your own wins. The first render (and the server's) is left to right.
- Arrows and chevrons that mean "forward" or "open" turn around, and `TreeView` swaps the left and
  right arrow keys with them.
- A change of `dir` on `<html>` or `<body>` is followed at once. A change on another container is
  picked up by `Select` and the menus when they next open; remount `Tabs` and `RadioGroup` for it.

## What stays where it is

- `align="left"` / `"right"`, `Drawer side`, `Toaster placement`, `Tooltip` / `Popover` `side`: you
  named a physical side.
- Code (`CodeBlock`, `DiffBlock`, the `Terminal` body) and numbers with units are `dir="ltr"`.
- Canvas, graph nodes, connection lines, charts, timelines, `SplitPane`, `Comparison`,
  `RangeSlider` and `SeekBar` are geometry and read left to right. Wrap a `RangeSlider` or `SeekBar`
  in `<div dir="ltr">` together with its times, so the labels match the bar.
- `Slider` is a native range input: it mirrors by itself, and so do its arrow keys.
- Dragging the edge of `SidebarContainer` or a `SplitPane` handle assumes left to right.

## Portalled popups

Menus and lists are rendered at the end of `<body>`. The ones listed above carry their direction with
them. `Popover`, `Dialog`, `Drawer`, `Tooltip` and `Toast` take it from `<body>`: if only a container is
right to left, put `dir="rtl"` on their content.

## Radix in your own code

Radix parts your app uses directly do not read the DOM. Wrap them in `DirectionProvider` from
`@radix-ui/react-direction` with `dir="rtl"`. This library neither needs nor ships that provider: more
than one copy of the package can be installed, and one provider does not reach them all.
