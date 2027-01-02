# Changelog

All notable changes to this project are documented here.

## [Unreleased]

## [2027.1.3] - 2027-01-02

### Added
- `--dialog-margin-inline`: the margin at a Dialog's sides alone, by default `--spacing-viewport-margin` as before. For a dialog from edge to edge on a phone set it to `0px`, with the unit (#290).
- `--slider-touch-above`: how much of a slider's touch area lies above the knob. `0px` keeps a button in a label above it free; FormField and SettingsRow set it where their label stands above. For Slider, RangeSlider and SeekBar (#289).
- `--chip-remove-touch`: the touch area of the x on a TagInput chip and a removable Badge, 24px by default. A larger one takes presses beside the chip (#288).

### Fixed
- Tooltip in a second window: it opens after a click in the main window too, which is how that window is usually hidden. It failed with `@radix-ui/react-tooltip` 1.5, which apps install today. It also opens again after the pointer left the window straight from a button that was pressed (#255).
- Slider's reset has a 44px touch area, 36px high above the track, and smaller where something else is closer (#288).

### Changed
- MediaRow and MediaCard: `tickShape="square"` makes the tick of a selecting item square too, with Checkbox's corners; before, it set only the checkbox on the cover. Left out, nothing changes (#291).
- The Radix packages in the lock file are the ones an app installs today. Nothing changes for apps.

## [2027.1.2] - 2027-01-02

### Added
- PageHeader: the bar at the top of a page, with `leading`, `title`, `description`, `actions` and children. Sticky, solid in every theme, clear of a phone's notch; `ground="theme"` takes the theme's see-through surface (#286).
- Token `--slider-playhead-width` (default 2px) for the playhead of SeekBar and the marker of RangeSlider. The ends of a SeekBar stay half of it inside the box (#287).
- `my-you-eye/eslint`: lint rules for apps, to add to `eslint.config.js` (ESLint 9 or later). The first one, `no-blur-on-pinned-bar`, refuses backdrop blur on a `sticky` or `fixed` bar, because it makes scrolling slow (#286). Nothing changes for an app that does not add it. Guide: `references/lint.md`.

## [2027.1.1] - 2027-01-02

### Added
- DataTable: `sortable` on a column, `sort` and `onSortChange`. The header becomes a button and the app orders the rows. TableHead takes `scope` (default `"col"`), `colSpan` and `abbr` (#281).
- Combobox and MultiSelect `size="sm"`, `invalid`, `id`, `aria-label`, `aria-labelledby` and `aria-describedby`; MultiSelect has Select's chevron (#266, #273).
- Dialog `size="xl"` (48rem) and `size="full"` (#282).
- Table, DataTable and TreeList `align="start"` and `"end"`; `"start"` is the default, and `"left"` and `"right"` stay where they say (#276).
- CodeBlock highlights `toml`, `ini`, `conf` and `env`; in `bash` the command and its options are told apart (#285).
- Button `touch`: a 44px touch area for `icon-sm` and `icon-xs` (#272).
- Class `bar-solid` for a bar over scrolling content: solid, without backdrop blur (#286). Token `--color-overlay` for the ground behind Dialog and Drawer (#284).
- Props for the fixed English words, today's words as defaults (#280): Pagination `prevLabel`, `nextLabel`, `pageLabel`; `labels` on FindWidget, CellType, CodeBlock, TagInput and StepperList; EditorTabBar `unsavedLabel`, `closeLabel`; CheckboxTree `expandLabel`, `collapseLabel`; ColorField `hexLabel`, `presetLabel`; FileDrop `typeErrorLabel`, `sizeErrorLabel`, `countErrorLabel`; CommandPalette `label`, `resultsLabel`; `emptyTitle` and `emptyDescription` on the charts; Canvas, Graph, Toolbar, SplitPane, SidebarContainer, Comparison, Combobox, TreeView, TreeList, DataList and Markdown have theirs too.
- `components.json` lists every exported part with its own props, and every other export; every prop has a description, which `scripts/check-manifest.mjs` enforces (#283).
- `references/performance.md` (#286) and `references/rtl.md` (#276). Checks run by hand: `scripts/check-touch.mjs` (#272) and `scripts/check-placement.mjs --auto` (#275).

### Changed
- **Button:** the label stays on one line and ends in an ellipsis where the button is narrower. For several lines pass `whitespace-normal` and a height (#268).
- Dialog keeps `--spacing-viewport-margin` at its sides on a narrow screen (#282); a side Drawer leaves `--spacing-drawer-strip` of the page free (#270).
- A Combobox trigger is 40px high like the other fields (was 38px), and its chevron stands where Select's does (#273).
- A partly chosen Checkbox shows a dash on the filled ground (#267).
- CheckboxTree and TreeList are one Tab stop with arrow keys. In CheckboxTree the `treeitem` carries the checked state; its box and arrow are `aria-hidden`. CommandPalette rows are options, out of the Tab order (#278).
- CellType `url`: an address with another scheme than http, https, mailto or tel is plain text (#284).
- Reduced motion: transitions take no time at all, so the browser sends no `transitionend` (#277).
- ESLint refuses physical side classes (`ml-`, `text-left`) in `src/ui` (#276).

### Fixed
- FormField reaches Select, Combobox and MultiSelect: label, description and error (#266).
- On a small phone: footers of Dialog, Drawer and Stepper wrap (#268), a card Toast keeps both margins (#269), a side Drawer fits (#270), a long title stays clear of Close (#282).
- 44px touch areas: Close of Dialog, Drawer and Toast (#271), Checkbox, Slider, SeekBar, RangeSlider and more, smaller where neighbours are closer. They no longer replace an `absolute` of the caller (#272).
- Focus rings on Close of Drawer and Toast (#271) and on ColorField's swatch (#274).
- Labels beside icons and controls sit in the middle in Checkbox, RadioGroup, Switch, MediaRow, Breadcrumbs, StatusBar, Legend and the trees (#275).
- Right to left: tables, Select, RadioGroup, Tabs, menus, NavList, trees and others follow `dir="rtl"` (#276).
- Reduced motion: a size read right after a style change is the new one (#277).
- EditorTabBar: the arrow keys move the focus; Close is no Tab stop; after Delete the focus stays in the bar (#278).
- CellType: cut text and pictures open with Enter and Space (#278).
- Pagination and Breadcrumbs mark the current page with `aria-current` and hide separators from screen readers (#279).
- The lines of Close in EditorTabBar and the arrows in CheckboxTree have their intended 1.25px (#284).

## [2027.1.0] - 2027-01-01

### Added
- `Steps` and `Step`: a numbered list of things to do, each with room for text, code and pictures (#247).
- `StatusButton`: a button with a light and a word that opens its details. DataList `justify="between"`, `stacked` items and elements as values; `DataListItem.value` is now typed `ReactNode` (#262).
- Markdown: ordered, nested and wrapped lists, pictures, block quotes and rules; `size` and `images={false}` (#243).
- Markdown `headingIds` (off by default), `markdownHeadings()`, `useScrollSpy()` and `TableOfContents`. Token `--heading-scroll-margin` (#244).
- ChoiceCard `href`, `target`, `rel` and `download`: the card is a link. Without `href`, `selected` or a group the error says so (#246).
- CommandPalette actions take `description` and `href`; `onQueryChange` and `filter={false}` for results searched elsewhere (#248).
- Tooltip `align`, `collisionPadding`, `sideOffset` and `alignOffset` (#249).
- PopoverContent `kind="hint"`: a tooltip that opens on a tap, describes its button and leaves the focus there (#251).
- FormField `hint` takes any node; `hintTone="warning"` and `hintIcon`. Token `--color-warning-text` (#252).
- MediaCard `reserveBadge` keeps the room of a cover badge (#253).
- Alert `accent="stripe" | "icon" | "tint" | "none"` for every variant (#256).
- Collapsible `contentAlign="title"`, `chevron="end"` and `textSize` `"base"` and `"lg"` (#257).
- SegmentedControl segments have a 44px tall touch area on coarse pointers; with `scrollable` only up to the group's height (#259).
- Switch, Checkbox and RadioGroupItem `label` and `labelPosition` (#264).
- DeviceFrame `chrome={false}` leaves out the drawn device parts (#245).
- `npm run validate` checks that every code tokenizer returns every character (`scripts/check-tokenizers.mjs`).

### Changed
- **Comparison, `mode="wipe"`:** `before` is left of the divider and `after` right of it, each under its label. `value` is still the divider's place from the left, so it now says how much of `before` shows: a controlled app passes `100 - value` to keep its picture. `progress` still ends on `after`. A press on a pane moves the divider (#242).
- DeviceFrame `variant="phone"`: the corners grow with the frame, 32px at 256px wide. Token `--device-radius-ratio` (#245).
- A Label beside a disabled control dims to 50%, like the control (was 70%) (#264).
- `--color-code-muted` is lighter or darker where it was under 4.5:1: dark, Brutal, Comic, Frosted, Metallic, Neon and Stark. Code comments use it too (#258).
- Markdown in a table cell never loads pictures. Blank lines no longer split a list, and a list may follow a paragraph line directly (#243).
- A side Drawer stays mounted for its exit motion, as the bottom sheet does (#250).
- `tokenizeCode` returns one entry per source line, the last empty one included.

### Fixed
- Code highlighting lost characters: in YAML spaces, comments and the ends of values (`30s`, dates), in CSS the text before a pseudo-class (#260, #261).
- Drawer `side="left"` and `"right"` slide in and out (#250).
- CalendarHeatmap shows no giant cell when a hidden page is shown again; ProgressRing, RangePlot and SelectionBar keep their measure while hidden (#254).
- A Tooltip in a second window opens while the first window is hidden (#255).
- SettingsRow `align="center"` centres in the phone layout too (#263).
- The name of a disabled Switch, Checkbox or radio greys with it, also when it comes first, in SettingsRow and in FormField (#264).
- Slider `snap="release"`: the glide never starts behind the knob (#265).
- DeviceFrame `variant="window"` shows three window buttons, not six (#245).
- The Comparison divider stays under the pointer after leaving the box (#242).
- Markdown links no longer accept `javascript:` written with a tab or control character in it.
- CommandPalette with `groups`: Enter picks the highlighted row when the groups reorder the actions.
- Alert and Markdown wrap a long unbroken word; a SequenceDiagram note is at least as wide as its longest word.

## [2026.12.9] - 2026-12-29

### Added
- `NumberStepper`: a small number between a minus and a plus, with `spinbutton` keys and hold to repeat (#235).
- Input `overflow="fade" | "glide"`: how a value longer than the field looks while it is not focused. Token `--input-overflow-fade` (#232).
- Button `progress` (the surface fills as work advances; the button is not disabled by it) and `reserveLabels` (the button keeps the width of its longest label). Tokens `--button-progress-*` (#233).
- ChoiceCard `layout="tile"`: a small picture above a centred name (#236).
- BarChart `bare` (columns only), `current` and `categoryLabels`; ChartFrame `currentX`; `chartToneFill` is exported (#237).
- Chart tones `success`, `warning` and `danger` for Meter, Legend, RangePlot and BarChart series (#229).
- Legend `columns` and Meter `legendColumns` (#230). ProgressRing `size="lg"` and `center` (#234).
- DrawerContent `bordered={false}` leaves out the bottom sheet's outline (#227); `width="full"` lifts its 42rem cap (#228).

### Changed
- **Drawer:** a swiped bottom sheet calls `onOpenChange(false)` once it is off screen, 120-280ms after release, not on release. An app that keeps it open gets it back (#238).
- Edge fades of horizontal ScrollArea, SegmentedControl and Tabs grow with the scroll distance, up to `--fade-edge`, instead of appearing at once (#231).
- SplitPane panes render again only when their leaf's data or `renderLeaf` changes: keep `renderLeaf` stable (`useCallback`) and list what it reads (#225).
- `scripts/check-placement.mjs` lists its known cells and fails only for new or worse ones (#225).

### Fixed
- Tooltip, Popover, DropdownMenu, ContextMenu, Select, Combobox and MultiSelect open, close and take the focus in the window their trigger is in (`window.open`, picture-in-picture); components measure with that window's observers and frames (#241).
- A Drawer or Dialog reopened while it closes no longer has its overlay on top, and the press that reopens it no longer closes it (#240).
- A swiped sheet leaves at the finger's speed without stalling; a flick is measured over its last 80ms (#238).
- TagInput with values is as high as an Input while it is not focused (#226).
- Image with `previewSrc` no longer shows an empty picture for a moment when the preview is missing (#239).
- SplitPane and SidebarContainer dividers no longer jump when pressed; the sidebar's keyboard resize works (#225).
- A Popover, Combobox or MultiSelect with `closeOnScroll` opens again after a scroll closed it.
- BarChart accepts two categories with the same name.

## [2026.12.8] - 2026-12-22

### Added
- MediaCard and MediaRow `titleLead` and `titleLeadLabel`: a small mark before the title, as tall as the capitals. On a centred card the name stays centred and the mark hangs in front of it; a long name truncates, the mark never does (#224).
- SegmentedControl: `iconOnly` on a single option, for one icon among text options. TabsTrigger: `icon` and `iconOnly`. The label becomes the accessible name and the tooltip (#216).
- Combobox, MultiSelect, PopoverContent, DropdownMenuContent and ContextMenuContent `closeOnScroll`: close when the page or another ancestor of the trigger scrolls. Modal menus lock the page, so wheel and touch need `modal={false}` there (#220).
- Combobox and MultiSelect `minRows` and `updatePositionStrategy`; exported types `PopoverContentProps`, `DropdownMenuContentProps` and `ContextMenuContentProps` (#220).
- SortableList `onSortStart(key, index)`, called before the rows are measured; `onReorder` may return a promise, and a rejection restores the old order at once (#215).
- Button `size="icon-xs"` (20px), and a development warning when an icon size gets a text child (#222).
- `--backdrop-filter` token (default `none`), the whole value Card and `backdrop-blur-ui` apply (#223). `--field-text-lift` token, how far the text of a native field is raised; `0px` turns it off (#213).
- AGENTS.md rule for where things sit, "A symbol is an icon" in `references/rules/icons.md`, and `node scripts/check-placement.mjs`, a pixel check run by hand (it needs a Playwright you supply) (#217).

### Changed
- **Custom themes with a blur:** a theme or override that sets only `--backdrop-blur` must also set `--backdrop-filter: blur(var(--backdrop-blur))` in the same rule, or it shows no blur (#223).
- Combobox and MultiSelect open below and shrink to the room there; they open above only when fewer than `minRows` (4) rows fit below and there is more room above. The side is kept until the list closes (#220).
- Popovers follow their trigger on scroll, resize and layout changes, no longer on every frame. Pass `updatePositionStrategy="always"` for a trigger moved by a transform alone (#220).
- SortableList holds the dropped order until `items` follows (at most 3s, or 3s after a returned promise resolves). No other move starts meanwhile (#215).
- SeekBar has no side padding for a round thumb: its track ends sit 1px inside its box. RangeSlider's drawn track reaches its box edges; its thumbs have not moved (#214).
- Underline tab labels sit 1px lower, on the middle of the tab, and `Badge size="control"` text is no longer lifted (#213).
- MediaCard's focus ring is drawn inside the card, so a clipping parent cannot cut it (#218).

### Deprecated
- Button `size="xs"`: an alias of `icon-xs` with the same look. For a text use `compact` (#222).

### Fixed
- A Tooltip no longer uses up the Esc meant for the Dialog, Drawer, Popover, Select or menu under it: one press closes both (#219).
- A trigger that shrinks while pressed no longer moves its open list (#220).
- Card, menus, dialogs, fields and buttons no longer set `backdrop-filter: blur(0px)`, which switched off every backdrop blur inside them. Card takes its blur from a class, so `className` can override it (#223).
- Button `blur={false}` drops the blur in themes that have one; it had no effect there (#223).
- SettingsRow `controlSize="auto"` gives a Slider its own full-width line on phones (#221).
- MediaRow's keyboard focus ring goes round the whole row, actions included (#218).
- SortableList: a pointer move no longer renders every row, the dragged row is raised with `dropIndicator={false}` too, rows move aside by the dragged row's own height, and an app whose data follows later shows no frame of the old order (#215). Graph: dragging or panning renders only the nodes that changed (#215).
- Input and field text sits in the middle of its box with Inter and Plus Jakarta Sans. Switch knob gaps are equal at every root font size, and the knob stays in its track under `dir="rtl"` (#213).
- Icon-only SegmentedControl segments have an accessible name, and their tooltip opens on keyboard focus (#216).
- Canvas zoom buttons draw their marks instead of typing them (#217).

## [2026.12.7] - 2026-12-19

### Added
- StatCard and StatGrid `iconPlacement="label"`: the icon sits in the label's row only, so the lines below use the tile's full width (#209).
- ChoiceCard `badgePlacement="title"`: the badge follows the title instead of sitting at the row's end (#210).
- Combobox and MultiSelect `searchFocus="fine-pointer"`: on a touch screen the list takes the focus on opening, so no keyboard covers it; and `align` (`start`, `center`, `end`) for the popup (#211).
- CalendarHeatmap `minRow` (least row height in fluid mode, cells centred) and `startLabel` (names the first column's month) (#212).

### Changed
- StatGrid `tiles="dashboard"` puts the icon beside the label only; `iconPlacement="beside"` restores the old place (#209).

### Fixed
- ChoiceCard: a picked card has one accent border at its edge instead of two lines, and its tint and hover fill sit behind the content (#210).
- ChoiceCard: pressing the `media` picture now presses the card; buttons and links inside the media keep their own press (#210).

## [2026.12.6] - 2026-12-19

### Added
- TagInput and AutocompleteInput `suggestOnEmpty` (default true): with `false` the list opens only while text is typed, or on ArrowDown, never on focus or after a value is added (#199).
- Marquee accepts nodes, not only a string: each link inside is one Tab stop, the line pauses under the pointer or the focus, and the loop's second copy is `aria-hidden` and `inert` (a click on it reaches the same link) (#200).
- `--color-slider-track`: optional token for the tracks of Slider, RangeSlider and SeekBar; unset, they keep the secondary colour (#201).
- Drawer `size="screen"`: covers the whole window edge to edge, with no corners, border or safe-area padding (#207). DrawerHeader and DrawerFooter `divider={false}` (#202).
- MediaRow `muted`: a past or finished item has a quieter cover and text, full-strength `meta` and `actions`, and stays usable (#203).
- Image `previewSrc`: a small version shows at once, gives way to `src` with no empty frame, and stays if `src` fails (#208).

### Changed
- Switch answers touches in a 44px area around its centre on touch screens; its look is unchanged (#205).

### Fixed
- Dialog, Drawer and Popover that start with a SegmentedControl focus the picked segment instead of the first one; the control now exposes a single tab stop (#206).
- Drawer and Dialog draw no browser outline when the panel itself takes the focus (#204).

## [2026.12.5] - 2026-12-18

### Added
- Combobox: `popupWidth` (CSS length or `"trigger"`, viewport-capped), `listHeight` accepting any CSS length or expression, `density="compact"`, `groupSeparator`. MultiSelect: `popupWidth`, `listHeight`, `density` (#191).
- `KeyValueEditor` pattern: a controlled editor for name/value rows with preset chips, secret values and a stored-secret flow ("Saved" placeholder, kept while empty), stacking by its own width (#195).
- CalendarHeatmap: `gap`, `cellBorder`, `cellRadius`, `labelSize` (`"2xs"`, 11px), `monthLabels="below"`, `endLabel`, `trailing="empty"`, and `levels` as an explicit opacity array. `minCell` documents fitting 26 weeks on a phone (#182).
- LevelMeter: `curve`, `gain`, `startBin`, `restMode`, `barRadius` (real bar boxes when not a pill), `gap`; `source` also accepts a getter or ref read when `live` turns on, with a bounded one-second retry (#190).
- Badge `ringTone="surface"` for the count ring and `removeHover="strong"` (#184). ButtonGroup `outline="group"`: one border and fill on the group, dividers inside the items (#185). Slider `resetSlot`, `resetSize`, `bubbleFade` (#186). StatusDot `size="xs"` and Button `indicator`, a corner dot (#193).
- StatGrid `tiles="dashboard"`: one switch for dense KPI tiles (16px icons, tabular numbers, one-line text, neutral down/flat, change over detail), a per-breakpoint `columns` map and `gap` steps. StatCard `delta.direction="flat"`, `labelWrap`, `valueWrap`, `footerGap` (#183).
- Meter `segmentShape`, `legendSize`, `legendTone`, `legendValueTone`; Legend `size="compact"`, `tone`, `valueTone` (#180).
- RangePlot `dotSize`, `halo="surface"`, `rail`, `range="soft"`, `minGap`, `edge`, `layout="inline"`, `columns="fixed"` with `labelWidth`/`valueWidth`, `columnGap`, `labelSize`, `valueSize`, `labelTone`; new `--text-2sm` (13px) token (#181).
- MediaRow `tickAlign="end"` (the tick sits at a fixed edge on every row) and `tickRestTone="border"`, the latter also on MediaCard (#187). SelectionBar `gap="responsive"` and `countMaxWidth` (#188). ChoiceCard `padding` accepts a spacing step (`3.5` = 14px) and `mediaGap="md"` (#189). AmbientBackdrop `color`, used when `src` is empty, with no fade between colours (#194).
- `Toaster shape="pill"` (one-line pill toasts) with `maxWidth`, `pauseOnHover`, `pauseOnFocus`, `pauseOnWindowBlur`, `showClose` and `dismissOnTap` (#192). Tooltip keeps line breaks in its text (#196).
- SettingsRow/SettingsSection `controlSize="auto"`: on a phone each control is classified by what it is (radio group, slider, textarea and text input take their own line; switch, checkbox, number, button and menu trigger stay beside the name); `data-wide` / `data-short` override, and a short control's description sits beside it (#178).

### Changed
- DropdownMenu, ContextMenu and Select items (including checkbox, radio and submenu rows) size bare svg icons to 16px, non-shrinking, by default. An icon with its own size class keeps its size; `sizeIcons={false}` restores the old behaviour. Items with `media` stay opt-in (#179).
- TagInput: a duplicate (or a value past `max`) keeps the typed text instead of silently clearing it; the existing chip is briefly outlined and it is announced (#198).
- TagInput `enterHint` overlays the end of the typing line, so it never moves chips or changes the field height; hidden for a duplicate (#198).
- Badge and TagInput chip remove button: 4px radius (except `sm`), and a 20% hover on soft chips so it shows on their tint (#184).

### Fixed
- CalendarHeatmap fluid weekday names no longer stretch rows when the cell is smaller than the text (#182).
- ChoiceCard `aria-label` names the card instead of being overridden by the title; a caller's `aria-labelledby` wins too (#189).
- Drawer `dragArea="content"`: a drag can start on a button or link and swallows the click that follows; a plain tap still presses (#197).
- NavList and Tabs `indicator="slide"` glide straight to the current item's final box when items animate their size (also in a list sized to its content), on the item's own duration and easing; the indicator no longer jumps to the new item's start box after a parent re-render (#177).
- SettingsRow: on a phone, a short control too wide to sit beside the setting name wraps under it instead of squeezing the name below `--width-settings-label-min-phone` (10rem) (#178).

## [2026.12.4] - 2026-12-10

### Added
- StatCard/StatGrid grid-fit options: `iconSize="sm"` (16px icon), `numerals="tabular"`, `detailWrap="truncate"` (one-line detail with `title`; `<b>` foreground semibold), `prefer="delta"|"detail"` (show one of the two lines); `StatCardDelta.wrap="truncate"` (one-line delta) and `StatCardDelta.tone="muted"` (down/flat neutral instead of danger).
- MediaRow/MediaCard selection options `selectedBorder` (keep the primary border on picked items), `tickSize="lg"` (24px tick, 2px border) and `tickShape="round"`; Checkbox `shape="round"`.
- SelectionBar: action `menu` (opens a DropdownMenu; a submenu when folded into overflow), `enabledWhenEmpty`, `selectAllIcon` (Select all as a visible icon action), `countWeight="semibold"`, `closeIcon` / `moreIcon` overrides.
- ChoiceCard: standalone toggle mode (`selected` + `onSelectedChange`, `aria-pressed`, click again to un-select), `media` slot with `mediaAspect`, and `radius`, `padding`, `hover="surface"`, `titleWeight="semibold"` options.
- Combobox: `searchVariant="boxed"`, `selectedStyle="plain"` (accent check, no fill), `matchTriggerWidth` for custom triggers, `listHeight="available"`. MultiSelect: `searchVariant="boxed"` (shared `MENU_SEARCH_ROW` / `MENU_MARK_ACCENT` in DropdownMenu.styles).
- Badge `removeIcon` and `removeHover` (`tint` | `danger` | `soft`); Slider `bubblePadding="compact"`, `bubbleOffset` and `resetPlacement="end"`; ButtonGroup `size="36"` and `variant="tint"`; Button `variant="dashed-row"`, `size="row"` and `blur={false}`.
- Token `--text-trim-lift-numeric` for digit-only slots (0.9px under Plus Jakarta Sans).
- LevelMeter: `height`, `restLevel`, `restTone="faint"`, `intensity="soft"`, `mapping="linear"` (one FFT bin per bar).
- Meter and RangePlot: `primary` and `muted` tones via a shared `ChartToneToken` / `chartToneBg` (Legend swatches too). Meter: `height`, `shape="square"`. RangePlot: `guides`, `rowHeight`, `valueWeight`, `valueTone`, `halo`.
- CalendarHeatmap: `fluid` mode (square cells filling the width, weeks fitted to `minCell`, capped by `maxCell`), `weekdays` label options, `levels` up to 8.
- CalendarHeatmap `trailing="wrap"`: the cells after `end` repeat the first column's weekdays a cycle back (53 weeks: the same dates a year earlier), so the grid is a full rectangle; repeats are hidden from assistive tech and skipped by the keyboard.
- NavList and Tabs sliding indicator: `indicatorRounded` (rounded ends via translate + width/height, no scale distortion) and `indicatorThickness` (`thin` | `default` | `thick`).
- Collapsible `textSize`; SettingsSection `actionsInline`; SettingsRow `descriptionBeside` and `phoneControlWidth`.
- DropdownMenuItem and ContextMenuItem `sizeIcons` (16px non-shrinking svgs) via the shared `menuItemClass`.

### Changed
- StatCard root is `min-w-0`, so a long value no longer widens a StatGrid column (no visual change in isolation).
- `ChoiceCardProps.value` is optional (only used in radio mode).

### Fixed
- ButtonGroup no longer clips a corner count badge on an item.
- Badge `size="count"` digits are optically centred in Plus Jakarta Sans (they sat ~0.9px low).

## [2026.12.3] - 2026-12-10

### Fixed
- Switch, Slider, RangeSlider/SeekBar thumbs, Kbd and the Comparison handle draw a tight control-tier shadow (new `--shadow-control` / `--elevation-control`, themed in dark, brutal, comic, metallic, neon, contrast) instead of a large diffuse halo (the Switch used Tailwind's stock `shadow-lg` since its first version).
- Select and FieldTrigger values are cap-centred once (the trigger no longer trims the Radix value span around an already-trimmed item label); icon-plus-text Select rows are trimmed and top-aligned, so they are 32px like other rows instead of 34–35px; Combobox's built-in trigger is cap-centred.
- Tabs triggers no longer jump when activated: they transitioned `all` properties, so the filing tab's padding/border swap animated and the label bobbed; only colours, shadow and opacity transition now.
- DropdownMenu, ContextMenu, Select, Combobox, CommandPalette, MultiSelect, AutocompleteInput suggestions and FindWidget text buttons centre plain-text labels on cap height (they read ~1px high); row heights unchanged. ContextMenu and MultiSelect labels truncate with a `title`.
- Full-width filing Tabs share one 1px edge between tabs and end flush with the panel.
- FindWidget fits containers narrower than its 20rem width: capped to the container, the query field keeps a minimum width, and the zero state shortens to a red "0".
- `cn()` dropped a colour class placed next to the library's own `text-trim`, `text-trim-cap`, `text-trim-line` or `text-wrap-prose` utilities (tailwind-merge read them as text colours). SettingsRow descriptions lost `text-muted` in 2026.12.2; the same could hit any `cn("text-<colour> text-trim…")`. These utilities now have their own merge groups, and a new `check-cn` validation step fails if a future custom utility collides.
- Button no longer turns a whitespace-only child (`<Icon /> <span>Label</span>`) into a space-wide item; the icon-to-label gap is back to its 2026.11 width (regression in 2026.12.2).

## [2026.12.2] - 2026-12-09

### Added
- **InputGroup** (new) — one bordered box joining a field with content-sized leading/trailing addons (text, a unit, a Button or a menu trigger) behind a divider, one focus ring, sizes sm/md, default/filled, invalid, disabled (#173).
- **Dialog** — `DialogBody`, the scrolling middle between a fixed header and footer (optional `fade`); `DialogContent` `showClose` / `closeLabel` (same names as Drawer). ConfirmDialog passes `showClose` through and scrolls a tall body (#162, #170).
- **ActionBar `position="static"`** keeps the bar in the document flow, progress line still on its top edge (#172).
- **TagInput** `trailing` slot (same measured padding as Input) and `enterHint`, a ↵ key cap shown only while there is draft text (#153).
- **SettingsRow / SettingsSection** `align` ("start" | "center") and `controlSize` ("short" | "wide"): below 36rem a short control stays on the name's line and a wide one takes its own full-width line (#163, #166).
- **Collapsible `size`** ("sm" default | "md"), matching Button sm/md (#167).
- **`fitOptions`** on SelectTrigger and FieldTrigger (label list) and Combobox (boolean): the trigger keeps the width of the widest option (#168).
- **`indicator="slide"`** on NavList and the underline TabsList: one indicator glides to the current item (instant under reduced motion), via the shared `useSlidingIndicator` hook; **NavListItem `collapsed`** animates its label open and shut (#165).
- **MediaRow / MediaCard** `titleSuffix` (a secondary part of the title in the subtitle style, one shared ellipsis) and `disabled` (dimmed, `aria-disabled`, `onSelect` still fires) (#150, #159).
- **SortableList `dropIndicator`** (on by default, visible only while dragging): an accent insertion line at the drop point and a raised dragged row; `SortableItemState` gains `dropBefore` / `dropAfter` (#151).
- **Tooltip** reading-width cap (`--width-tooltip-max`, 18rem, within the viewport) with `text-wrap: pretty`; also applied to ChartFrame's hover tooltip (#154).
- Utilities `text-trim-cap` (exact cap-height centring) and `text-wrap-prose` (no lone last word; balance where `pretty` is unsupported).

- **Selection mode** for MediaRow and MediaCard: `selectable` (a cover checkbox on hover/focus), `selecting` (the end slot becomes a same-width tick, a tap toggles), `selected`, `onSelectedChange`, `selectLabel`; picked tint distinct from `active`. **`useRowSelection`** adds Shift/Ctrl/Cmd-click, touch long-press with drag-to-pick, and Esc (#174).
- **SelectionBar** (new pattern) — contextual bar for picked items: count with a polite live region, clear (×, Esc), icon actions with tooltips that fold into a menu when narrow, Select all, extra menu items, roving keyboard focus; `bar` / `plain` variants (#175).

### Changed
- Tabs triggers, NavList items and EditorTabBar tabs centre plain-text labels on cap height at unchanged box sizes (new `text-trim-line` utility for labels that may wrap).
- MediaRow/MediaCard "start selecting" affordance is a scrim over the cover with a centred checkbox (`--cover-select-scrim-strength`).
- **Bundle size**: `dist` now imports each external module once per file, and module-level presets (TexturedSurface SVGs, Slider, LevelMeter, connection-line arrowheads) are tree-shakeable. A `{ Button, Input }` bundle went from 59.8 kB to 38.0 kB.
- Base styles: running text uses `text-wrap: pretty`, headings `balance`, form fields `wrap`; short-text slots (Toast, Dialog/Drawer descriptions, EmptyState, SettingsRow/Section, Alert, Stepper, ChoiceCard, StatCard) avoid a lone last word in Firefox too (#164).
- DialogContent is capped at the viewport height; DropdownMenu and ContextMenu content scroll within the available height instead of running off screen (#162 sweep).
- Tooltip with empty `content` renders only its trigger.

### Fixed
- Input and InputGroup text prefixes/suffixes share the field's baseline in every font (were 1px apart in serif and Plus Jakarta).
- Filing Tabs: the active tab joins the panel with no notch or corner gap (also with a trailing slot and in translucent themes); adjacent tabs share one edge; a full-width list squares the panel's top-end corner.
- Button labels, Select/FieldTrigger values, the Avatar initial and the Collapsible title sat ~1px high at 40px and above; now centred on the capitals in Chromium/Safari (#157, #158, #167).
- Tooltip no longer opens on touch- or pointer-originated focus, and stays shut after its trigger's menu or popover closes until the pointer leaves and returns; keyboard focus still shows it (#156, #171).
- Input keeps one element tree when `leading`/`trailing` flips between a node and `null`/`false`, so focus and caret survive (#161).
- A wide SettingsRow control no longer squeezes the label to one letter per line: the label keeps at least `--width-settings-label-min` and the control wraps below (#155).
- SegmentedControl `fullWidth` cells shrink their padding before truncating a label that would fit (#160).
- `SortableList dragFrom="row"` starts on a clickable MediaRow (and NavList items) via `data-row-main`, while a click still selects (#152).
- Image stays invisible until loaded, so a missing picture never flashes the browser's broken-image icon; Avatar benefits too (#169).
- Global scrollbar styling applies only to non-coarse pointers, so touch devices keep native overlay scrollbars (#149).

## [2026.12.1] - 2026-12-02

### Added
- **ChoiceCard / ChoiceCardGroup** (new pattern) — whole-card single choice on the Radix radio group: leading mark, badge, description and a footer pinned to the bottom so a grid row shares its lines; accent border + soft tint when selected, focus ring on keyboard focus, disabled state. The card content stays outside the radio, so a leading control (a play button) never selects the card (#147).
- **LevelMeter** (new) — live audio bars from an `AnalyserNode` (`source`, `live`, `bars`, `size`, `tone`). Its own requestAnimationFrame loop clips full-height pill bars with `clip-path`, with no React renders per frame; log-spaced bands (~50 Hz–16 kHz) with headroom; the loop stops when not live, without a source, in a hidden tab, off screen or with reduced motion, and the bars rest as short pills. Tokens `--spacing-level-meter-sm/md/gap` (#148).

## [2026.12.0] - 2026-12-02

### Added
- **ButtonGroup** (new) — a joined fixed-height bar of Buttons: one border, dividers, outer radius only; `size` sm/md; width stays fixed when an item swaps to a ring or spinner (#137).
- **Meter** (new) — proportional stacked bar (`items`, `max` with a remainder track, xs/sm/md, optional legend), one `role="meter"` whose value text lists every part (#138).
- **CalendarHeatmap** (new) — day-by-day year calendar: weeks by weekday, `weekStart`, month labels, pinned weekday labels, Less/More key, keyboard-navigable grid with tooltips; timezone-independent date math; fixed `--radius-cell` token (#139).
- **RangePlot** (new) — dumbbell plot (filled dot, ring, line per row), linear or log axis with ticks that thin to fit, a dash for missing values (#145).
- **FieldTrigger** (new) — a closed Select trigger's look on a plain button, for Popover / Combobox pickers that sit among Selects (#129).
- **SelectGroup / SelectLabel / SelectSeparator** — labelled sections in a Select list (#129).
- **Combobox option `action`** — `{ icon, label, onAction }`: a per-option button beside the row that runs without picking or closing; ArrowRight + Enter from the keyboard; always visible on touch (#129).
- **DropdownMenuItem `media` and `description`** — a 32px leading tile and a truncating second line (#144).
- **Button `variant="ghost-danger"`** — quiet destructive action, with a new text-legible `--color-danger-text` token in every theme (#140); **`variant="dashed"`** for "add another" rows (#141).
- **Badge `size="control"`** (32px, beside `Button size="sm"`, works with `onRemove`) (#130) and **`size="count"`** (16px corner count with a surface ring, `--text-2xs` token) (#134).
- **Slider `readout="bubble"`** — value label over the thumb on hover, focus and drag; follows the live knob during a `snap="release"` drag (#127).
- **TabsList `fullWidth`** — equal tabs that fill the list, label and trailing mark centred together; with `scrollable` falls back to natural widths (#128).
- **StatCard `detail` and `footer`** — a neutral third line, and a bottom-pinned slot that lines up across a StatGrid row; StatGrid items forward both (#142, #143).
- **SettingsSection `actions`** on the title row (#136); **MediaRow `subtitleLeading`** before the subtitle text (#135); **MediaCard `align="center"`** (#146).
- **Legend** items take an optional `value`, and `token` is optional (a track swatch).
- **SelectContent `width`** — `"trigger"` (default: exactly the trigger's width, min 8rem; long options truncate with the full text on hover), `"content"` (grows with the longest option up to the available space, the previous behaviour) or any CSS length.

### Changed
- **ContextMenu** — shares DropdownMenu's surface, item and separator styles (`DropdownMenu.styles.ts`), so the two menus can't drift apart; its showcase moved onto the DropdownMenu page.
- **Select list width default** — the list now matches the trigger's width instead of growing with long options; pass `width="content"` for the old behaviour.
- **Combobox list** — rows, group labels and separators now use the Select / menu list style: the selected option is a trailing check only (no fill, ring or bold), the active row gets the menu hover fill (#133).
- **Button `iconPlacement="edge"`** — reserves room only on the icon side: the label stays centred while it fits, slides toward the free side, then truncates (#132).
- **Slider** thumb sizes come from `--spacing-slider-thumb-sm/md` (same sizes); **StatCard** label and value wrap long unbroken text instead of overflowing.
- Button+Input bundle budget 58 → 60 kB.

### Fixed
- **TabsList pills** — trailing content on the active pill (a checked Switch, a primary Badge) is drawn inverted so it no longer melts into the fill.
- **FieldTrigger** value truncates on one line; its demos moved onto the Select page. **Combobox** list has no side inset and Select/Combobox separators no longer overflow sideways, so a FieldTrigger + Combobox matches a Select exactly.
- **Button ghost / ghost-soft** no longer blur at rest, so they don't show a dark square on tinted surfaces; they still frost on hover, press and focus (#131).

## [2026.11.6] - 2026-11-30

### Added
- **Button `icon` + `iconPlacement="edge"`** — the leading icon is pinned to the start padding and the label is centred on the whole button (it reserves the icon's width on both sides and truncates), so equal-width buttons share one label centre line (#116).
- **Combobox `groups`** — optional group labels and `collapsible` groups shown as one "Label · count ⌄" row that expands in place; a search filters every group and opens a collapsed group when it matches inside. `trigger` opens the picker from any element (a Button), with the search field inside the popup; `searchPlaceholder`, `popupClassName` (#120).
- **Drawer (bottom) `dragArea="content"`** — a downward drag anywhere in the sheet dismisses it while its content is scrolled to the top. Controls, sliders, `touch-action: none` elements (SeekBar) and `[data-no-drag]` keep their own gestures; images never start a native drag. **`grabber="overlay"`** draws the handle over the content so a full-bleed cover reaches the top edge (#118, #126).
- **Edge fade on sideways scrollers** — `SegmentedControl` and `TabsList` with `scrollable` get `fade` (default on): a position-aware CSS-mask fade only on the edge(s) with more content past them, RTL-aware, `--fade-edge` token. `ScrollArea` `fade` with `orientation="horizontal"` is now position-aware too (#122).
- **SortableList `dragFrom="row"`** — whole-row drag: mouse after a 5px move, touch after a 400ms hold (a quick swipe still scrolls); plain clicks still activate the row, buttons/links/inputs/menu items and `[data-no-row-drag]` never start a drag, and the keyboard handle stays available, visually hidden until focused (#125).

### Changed
- **Picker search rows** — Combobox, MultiSelect and CommandPalette search fields are part of the popup instead of a filled box placed on it: a search icon aligned with the items, no fill or border, a divider below. New `Input variant="bare"` for fields embedded in a surface that draws the box.
- **Toolbar filter chips** — built on Badge's removable mode (`onRemove`), so they get Badge's padding and 24px remove target instead of a hand-rolled button in tight end padding.
- **Select, DropdownMenu, ContextMenu items** — equal 12px insets; the selected mark of SelectItem and menu checkbox/radio items moves to an always-reserved 16px trailing slot. Select item text now shares the trigger's left edge and the check sits under the chevron; the list is at least as wide as the trigger (#116).
- **Combobox options** — the same 12px insets and trailing check; the active option shows a ring as well as a background; the list scrolls at `--spacing-picker-list` (#120).
- **`cn()`** — tailwind-merge now recognises the library's spacing tokens (`p-panel`, `gap-inline`, `mx-stack`…), so a caller's `p-0` overrides a component's `p-panel` instead of both classes surviving (#118, #126).

### Fixed
- **SegmentedControl** — in a container narrower than its segments the group stops at the container and the labels truncate inside its border instead of spilling past it (#115).
- **Badge** — number-only content (counts, durations) gets no `text-trim` lift, which was pushing digits up (#119).
- **Select on touch** — tapping the trigger while the list is open closes it instead of closing and immediately reopening it (#117).
- **Escape in overlays** — with an AutocompleteInput or TagInput suggestion list open inside a Dialog, Popover or Drawer, Escape closes the list first and the overlay on the next press (#124).
- **`scrollbar-none`** — the global scrollbar styling moved into `@layer base`, so `scrollbar-none` (scrollable SegmentedControl/Tabs) and app utilities now override it (#121).
- **Default border colour** — `styles.css` sets `border-color: var(--color-border)` in `@layer base`, so parts with a bare `border` (Dialog, SelectTrigger, Toast…) no longer draw the text colour under Tailwind v4 (#123).
- **`cn()` and spacing tokens** — a caller's `p-*`, `gap-*` etc. now replace a part's `p-panel`/`gap-inline` (e.g. `PopoverContent className="p-1"`, `DrawerHeader className="p-0"`) (#126). Note: a numeric spacing class you pass that used to be silently overridden by a token now applies. CardContent/CardFooter padding is now `p-panel not-first:pt-0`, so a caller's `p-*` applies evenly.

## [2026.11.5] - 2026-11-29

### Added
- **Slider `readout="inline"`** — the value and reset button sit beside the track in one row, for label | control form grids. `readoutWidth` (default token `--spacing-slider-readout`) fixes the value column so a stack of sliders keeps equal tracks; long values truncate with the full text on hover (#112).
- **SeekBar `keyStep` / `pageStep`** — arrow and Page keys move by their own exact deltas (defaults: `step` and 10% of the range), independent of the scrub `step` (#113).

### Changed
- **RangeSlider / SeekBar marker** — the marker, its handle and the drag ghost move with a compositor-only `transform` instead of `left`, so a live playhead triggers no layout; sub-pixel moves and updates arriving faster than the glide jump instead of animating. The track layers and thumbs are memoised, so a marker-only update re-renders just the marker (#114).

### Fixed
- **DropdownSubmenuTrigger** — the chevron is drawn at the menu icon size (`--icon-size-md`) instead of a 4px speck squeezed by padding inside its svg (#111).

## [2026.11.4] - 2026-11-29

### Added
- **SeekBar** — single-value seek bar with RangeSlider's media look: played and buffered fills, playhead, hover time label. While scrubbing, the playhead and fill follow the pointer smoothly; `onValueCommit` fires once on release and once per keyboard step (#100).
- **Inset label** — `label` + `labelPlacement="inset"` on `Input`, `TagInput` and `AutocompleteInput`: a two-line field with a small muted label above the value. It is a real `<label for>`, the same height in all three fields, and focus, invalid and disabled styles cover the whole box. `FormField layout="inset"` passes it through. New tokens `--height-field-inset-sm/md/line` (#96).
- **Slider** — `snap="release"` (free drag, settles on the step on release), `onValueChange` and `onValueCommit` (once per drag release and per key step, identical in Chromium and Firefox) (#106); `formatValue` for the shown value and `aria-valuetext`, plus an optional reset button (`resetValue`, `onReset`, `reserveResetSpace`) (#101).
- **RangeSlider** — `overlays[].tone` accepts `chart-1` … `chart-8` for categorical spans (#97).
- **Marquee `mode="loop"`** — seamless one-direction loop with `separator`, `gap` and `fadeEdges`; defaults to 40 px/s and only scrolls when clipped (#99).
- **ProgressRing** — `children` draws the ring as a halo around a control without taking layout space (aria-hidden unless labelled); `thickness="thin"` gives a hairline stroke (#104).
- **MediaCard `coverBadge`** — an always-visible badge on the cover (#109).
- **MediaCard `coverBadgePlacement`** — `tab` (default: centred on the bottom edge, same rule on square and round covers), `edge` (on the cover edge with a ring cut-out; `--media-card-ring` sets the ring colour), `scrim` (a gradient label inside the artwork) or `inset` (the corner chip). With `overlayAction` the badge moves to the top edge. Long badges truncate within the cover.
- **Label abbreviation** — opt-in max widths that truncate long labels with an ellipsis and the full text on hover: `TabsList triggerMaxWidth` / `TabsTrigger labelMaxWidth`, `itemMaxWidth` on Breadcrumbs, Legend, StatusBar and NavList (`labelMaxWidth` per StatusBarItem / NavListItem), and `StepperList stepMaxWidth`.
- **MediaRow `playing="paused"`** — the playing glyph frozen, for a loaded but paused track (#108).
- **Badge `onRemove` / `removeLabel`** — removable chip with a 24px remove target, Tab-reachable (#102).
- **Tabs** — `TabsTrigger` `trailing` slot (a sibling of the trigger, so it can hold a button or Switch) and `TabsList` `scrollable` (horizontal-only scroll that keeps the active underline visible) (#103).
- **RangeSlider `markerStep`** — the draggable marker can snap and step finer than the range ends (defaults to `step`) (#110).
- **Stepper `stablePanels`** — every panel shares one grid cell (hidden ones `invisible`, `inert`, `aria-hidden`), so the panel area keeps the tallest panel's height and the Back/Next buttons never move between steps. New tokens `--spacing-stepper-step` and `--spacing-stepper-rail`.
- **SegmentedControl `fullWidth`** — equal-width segments that fill the container (#107).

### Changed
- **MediaRow playing glyph** — centred equal-width bars with a slow staggered animation; static when `playing="paused"` or under reduced motion (#108).
- **Bundle-size budget** for `Button`+`Input` raised from 55 kB to 58 kB to fit the inset label inside `Input` (#96).

### Fixed
- **Slider in Firefox** — thumb and track are styled (`::-moz-range-*`) to match Chromium (#105); `step="any"` is no longer turned into `NaN`; an uncontrolled `showValue` slider shows its real value instead of 0.
- **RangeSlider draggable marker** — pressing the bare track moves the marker to the pointer and continues as a drag (`onMarkerCommit`, and `onSeek` if passed, fire once on release instead of on press); grabbing it off-centre no longer jumps; the label shows the marker's own value during and right after a drag; the marker follows the pointer smoothly and glides between positions like the thumbs (#110).
- **Badge, TagInput chips, SegmentedControl** — label text is optically centred (a `text-trim` utility built on `text-box` trim; Firefox keeps the plain line box). TagInput chips share Badge's remove button and are Badge-sized (22px). An inset TagInput keeps a gap between its label and the chips.
- **SegmentedControl** shows a thin focus ring only for keyboard focus, never on a mouse click (`--focus-ring-width-thin`).
- **Select** — a long value truncates inside the trigger (chevron stays visible, full text on hover); long options truncate and the list is capped to the viewport.
- **Stepper** — an unbroken label, description or error no longer overflows.
- **Showcase** — fixed-width demo content is centred by default; Slider, RangeSlider and SeekBar share one page; old links to a child entry (`#rangeslider`, `#mediarow`, `#image` …) open the right page and scroll to it.
- **Stepper layout** — the horizontal step row is centred with a per-step width cap instead of stretching to the container edges; the vertical connector runs the full height of each step (description and error rows included) and meets the next marker; the primary action keeps the width of its widest label (Continue / Done), so it no longer shifts on the last step.
- **StatusBar** item labels are optically centred (`text-trim`), item height unchanged.
- **ProgressRing** — the arc rotation moved from a CSS transform into the svg, so a halo stays centred on its child at fractional pixel offsets.
- **DropdownSubmenuTrigger** spaces its icon from its label like `DropdownMenuItem` (#98).

## [2026.11.3] - 2026-11-28

### Fixed
- **RangeSlider movement** — a dragged thumb follows the pointer continuously instead of jumping step by step, while the reported value still snaps to `step`; keyboard steps, track clicks and the settle after a drag glide between positions (`--duration-fast`, off under reduced motion).

## [2026.11.2] - 2026-11-28

### Added
- **RangeSlider** — `progress` / `buffered` track layers (outside the thumbs dimmed), `onValueCommit(value, thumb)` on release or 300 ms after keyboard changes, an opt-in `hoverValue` label (with an optional note function) and a draggable, keyboard-operable marker (`markerDraggable`, `onMarkerCommit`, `markerLabel`); without `onSeek`, a track click moves that marker instead of the nearer thumb (#92).
- **Badge `size="sm"`** (~22px, `--density-chip-sm-*` tokens); `TagInput size="sm"` uses it so the field stays 32px with chips, matching `Input size="sm"` (#94).
- **`closeLabel`** on `DrawerContent` and `Toaster` (per-toast override on `ToastData`), default "Close" (#93).

### Fixed
- **SortableList** — a pointer drag past the first or last row now lands on position 1 or N (#91).
- **Drawer and Toast close buttons** had no accessible name; decorative icons in Toolbar and CellType buttons are `aria-hidden` (#93).

### Changed
- **Button icons** — child SVGs without their own size class are sized per button size through `--icon-size-xs/md/lg` tokens (12px in `xs`, 16px in `compact`/`sm`/`md`/`icon-sm`/`icon`, 20px in `lg`/`icon-lg`); an icon with its own `size-*` class still wins. Previously lucide icons rendered at their intrinsic 24px (#69).
- **Button `loading`** — one spinner is centred over the (invisible) content instead of being added beside it, so the button keeps its size; it sets `aria-busy` and no longer adds a second "Loading" name (#70).

## [2026.11.1] - 2026-11-27

### Added
- **`ProgressRing`** — 16/20/24px determinate ring for inline status (`default` / `muted` / `success` / `warning` / `danger`; `0` draws only the track), `--spacing-progress-ring-*` tokens (#90).
- **Button `size="compact"`** — 24px text tier that fits inside an `sm` Input; `xs` stays the 20px icon-only tier (#89).
- **SegmentedControl `segmentMaxWidth`** — optional cap on each segment's label width; longer labels truncate with an ellipsis and a full-text tooltip, so a single long option no longer forces scrolling.
- **SegmentedControl `size="lg"`** (40px, matches Button/Input `md`) and square icon-only segments with size-scaled icons. **StatGrid / StatCard `align`** (`start` | `center` | `end`). **Toaster `container`** prop.
- **New components** — `TagInput` (chips with async suggestions, creation, separator/paste splitting, edit-on-click, live announcements) (#55); `AutocompleteInput` (free text with debounced async suggestions) (#56); `RangeSlider` (two thumbs, `minGap`, shaded overlays, position marker, `onSeek`) (#57); `SortableList` + `SortableHandle` (pointer, touch and keyboard reordering with announcements, no dependency) (#60); `Collapsible` (content stays mounted, `inert` while closed, animated without measuring) (#61); `ActionBar` (sticky bottom bar with `offset` and a `progress` slot) (#85); `Marquee` (scrolls one line only when clipped, reduced-motion safe) (#63); `FormGrid` (#86).
- **Media patterns** — `MediaRow` (cover, two-line text, meta, sibling actions, `active` / `playing`) (#58); `MediaCard` + `MediaGrid` (stretched-button tile with overlay action, auto-fill grid with `empty`) (#59).
- **`AmbientBackdrop` decorator** — blurred, dimmed copy of an image behind any content, cross-fading on change, driven by `--ambient-*` tokens. Not for use inside `Canvas` (#62).
- **Button** — `pressed` / `onPressedChange` / `pressedVariant` toggle state with `aria-pressed` (#65); `icon` (32px) and `icon-lg` (48px) icon-only sizes, `shape="round"`, `variant="ghost-soft"` (#78).
- **DropdownMenu** — `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem` with a fixed indicator column, `closeOnSelect`, and a `trailing` slot on every item (#79).
- **Drawer `side="bottom"`** — bottom sheet with `size="auto" | "full"`, grab handle, swipe to dismiss and safe-area padding; `DrawerContent` `showClose` (#64).
- **Image `fallback`** — same-box fallback when `src` is empty or fails, retried when `src` changes; `onFallback`; `loading="lazy"` by default (#66).
- **Toaster `offset`** — `--toast-offset-top` / `--toast-offset-bottom` variables and an `offset` prop, safe-area aware; `data-slot="toast-viewport"` (#75).
- **FormField `layout="inline"`** — label and control columns shared across rows inside `FormGrid` (`labelWidth`) (#86).
- **CodeBlock `size`** — `xs` | `sm` | `inherit`, plus a `--code-block-font-size` token (#54).
- **Progress** — `size` (`xs` 2px flush, `sm`, `md`) and `segments` multi-cell fill (#83). **StatGrid** — `density="compact"` and `responsive="container"` (#87). **Toolbar** — opt-in `searchGrow`, `metaAlign="end"`, `renderChip` (#84). **SegmentedControl** — `scrollable` (#81).
- **FileDrop** — `label` / `hint` / `dragLabel` / `icon` / `successLabel` / `busyLabel`, `busy`, controlled `state`, `successDuration`, `onReject`, and keyboard access (#72, #73).
- **PopoverAnchor** export (#80). **Select** accepts an empty-string item value and shows its label (#74).
- **Tokens** — `--color-primary-soft`, `--color-fg-soft`, `--font-display`, `--spacing-safe-top/bottom/left/right`, `--z-sticky`, plus a `scrollbar-none` utility (#82).
- **Bundle-size gate** — `scripts/check-bundle-size.mjs` in `npm run validate` (a Button + Input import must stay under 55 kB); method in `references/bundle-size.md` (#77).

### Changed
- **Toast** — one clean default look for every variant: elevated surface, 1px border, shadow and a small status icon; no accent bar, no colour block. The previous full-bleed fill stays available as `tone="solid"`. The toast viewport is portalled to `document.body`, so toasts layer above isolated or transformed containers.
- **Marquee** — travels at a steady speed with pauses at both ends on its own compositor layer; default speed 30px/s. Previously every instance ran on a fixed 8s duration, so long text moved too fast and stuttered.
- **Showcase** — Image, MediaRow, MediaCard and MediaGrid share one "Media" page; demos that hugged the card's start edge are centred.
- **`react` / `react-dom` are peer dependencies** (`^19.2.0`) instead of dependencies (#76).
- **Tree-shaking** — the build marks component factories pure and folds `displayName` into declarations, so an app importing only `Button` + `Input` ships ~37 kB instead of ~460 kB. DOMPurify is lazy-loaded by the HTML cell, which shows escaped source until it loads (#77).
- **DropdownMenuItem** has a `gap-inline` between children and truncates a plain-text label (#79).
- **Card** — `CardContent` / `CardFooter` as the first child get full top padding (#71).
- **FileDrop** — the success state clears after 2 s (`successDuration`) and on the next drag-over (#73).

### Fixed
- **StatGrid compact** — long values and labels truncate inside their column instead of spilling over neighbouring figures.
- **Theme shadows** — Tailwind v4 copies a `--shadow-*` theme value into the `shadow-*` utility at build time, so every theme's and the default `.dark` block's shadow overrides (including #38's) never reached the components. `--shadow-*` now points at runtime `--elevation-subtle/card/elevated` variables, which themes override. Toasts use the tighter card shadow with a larger gap so stacked toasts don't smudge.
- **Input** — leading/trailing slots pad the field by their measured width, so a wide add-on (a `.flac ▾` menu trigger) no longer overlaps typed text; existing hints and units keep today's padding (#88).
- **MediaRow** — the `playing` indicator no longer draws on top of the fallback icon.
- **Input** — `leading` / `trailing` icons no longer paint underneath the field in themes with `backdrop-filter` (#68).
- **FileDrop `accept`** — parses comma lists and `.ext` tokens like the platform, matches extensions case-insensitively, accepts files with an empty MIME type by extension, validates per file (#72).

## [2026.11.0] - 2026-11-17

### Added
- **Thread** — `Thread` / `ThreadStop` (+ `threadVariants`): a plain vertical rule with open-ring stops for career histories, step lists and outlines. `tone` (`default` | `accent`), `size` (`sm` | `md`); a stop takes `label`, `meta`, `headingLevel`, `current` (filled marker + `aria-current="step"`) and a body. Empty `Thread` renders nothing. New tokens `--spacing-thread-stop-sm` / `-md` / `--spacing-thread-rule` (#52).
- **Stepper `variant="segmented"`** on `StepperList` — "Step n of N · label" plus one bar segment per step, for narrow containers such as a 5-step dialog where numbered markers clip. Same reachability, locked-step and `aria-current` contract as markers; 24px hit area over a 4px bar (`--spacing-stepper-segment`) (#35).
- **ConfirmDialog** — `cancelLabel`, `cancelVariant`, `onCancel` (cancel button only) and a `children` body slot between the description and the actions. `title` is optional; without it the description becomes the dialog's accessible name (#46, #47).
- **Toaster** — `placement`, `mobilePlacement` (below `sm`), `limit`, `duration` and `label` props (`ToasterProps`, `ToasterPlacement` exported); `ToastData` gains per-toast `duration` and `politeness` (`polite` → `role="status"`). Swipe direction follows placement (#51).
- **Touch targets** — `--spacing-touch-target` (44px) and a `touch-target` utility: an invisible hit area on coarse pointers, no visible change. Applied to Button `sm` / `md` and the CodeBlock Copy button; `icon-sm` / `xs` stay dense by design (#48, #53).
- **Link `size`** — `inline` (default, unchanged) or `target` (`inline-flex`, `min-h-touch-target`) for standalone links in rows (#50).
- **Focus style switch** — `--focus-outline-width` / `--focus-outline-color` tokens and a `focus-ring` utility on every focusable component; set `data-focus-style="outline"` on `<html>` (or any subtree) to swap the ring for a 2px outline with `--focus-ring-offset` library-wide (#49).

### Changed
- **Toaster** removes a toast when Radix closes it (timeout, swipe or close button) instead of a fixed 5 s timer, so toasts now pause on hover. Default duration is still 5 s (#51).
- **Focus in forced-colors mode** — focusable components carry a transparent token-driven outline, so keyboard focus stays visible in Windows forced-colors mode where box-shadow rings vanish. Default appearance unchanged (#49).
- AGENTS.md §3a: binding hardening contract (text overflow, flex sizing, table min-content, positioned sr-only inputs, zero states, RTL, per-theme contrast, keyboard/focus, range-end tests) plus a required "Stress" showcase demo for new and layout-touching component work.

### Fixed
- **`styles.css` works from `node_modules`** — the published stylesheet carries `@source "./*.js"`, so a Tailwind v4 consumer gets the library's utilities with a bare `@import "my-you-eye/styles.css"` (Tailwind skips `node_modules` by default) (#44).
- **Fonts ship with the package** — Plus Jakarta Sans woff2 files are published in `dist/fonts/` and `dist/styles.css` references them relatively, so consumer bundlers resolve them without warnings (#45).


## [2026.9.1] - 2026-09-13

### Added

- **DataTable `emptyState`** — opt-in `ReactNode` prop rendered in a single centered row spanning all columns when `rows` is empty; omitted, an empty table renders the header only, as before (impeccable audit).

### Changed

- **`--color-muted` contrast on `--color-secondary`** — the pair is now checked by `check-contrast.mjs` (Kbd text, `filled` Input/Textarea placeholder); `--color-muted` lightness nudged in default (light), comic (light and dark), frosted (light), metallic (light and dark), and stark (light) so it reaches AA. Other themes untouched (impeccable audit).

### Fixed

- **Badge** — long unbroken labels are now contained: `w-max max-w-full overflow-hidden wrap-anywhere` on the base class stops a pathological token from pushing the badge's parent row past the viewport, wrapping inside the badge instead. `w-max` keeps the badge's min-content contribution at its whole label, so an auto-layout table column stays as wide as the word instead of squeezing a one-word label ("Viewer") into a mid-word wrap (impeccable audit).
- **CellType `badge`** — the badge in a DataTable cell opts out of Badge's `max-w-full` cap (`max-w-none`): the cell is `table-fixed` + `overflow-hidden` and is the containment boundary there, so a label a few px wider than a narrow `width: "xs"` column overflows into the cell padding as before instead of wrapping mid-word.
- **CellType** — the truncated label in email/URL cells is forced `dir="ltr"` so the ellipsis stays on the end of the string under an RTL document instead of clipping the leading characters (impeccable audit).
- **Markdown** — `# H1` now renders at `text-xl`; it previously had no size class and inherited the body size, so it was smaller than `## H2` (impeccable audit).

## [2026.9.0] - 2026-09-12

### Added

- **NavList** — `NavList`, `NavListItem`, `NavListGroup` (+ `navListItemVariants`): an unfilled navigation list (`<nav>` + list markup, `aria-current="page" | "true"`) for sidebars, settings rails and tables of contents. Muted rows, hover surface, leading (vertical) or bottom (horizontal) accent bar on the current row; `href` rows render `Link`, others a button with `onSelect`; roving tabindex with arrow keys, Home and End (#41).
- **Stepper** — `Stepper`, `StepperList`, `StepperPanel`, `StepperPanelTitle`, `StepperActions` (+ `stepperMarkerVariants`): a controlled multi-step flow for wizards and publish dialogs. A step is reachable only when current, completed, or the first not-completed one; `terminal` steps lock everything before them; markers show number / check / error; locked steps are disabled buttons with sr-only "locked"; the panel title receives focus on advance (never on first mount, so it works inside `Dialog`); `StepperActions` composes `Button` with "Continue" / "Done" defaults, `busy` and custom labels. Horizontal and vertical orientations (#35).
- **SettingsSection / SettingsRow** — settings-page rows: label + description left, right-aligned control right, stacking below a container-query breakpoint (`stackAt: "sm" | "md"`). `controlWidth` (`auto | xs | sm | md | lg | full`, backed by new `--width-settings-control-*` tokens) is inherited from the section so controls line up; `htmlFor` makes the whole left column a `<label>` click target (#34).
- **`--color-border-subtle`** — a second border tier for dividers nested inside an already-bordered container (`color-mix` alpha of `--color-border`, so it composites on any surface). Defined in every theme; the flat themes (contrast, brutal, comic) alias it to `--color-border`. Utilities: `border-border-subtle`, `divide-border-subtle`, `bg-border-subtle` (#39).
- **Toast** — `ToastData` accepts `className` and a per-slot `classNames` map (`root` / `title` / `description` / `close`); `toastVariants` plus the `ToastData` / `ToastClassNames` types are exported; new `tone: "solid" | "soft"` — `soft` is an elevated surface with a 1px border and a status-coloured left bar and title instead of a full-bleed fill. `solid` (default) is unchanged (#40).
- **CodeBlock** — `tokens?: readonly HighlightedLine[]` renders pre-tokenised lines from any external highlighter, bypassing the built-in tokenizer; `tokenizeCode(code, language)` and the `CodeToken` / `CodeTokenKind` / `HighlightedLine` types expose the library's token vocabulary so colours stay on library tokens and themes (#36).

### Changed

- **CodeBlock docs** — the built-in language list is stated once, on `tokenizeCode` (JS/TS, JSON, shell, CSS, HTML/XML, Python, YAML, SQL, with aliases) (#36).
- **Nested dividers use `--color-border-subtle`** — Table row rules (previously an unset `border-b`), Drawer header/footer rules, DropdownMenu / ContextMenu separators, the search-field rule in CommandPalette / Combobox / MultiSelect, and the header and gutter dividers in CodeBlock / Terminal / DiffBlock. Outer edges and structural separators keep `--color-border` (#39).

### Fixed

- **SegmentedControl** — the radiogroup is `position: relative`, so focusing an option's sr-only radio can no longer scroll the host app's own scroll container (#43).
- **TreeView** — a leaf with a long unbroken `value` no longer collapses its key to zero width: the key is capped at `--width-tree-view-key-max` (50%) and the value truncates with an ellipsis and a full-text `title` (#42).
- **Switch** — the track has a persistent 1px `border-border` edge (`border-primary` when checked) so the off state stays visible in dark themes; geometry is pixel-identical to before (#37).
- **Default theme (`.dark`)** — overrides the three `--shadow-*` tiers with dark-tuned alphas so popovers, dialogs and drawers keep their elevation on a dark canvas (#38).

## [2026.8.3] - 2026-08-22

## [2026.8.2] - 2026-08-22

## [2026.8.1] - 2026-08-22

### Changed

- **TreeView drop modes completed (#11 — issue now fully closed)** — `onMove` gains a `mode` parameter: `"into"` (folder target), `"before"`/`"after"` (sibling insertion). Drop zone comes from pointer position within the row (edges = insertion, middle = into for folders); illegal drops (self / own subtree) refused for every mode. Showcase drag demo handles all three. The flattened-tree virtualization recipe (aria-level/setsize/posinset fallback over `VirtualList`) is documented in `references/data-display.md`.

### Added

- **ColorField (#20)** — themed accent-color field: token-styled swatch trigger over the platform's native color input (accessible, zero reinvention), validated hex readout with danger-border on invalid text, optional preset swatch row. An in-app popover picker stays future work per the issue's own "nice-to-have" verdict.

- **Button `size="xs"` (#17)** — micro icon-only tier (20px, below `icon-sm`) for sidebar-header rows of New/Refresh/Collapse icons; composes with Tooltip like any Button.

- **TreeList (#26)** — the tree×table hybrid neither DataTable (flat) nor TreeView (label-only) covered: rows expand like a tree (TreeView's controlled/uncontrolled expansion model) while carrying typed columns rendered through CellType, with DataTable's column contract (`key`/`header`/`type`/`align`), indent elbow guides, sticky header, density, and controlled selection.
- **FileIcon (#10)** — generalized file/folder identity icon with zero icon-pack dependencies: the component owns the layout contract (square box, open/closed folder states, neutral built-in fallbacks); which icon a filename gets is injected via a consumer-supplied `resolve({ name, folder, open })` returning any ReactNode (Material pack, lucide glyphs, anything — rendered as-is, never tinted).

- **FindWidget (#4)** — engine-agnostic floating find/replace card: docks absolutely to a `position:relative` container's top-right corner without pushing content down, fully controlled (the consumer owns the search engine and state — CodeMirror's `@codemirror/search`, a plain scan, anything). Match-case/whole-word/regex toggles are real `aria-pressed` buttons; live "N of M" counter announces politely; Enter/Shift+Enter/Escape keyboard contract; replace row gated by the chevron and by the consumer's `replaceable` flag for read-only surfaces.

- **TreeView selection/rename/drag hooks (partial #11)** — additive upgrades: `label` widens to `ReactNode` and rows take a semantic `tone` (danger strikes through — deleted-file convention); controlled `selectedId`/`onSelect` decoupled from internal keyboard focus (`aria-selected` reports it, leaf rows select on click, Enter/Space selects); inline rename via `renamingId`/`onRenameCommit`/`onRenameCancel` (Enter/blur commits, Escape cancels); `draggable` + `onMove(sourceId, targetParentId)` for drop-onto-folder moves with self/descendant drops refused inside the tree. Omitting every prop is the read-only mode. Pure tree helpers extracted to `TreeView.tree-utils.ts`. Still open: between-row insertion-line drops ("before"/"after") and a documented flattened-tree virtualization recipe.

- **SidebarContainer (#13)** — persistent collapsible/resizable side-panel region (a layout counterpart to Drawer's transient overlay) with a controlled `width`/`collapsed` pair, a standard small-caps header row with trailing actions slot, and auto-collapse/restore thresholds. Its resize edge is #8's standalone `ResizeHandle`, and the handle stays mounted while collapsed so the panel always has a grab edge to restore by dragging. Paints from `--color-sidebar-*`.

- **SplitPane family (#8)** — recursively splittable pane grid: a `branch`/`direction`/`sizes` tree rendered as nested flex with a draggable divider between every pair of siblings; fractions clamp at 12% per side (`MIN_FRACTION`), double-click equalizes, arrow keys nudge ±8/32px. Two standalone primitives export from the same folder: `ResizeHandle` (pointer-capture drag mechanics reporting cumulative px deltas — reusable for any single resizable dimension without the pane tree) and `DockOverlay` (edge-aware primary-tinted drop-zone preview). Pure fraction math ships as `resizePair`. No ref forwarded by design (AGENTS §2.3 domain-props exception — a leaf-rooted tree has no single element).

- **TitleBar (#12) + EditorTabBar (#5)** — the remaining window-chrome pair. `TitleBar`: two-zone bar (identity + inline breadcrumb left, actions right), distinct from `Toolbar`, fixed-height with the breadcrumb folded into the identity cluster. `EditorTabBar`: closeable/draggable open-document strip — dirty dot beside (never replacing) the close button, italic preview tabs, within-bar drag reorder, documented `application/x-tab` dataTransfer payload for pane-docking, roving-tabindex arrow-key selection + Delete-to-close, trailing actions slot for an overflow trigger. Both paint from `--color-sidebar-*`.

- **App-chrome components on the sidebar namespace** (#6, #7): `ActivityBar` — vertical icon rail with an active left-edge accent bar (never a fill), per-item count badges, bottom-pinned footer item, labels in right-side tooltips; `StatusBar`/`StatusBarItem` — two-sided compact strip whose `tone` maps to the semantic token vocabulary Badge/Alert already use. Both paint exclusively from `--color-sidebar-*` (#27), codifying the persistent-chrome pattern.

- **CheckboxTree (#19)** — controlled tree picker with derived tri-state folders: given a `checked` set of FILE ids, folder checked/unchecked/indeterminate is computed fresh every render (never stored, so it can't drift), and toggling a folder applies to all descendants. Rows use the library's own `Checkbox` (Radix native mixed state); unchecked rows dim as a second cue. The checked-set owner stays external by contract.

- **VirtualList (#16)** — generic fixed-row-height windowed list composed on ScrollArea: an inner spacer sized to `items.length × rowHeight` keeps scrollbar thumb/track honest while only the current window plus overscan is mounted. `rowHeight` is a required prop (the caller reads it off its own layout tokens — no guessing). The windowing math ships DOM-free as `computeVirtualWindow`/`DEFAULT_OVERSCAN`, unit-testable without a renderer. No tree/list a11y semantics of its own — consumers add per-row roles inside `renderRow`.

- **ContextMenu (#3)** — pointer-position (right-click/long-press) menu on `@radix-ui/react-context-menu` (new direct dependency, pre-approved Radix per-component package), restyled with DropdownMenu's exact classes so the two families are visually indistinguishable. Items take `destructive` for danger-tinted focus; the `onCloseAutoFocus` suppress-refocus recipe is documented in a docblock for menus whose action may remove the triggering row.

- **SegmentedControl (#9)** — a single-choice segmented toggle on native radio inputs (radiogroup semantics + arrow-key model for free), distinct from `Tabs` (which is navigation bound to panels). Generic over the value's string type; per-segment real `disabled`; three sizes (`xs`/`sm`/`md`); `iconOnly` mode moves labels into tooltips. Active segment uses the theme's primary at 15% tint.

- **DropdownSubmenu (#21)** — `DropdownSubmenu`/`DropdownSubmenuTrigger`/`DropdownSubmenuContent` restyle Radix's Sub parts to be visually indistinguishable from the top-level menu. Same a11y model (arrow-right/hover opens, arrow-left/Escape closes, typeahead across levels); `disabled` on the trigger grays out an entire submenu at once — sanctioned over disabling every leaf item.

- **New components and gaps from the issue backlog** (#14, #18, #24, #25): `DiffStatChip` — chrome-free two-tone added/removed line counts sharing DiffBlock's success/danger tokens; `Input` gains `leading`/`trailing` slots (the ⌘K search-field composition); `SelectItem` renders children as one unwrappable inline-flex row so icon + label compose directly; `DataTable` gains `onRowClick` (never swallowing clicks on interactive descendants) and a trailing `renderActions` cell with `actionsHeader`/`actionsWidth` knobs.
- **Tree-shaking guarantee (#31)** — `"sideEffects": ["*.css"]` in package.json; per-component subpaths officially not supported (barrel + tier subpaths is the sanctioned path); consumer symbol-dump verification recipe documented in README.

- **Accessibility hardening pass over overlay/navigation primitives (#29)** — FormField now actually associates its label with the control (id injection), wires `aria-describedby` to the visible hint/error, sets `aria-invalid` + `data-invalid` on error, and marks error text `role="alert"`; Input/Textarea respond to a universal `data-[invalid]` styling hook; Dialog's built-in close button gets an accessible name and a focus-visible ring, and dialog content contains overscroll; `.dark` sets `color-scheme: dark` so native inputs/scrollbars render dark; a global `prefers-reduced-motion` guard collapses all ui-tier CSS animation/transition. Radix-provided mechanics (menu trigger ARIA + arrow/Home/End/Escape traversal, dialog focus trap/restore, tabs roving tabindex) verified and documented in `references/rules/forms.md`, including the required-`DialogTitle` sr-only fallback.

- **Dedicated sidebar token namespace (#27)** — seven new `--color-sidebar-*` tokens (`sidebar`, `sidebar-fg`, `sidebar-border`, `sidebar-item-hover`, `sidebar-item-active`, `sidebar-badge`, `sidebar-badge-fg`) let app-shell chrome (sidebars, activity rails, status bars) be themed independently of page surfaces — shadcn's `--sidebar-*` precedent. Base values alias each theme's own opaque surface roles, so every theme looks identical to before; check-themes now requires all themes (light + dark) to state the family explicitly, with opaque item-hover/active values in glass/frosted where the generic surface family is translucent. check-contrast gained four sidebar pairs (panel text on resting/hovered/active rows, badge text on its accent) and resolves `var()` alias chains; SKILL.md documents the namespace.

- **SKILL.md architecture upgrade (#30)** — the distributed skill adopts shadcn's proven layout while staying lean: a new **Step 0 "load your context"** section (manifest as ground truth, check-installed-first rule covering local component inventories, precedence of the consumer's own repo law), a **need→component quick-lookup table** complementing the playbooks, and **consent gates** (ask before: new dependencies, forking component source, multi-file structural changes, inventing patterns). Domain detail moved to four new `references/rules/*.md` files — `styling`, `forms`, `composition`, `icons` — each written as Incorrect/Correct code pairs; SKILL.md's "rules that matter most" now points at them. `my-you-eye init` copies reference subdirectories so `rules/` lands in consuming projects.

- **Skills pack — a curated, trust-ranked index of the frontend agent-skill ecosystem, shipped and operational.** Two new reference docs ride the existing `init`/`sync` pipeline: `references/skills-index.md` (the router — precedence chain, per-source "use when" tables, a task-routing matrix, and a conflicts register) and `references/skills-analysis.md` (the provenance/trust record — tier ranking, inventories, concerns, verdicts for every source). Both are generalized from a project-specific index+analysis: fully project-agnostic, so any consumer can adopt them.
- **Operational vendoring via the CLI**: `npx my-you-eye skills:init` scaffolds `skills/vendor.config.json` (a curated 15-source list: Vercel labs skills, web-interface-guidelines, shadcn doctrine, react-doctor, addyosmani web-quality, community a11y/motion/copy sources) plus an empty `skills/vendor.lock.json`; `npx my-you-eye skills:update` vendors skill bodies at pinned commits into gitignored `skills/vendor/` using shallow blobless sparse git clones (zero npm dependencies); `--latest` consciously floats pins to HEAD with the lock diff as the review artifact; `--source <id>` operates on one source. The library adopts the system internally too (`npm run skills:update` / `skills:update:latest`) — all 15 sources pinned at first run.
- SKILL.md's routing table now points craft questions (React perf, component API design, a11y, motion discipline, UX copy) at the skills-index router; README documents the pack.

## [2026.8.0] - 2026-08-15

### Added

- **GitHub Pages deployment for the showcase** (`.github/workflows/pages.yml`) — every release tag (and manual dispatch) builds the showcase with `GH_PAGES_BASE=/my-you-eye/` and publishes it to https://sadigaxund.github.io/my-you-eye/, so the live component reference is always one click away.
- **`npm run release`** (`scripts/release.mjs`) — computes the next CalVer version, retitles the changelog's `[Unreleased]` section, bumps `package.json`/lockfile together, and creates the signed release commit + tag. Pushing the tag remains the explicit publish trigger.

### Changed

- **Versioning switched from semver to CalVer** — `YYYY.M.N` (year, month, release counter within the month). Semver's compatibility semantics never applied to this kit; the date does. The format is still a valid semver triple, so npm, caret ranges, and all tooling behave unchanged. First CalVer release: `2026.8.0` (succeeding `0.6.0`; npm orders it correctly since 2026 > 0).
- **README rewritten to be reader-first** — what the kit includes (four tiers in one table), a live-showcase link, screenshot placeholders (`docs/screenshots/`), a two-line install/start, and a section on why the kit is agent-legible (SKILL.md, `npx my-you-eye init`, the generated manifest). The deep styling/contributor detail moved out in favor of pointers to AGENTS.md/SKILL.md.

## [0.6.0] - 2026-08-15

### Fixed

- **The Comparison header-separator artifact — for real this time.** The half-rendered line between a code pane's header and body survived every previous fix because none touched its actual cause: the 1px `border-b` was rasterizing against fractional-pixel boundaries — the wipe's percentage `clip-path` cuts an antialiased vertical seam through the border row, and columns mode's `1fr` grid tracks are themselves non-integer widths. `Comparison` now measures its container (ResizeObserver) and pixel-snaps both: the wipe clip is an integer-px inset and, while a reveal is active, the two panes are laid out at explicit integer pixel widths. Percentage fallback covers the first unmeasured frame.
- **CodeBlock's copy button works on plain-http origins.** It silently no-oped wherever `navigator.clipboard` is unavailable (any non-secure context — e.g. a LAN dev server) and swallowed rejections. It now falls back to the textarea/`execCommand` path and shows a visible "Copy failed" state when both routes fail.
- **Presenter no longer advances on stage clicks.** Any mouseup — including the end of a canvas drag — used to fire `next()`, making it impossible to pan a live diagram mid-presentation. Advancing is now explicit only: Space/arrows and the chrome's Prev/Next buttons.
- **CodeScene is watchable.** Camera moves and diff cross-fades derived their entire duration from narration length, so a terse `say` produced sub-second pans; and out-of-focus dimming reused the shared 0.4 muted token. Code-scene steps now floor at 1.5s with the transition window clamped to 0.6–1.2s (`codeTransitionFrames`), the camera holds-then-moves inside each step instead of drifting for its whole span, and focus dimming uses a new dedicated `--opacity-focus-dim` token (0.25 base, 0.5 in brutal, defined across every theme and enforced by check-themes).
- **Showcase page-nav polish**: prev/next cards are equal width with truncation, and the hover underline is gone — `no-underline` could never beat `hover:underline` on specificity, so `Link` gained a proper `underline` boolean axis (default true) used by the nav and TOC.

### Changed

- **Terminal output is plain tokenized text.** Output entries used to mount a full `CodeBlock` inside the frame — its own border, language badge, hover copy button, and a nested scroll region. Output now renders through the tokenizer directly as wrapped mono lines that inherit the terminal's scheme.
- **The API reference panel was redesigned**: one surface panel holding a Variants block and a stacked, `divide-y` prop list — name, wrapping type chip, a default chip only when a default exists, and readable descriptions — replacing the four-column table whose Default column was mostly dashes and whose Type column crushed everything else.
- **Showcase prose got a humanizer pass**: 124 entry/demo descriptions rewritten to plain, direct sentences (em dashes and AI-pattern phrasing removed, every factual claim kept); page descriptions and demo blurbs now run to an 80ch measure instead of stopping at 65ch mid-column; the import line on every page is syntax-highlighted via CodeBlock's `bare` mode.

## [0.5.0] - 2026-08-15

### Fixed

- **`CodeScene` no longer resizes while typing.** The typed path fed a progressively-sliced source into `CodeBlock`, so gutter row count, block width and centered position all shifted per character — and the camera's ResizeObserver re-targeted on every resize, compounding the jitter. Typed steps now render a hidden ghost `CodeBlock` carrying the final source in the same grid cell (TypeText's `preserveLayout` pattern), with the untyped tail's newlines preserved so the line count is final from frame 1. The box is now rock-steady; only text content changes.
- **`CodeDiff`/`DiffBlock` word-diff reads calmly instead of randomly.** The tokenizer makes every punctuation char its own token, so the LCS trivially matched stray parens/spaces across unrelated text, scattering tiny highlight boxes. New `DiffBlock.refine.ts` post-processing (shared by `DiffBlock` unified/split and `CodeDiff`): noise unchanged-runs (≤2 chars or pure punctuation/whitespace) wedged between changed runs are absorbed; sub-2-char changed runs are dropped unless they're the line's only change; and a line more than 55% changed falls back to the whole-line row treatment instead of per-segment boxes. Measured on the fixtures: one line went 9 boxes → 2.
- **`CompareScene` wipe no longer paints a label badge over the `CodeBlock` header.** For `content: "code"` panes the same label was rendered twice — in the CodeBlock's own header AND as `Comparison`'s absolutely-positioned z-10 wipe badge sitting exactly in the header band. Code panes now rely on their CodeBlock header alone (per side, so mixed code-vs-image scenes keep the non-code badge), and the doubled inner border is suppressed.
- **`DiagramScene` fits, breathes, and shows its group labels.** Three root causes fixed: node pitch was tight (layer gap 3 → 5 grid units, sibling gap widened); the scene only centered and never scaled, so anything larger than the canvas rendered cropped at zoom 1 (new `fitScale` — Camera's `fitZoom` reused — with 2-grid-unit padding, wired through `Canvas` as a controlled zoom that re-fits on resize, never upscaling); and the group label chip was inset into the band where the topmost member node paints over it (`labelPlacement="outside-top"`, with the label band reserved in the bounds so the fit doesn't crop it). `Canvas`'s ctrl+wheel now routes through the controlled-aware zoom setter so controlled zoom doesn't snap back.
- **`WalkthroughScene`'s spotlight no longer pops off at a step boundary.** `Spotlight`'s dim was a pure product of the current step's props, so the frame the step index advanced, a 0.6-dimmed overlay snapped to clear. New `spotlightPlan()` ramps the dim out over the last 20% of the spotlighted step (capped at 12 frames) and interpolates rects between consecutive spotlit steps, anchored so progress never restarts mid-run. `Spotlight` itself stays a pure function.
- **Showcase previews no longer melt textured themes.** Every `MotionPreview` ran its own per-instance rAF loop with two React state updates per tick, forever, with no offscreen or tab-visibility gating — up to 5 concurrent loops per page, each repainting through comic/metallic page textures or glass/frosted `backdrop-filter` layers. Now: `DomDriver`'s loop fully stops while paused (a parked preview costs zero), React commits are gated on the rounded frame changing (2–4× fewer renders while playing), a single shared IntersectionObserver + `visibilitychange` listener pauses previews that are off-screen or in a hidden tab (never resurrecting a user-paused one), preview stages and demo cards get `contain: paint`, and `prefers-reduced-motion` is now honored live via a change listener rather than read once at mount.

### Changed

- **`Terminal` is text-only inside the frame** (owner decision). Exit codes render as a plain monospace status line (`✓ exit 0` success / `✗ exit N` danger) instead of a `Badge` pill; in-progress entries render a braille glyph + label instead of the `Spinner` component; output keeps CodeBlock's ANSI-plausible syntax coloring. API unchanged plus a new `TerminalEntry.spinnerGlyph?` — `TerminalScene` cycles the braille set from the current frame (~10 glyphs/s), so spinners animate deterministically in both the live presenter and MP4 renders.
- **The showcase now reads like component-library docs.** Every page: a header with group badge, readable-width description and a copyable derived import line; uniform demo cards (every preview in the same textured panel — the old split where extracted-source demos lost their panel is gone) with anchored headings, hover `#` links and an in-card Code toggle; an auto-generated API reference from `components.json` (variant axes as chips with defaults marked, a Prop/Type/Default/Description table, inherited-interfaces footnote); an "On this page" TOC for long pages; prev/next navigation; and two-level deep links (`#button--sizes` opens the page and scrolls to the card). Built entirely from the library's own components. `WalkthroughScene`'s placeholder screenshot was redrawn as a recognizable product UI (nav, sidebar, settings form) with before/after variants, and its demo steps now land on real drawn elements.
- **Release hygiene**: annotated tags are now SSH-signed (`tag.gpgsign`), and `npm publish` runs with `--provenance` (the workflow already had `id-token: write`), so GitHub tags verify and npm shows a provenance attestation. The `repository.url` was normalized to the `git+https` form provenance validates against.

## [0.4.0] - 2026-08-15

### Added

- **The full type surface at the package root.** Every component's `*Props` type and every CVA `*Variants` object is now re-exported from `"my-you-eye"` (206 → 365 root exports). Previously ~50 of 76 component folders exported types their folder `index.ts` had but the root silently dropped — 44 components shipped no types at all, so a TypeScript consumer couldn't write `ButtonProps` without reaching into `dist/`. `Edge`/`EdgeProps` (advertised in the README, unimportable until now) are included. `scripts/check-exports.mjs` (TS-compiler-API based) now runs in `npm run validate` and fails on any folder-level export missing from the root, so this class of drift can't accumulate again; `scripts/audit.mjs` was also wired into the validate chain.
- **Uncontrolled mode, listbox ARIA, and keyboard navigation for `Combobox` and `MultiSelect`.** Both were controlled-only (uncontrolled usage silently did nothing) and mouse-only. They now support `defaultValue` with internal-state fallback like every other input, carry `role="listbox"`/`role="option"` with `aria-expanded`/`aria-controls`/`aria-selected`/`aria-activedescendant`, and navigate the *filtered* list with ArrowUp/Down/Home/End/Enter/Escape. Enter commits-and-closes in Combobox, toggles-and-stays-open in MultiSelect. Both showcases gained an Uncontrolled demo.
- **`DataTable.rowKey?: (row, index) => string | number`** — row identity for sorted/filtered/paginated data, replacing blind index keying that would leak per-cell state (popovers, audio players) across rows after a resort. Index remains the fallback.
- **`src/lib/math.ts`** — `clamp`/`clamp01`, exported from the root; replaces nine independent local copies across annotation, sequence-diagram, connection-line, comparison, textured-surface and three scene files.
- **`@utility backdrop-blur-ui`** in `globals.css` — collapses twelve identical inline `backdropFilter: "blur(var(--backdrop-blur))"` styles across ten primitives into one utility. Still reads `var(--backdrop-blur)`, so `Canvas`'s inline `0` override on its transforming layer cascades exactly as before — and unlike an inline style, a consumer `className` can now override it.
- **Showcase coverage for every source-verified gap**: Canvas gains a populated graph (nodes + `Edge`s wired off `portY()`/`GRID`, pan/zoom) and an Edge-states demo; FileDrop gains Sizes/Disabled/States; DiffBlock gains Elevated; Drawer gains Sizes (`lg` was never shown); ScrollArea gains both-axes; Table demos `align="center"`; Popover gains Positioning and `PopoverClose`; DropdownMenu exercises a disabled item; Typography finally renders the `Typography` component itself. Sidebar search now matches demo names, descriptions and group names, not just page titles.
- **Styling contract made explicit**: `./tokens.css` and `./themes/*.css` added to the `exports` map (they shipped but were resolvable only by accident of relative-`@import` tooling), and a README "Styling" section documents when to use raw `styles.css` (consumer runs Tailwind v4) vs `styles.compiled.css` (drop-in, no Tailwind pipeline — Remotion, plain bundlers).
- **"Rendering to MP4"** section in `references/scenes.md` — the previously undocumented path from a `Video` object to a rendered file: minimal consumer `Root.tsx`, `registerRoot`, `npx remotion render`, and the three gotchas (derive duration/size from the library, import `styles.compiled.css`, validate first). `references/data-display.md`'s `Terminal` entry now documents `variant`/`scheme`/`chrome`/`rows`/`promptGlyph`, which were implemented but invisible.
- **`SKILL.md` rewritten as an agent playbook**, not just a catalog: seven request→recipe playbooks for static apps (IDE/workbench, dashboard, landing, node editor, forms, docs, CRUD), twelve design rules, a six-step script→scenes compilation workflow with a beats→scene-kind decision table and delivery matrix, a theme character guide, and explicit maintenance rules drawing the line between hand-curated judgment (SKILL.md) and generated API truth (`components.json`).

### Changed

- **`scripts/gen-manifest.mjs` rewritten on the TypeScript compiler API** (extraction in `gen-manifest.parse.mjs`). `components.json`'s `props` field now carries the real prop signature per component — `{ name: { type, optional, doc? } }` from the exported Props interface — while CVA axes moved to a new `variants` field with `variantDefaults` and `extends` alongside. The old regex scraper matched a fixed attribute allowlist against showcase JSX, which produced `props: {}` for 54 of 114 components (the entire motion/scenes vocabulary) and truncated demo names at escaped quotes (`spring=\` for `spring="bouncy"`); empty-props entries are down to 23, all genuinely `extends`-only. This is a manifest-schema break for anything parsing `components.json`.
- **`npx my-you-eye list` prints all 114 components** — groups are derived from the manifest instead of a hardcoded list that predated the `motion`/`scenes`/`charts` groups and silently dropped 48 components (42%).
- **`src/index.ts` reorganized** from a 155-line chronological append log into commented sections matching the showcase taxonomy (lib helpers, then inputs → display → feedback → overlay → navigation → canvas → charts → data → patterns → typography), alphabetized within each, two lines per component (values, then types). Zero pre-existing exports dropped.
- **`Badge`: `style` prop renamed to `tone`** (values `solid`/`soft` unchanged) — **breaking**. The axis name shadowed the DOM `style` prop and forced `Omit<HTMLAttributes, "style">`; `BadgeProps` is back to plain `HTMLAttributes`. All 19 call sites updated; `CellType.badgeStyle` keeps its name but its type now points at `BadgeProps["tone"]`.
- **Generic CVA export names made component-prefixed** before ever being published: `trackVariants` → `sliderTrackVariants`, `radioVariants` → `radioGroupItemVariants`, `groupVariants` → `graphGroupVariants`, `lineVariants` → `connectionLineVariants`.
- **AGENTS.md caught up with the shipped architecture.** §9 described the cancelled `packages/` monorepo and an `@remotion/player`-first presenter that TODO.md's decision log had already superseded; it now documents the real single-package subpath layout, the `MotionRoot`/`DomDriver`/`RemotionDriver` model with `PlayerEmbed` as the sole `@remotion/player` consumer, and the tier rules exactly as `check-motion.mjs` enforces them — §9d/§9f collapsed to completed status. §4 now describes the actual showcase (sidebar + hash routing + per-component pages, 12 groups, `types.ts` + `registry.ts` as the two group registries) instead of the old masonry/tabs app, and adds the description-length and demo-naming rules. §2 documents two deliberate conventions that read as violations: the chart family's domain-props API (no forwardRef/rest-spread) and `density` vs `size`. §5's validate table matches the real chain.
- **Showcase copy discipline**: entry and demo descriptions across all 38 motion/scenes/present showcases capped at ~15 words (was up to 69) — engineering rationale moved to component docblocks or verified as already documented in `references/*.md`, not deleted; demo names normalized to Title Case labels except identifier-leading names (`asChild`, `mode="out"`), which keep API casing.
- **`scripts/check-contrast.mjs` fails loudly on translucency** — it parsed alpha and then silently treated every color as opaque; a checked token pair carrying alpha < 1 is now a hard error explaining that contrast is undefined without compositing, instead of a wrong pass.

### Removed

- **`TexturedSurface`/`TextureTileLayer` `alignToViewport`** — **breaking** (prop removal). It set `background-attachment: fixed`, the exact pattern AGENTS.md §0.12 bans for forcing full-document repaints under `backdrop-filter`/transforms; it was already flagged unused in TODO.md's known issues and is now gone rather than one prop-flip away from reintroducing the bug.
- **Four vestigial `apps/video` dependencies** (`postcss-loader`, `css-loader`, `style-loader`, `@tailwindcss/postcss`) — nothing wired them up; Remotion styling flows through the pre-compiled `styles.compiled.css`.

### Added (previous round)

- **Arrowhead shapes, and per-shape line trimming** (`src/ui/connection-line/arrowheads.tsx`) — `arrowhead` takes `"triangle" | "open" | "circle" | "hollow-circle" | "diamond" | "hollow-diamond" | "bar" | "crow"` as well as `true`. Each shape declares how far the ROUTE must stop short of the endpoint, and the stroke is trimmed to exactly that: a solid head absorbs the line and ends ~1px inside it (a stroke and a fill that merely touch show a hairline seam under antialiasing), while an open head is drawn *around* the line and trims nothing. `Annotation` shares the same table, including for its `pin` marker, which sits *on* the target and so needs the leader to stop at its ring.
- **`Terminal` fixed-height scrolling, colour schemes and window chrome, plus per-entry prompt overrides** — the box holds an exact `rows`-tall measured height from the first frame and content scrolls up as lines land, instead of the window growing. `user`/`host`/`cwd`/`promptGlyph` can be set per entry and carry forward to subsequent lines, so a `cd` mid-session changes the prompt exactly as a real shell would.
- **`check-tokens.mjs`** — see under Fixed; it earns its place here too as the first guard in the repo that validates rendered CSS rather than source text.

- **Shape anchoring for connections** (`src/ui/connection-line/anchors.ts`) — `from`/`to` accept `{ rect, anchor?, inset? }` as well as `{ x, y }`. `anchor` pins one of the eight explicitly; `"radial"` is the centre-of-gravity attachment, correct for circles and pills which have no meaningful corners. Bare-point ends take a separate branch in the control-point math, so every call site predating this module is provably unchanged and anchoring is strictly opt-in.
- **`Timeline` variations** — `until` on an event renders it as a *span* (a bar from `at` to `until` with the marker at its start), which is what makes a CI trace, a deploy window or a roadmap with real durations expressible at all; `progress` is a playhead over the `at` domain rather than an item counter, so events fade in as it passes them and a span's bar is clipped at the head instead of popping in whole; plus `axis` (off by default and formatter-driven, because `at` is documented as a plain ordering value and labelling one as a measured quantity would lie), `density`, and `labelPlacement`.
- **`CellType` `html` and `markdown` types.** `markdown` reuses the existing `Markdown` renderer — inline formatting in the cell, full block rendering in the popover — rather than a second implementation. `html` sanitizes through DOMPurify on *both* render paths before anything reaches `dangerouslySetInnerHTML`; sanitizing only one would be worse than sanitizing neither, since it teaches the reader the content is safe while leaving the popover — where there's room to exploit — unguarded. The policy is a narrow allowlist (formatting, lists, tables, links; no forms, media or embedded documents), anchors are forced to `rel="noopener noreferrer"` through an `afterSanitizeAttributes` hook rather than a regex over the output, and with no DOM available it fails *closed* to escaped source. Testing the policy instead of asserting it caught a defect in the first version: `USE_PROFILES` *replaces* `ALLOWED_TAGS` rather than intersecting with it, so the allowlist was inert and an `<img onerror>` reached the DOM. The showcase carries deliberately hostile input — a `javascript:` link, an `onerror` image, script and style tags — so the sanitizer is demonstrated rather than claimed.
- **`Port` `mount`** — `"outward"` (default) or `"inward"`, controlling which way a socket's half-disc faces from the border it's on. `side` keeps meaning which border that is.
- **The scene schema — `Video` / `Scene` / `Step`** — published as `my-you-eye/scenes`. This is the entire API a consuming project writes against: one typed, JSON-serializable data object made of closed unions. What it deliberately does not accept is the point of it — no `className`, no `style`, no colors, no frame counts, no easing names, no pixel coordinates. Three of the choices carry most of the weight:
  - **Diagram geometry is mostly not authorable.** Node `x`/`y` are grid units (× 16px) and both optional — omit them and `layered()`/`grid()` place the node with crossing reduction already applied. A `GraphGroup` region has no coordinates at all; its box is computed from the bounds of its member nodes, so a boundary can neither land in the wrong place nor leave a node hanging outside it. Sequence activation bars are derived from the message order rather than declared.
  - **Walkthrough coordinates are percent-of-frame**, so a step keeps pointing at the right thing when `meta.size` changes.
  - **Pacing is derived from content.** A step's duration comes from the length of its `say` line — the same string that serves as the speaker-view script and the reserved anchor for narration timing. `pace: "slow" | "normal" | "fast"` per scene is the only dial.
- **Scenes-tier foundation** (`src/scenes/`) — `sceneSteps`/`sceneDuration`, the shared timing spine `VideoRoot` and the Presenter both call, so MP4 pacing and click-through pacing cannot drift; a runtime validator (`validateVideo` / `assertVideo`) that reports a JSON-path pointer per issue and checks reference integrity across diagram, sequence and chart ids — a mis-wired `flow: ["api->queue"]` fails at author time instead of rendering a blank frame; and `SceneRenderer`, the single `switch (scene.kind)` a consumer never touches, exhaustive over all eleven kinds.
- **Motion primitive variants from the first visual review**: `Cursor` gains `shape` (arrow / hand / crosshair / dot) and forwards a `clickEffect` to `Ripple` rather than drawing its own; `Ripple` gains `variant` (ring / solid / double); `TypeText` gains `caret` (bar / block / underline / none), sized in `em` so it tracks font size; `Morph` gains `toChildren`, for cross-fading two different nodes occupying one box.
- **`SKILL.md` rewritten as a short entry point, plus a `references/` set.** `SKILL.md` now covers all four tiers and routes a task to one of `references/{diagrams,motion,scenes,data-display}.md` through a decision table, rather than trying to hold the detail itself. `references/diagrams.md` is deliberately the most prescriptive of the four — twenty numbered rules and a runnable pre-flight checklist — because it exists to stop the "create the nodes, wire up the lines, never look at the result" failure the scene schema was designed around. `references/scenes.md` presents `assertVideo`/`validateVideo` as a required authoring step, not an option. `references/` ships in the published package and `my-you-eye init` / `sync` copy it alongside `SKILL.md`.
- **`my-you-eye/video` — `VideoRoot`.** Assembles a `Video` into a Remotion `<TransitionSeries>`: each scene's length comes from `sceneDuration`, and `transition` maps onto `@remotion/transitions` fade/slide/wipe, with `"none"` a genuine zero-overlap cut that renders no `<Transition>` at all. Progress bar, chapter ticks (derived from `title` scenes) and watermark are driven by `VideoMeta`. `computeVideoDuration`/`sceneOffsets` are the single source the render and any embedding UI both use, so nothing can compute a different length for the same `Video`.
- **`my-you-eye/present/player` — `PlayerEmbed`.** Scrubs the exact `VideoRoot` composition through `@remotion/player`, sized off the same duration and size functions the renderer uses. It is its own subpath so the default `my-you-eye/present` entry stays free of a video renderer — verified at the artifact level: tracing every chunk reachable from the built `index`, `motion`, `scenes` and `present` entries finds no reference to `remotion` or `@remotion/*`, while `video` and `present-player` carry them as intended.
- **One full reference video** (`apps/video/src/data/video.ts`) — Title → Code with a diff → Diagram with data flow → Chart → Outro — rendered to a real MP4 as the acceptance test for the whole architecture: 1920×1080, 30fps, 1072 frames, 35.78s. The frame count is the sum of scene durations (1132) minus the four transition overlaps (60), which matches `nb_frames` in the rendered file exactly.
- **`components.json` / `COMPONENTS.md` now cover all four tiers** and document the entire `Video` schema — every scene kind's fields, re-parsed from `src/scenes/schema/*.ts` on every run rather than hand-copied — so a consuming project can author a video from the manifest alone.
- **`my-you-eye/present` — the live, reactive tier.** `useSteps` is the headless step-navigation hook (flattened from `sceneSteps`, so it agrees with the video timeline by construction); `<Presenter video={video} />` is the click-through presentation with keyboard nav, an `Esc` overview grid and fullscreen; `<SpeakerView />` shows the current and next step, the notes from `step.say`, and an elapsed timer, and opens in a second window.
- **Live-only diagram interactivity** — hovering a node highlights its edges, clicking focuses its neighbourhood, dragging explores the canvas. This is what the two-driver architecture (TODO.md D2) was for: inside a `<Player>` the frame belongs to playback, so a primitive cannot answer a hover. It arrives through a `LiveInteractionContext` that is **inert unless a provider is mounted** — and only `Presenter` ever mounts one, around the live stage. Reuses `ConnectionLine`'s existing `state="highlighted"` and `GraphNode`'s `variant="selected"` rather than adding styling, and `Canvas` already had the drag. No scene component gained a prop; they still take `{ scene }` and nothing else.
- **All eleven scene templates.** The six visual ones — `DiagramScene`, `SequenceScene`, `ChartScene`, `StatScene`, `CompareScene`, `WalkthroughScene` — join the five content ones below, and `SceneRenderer` now renders every `SceneKind` for real with no placeholder branch left. `DiagramScene` places nodes with `layered()`/`grid()` unless the data pins them, computes each `GraphGroup`'s rectangle from its members' bounds, draws edges on with the new `ConnectionLayer` `progress`, and runs `Trace` tokens for a step's `flow`. `SequenceScene` derives activation bars from message order.
- **Callouts that survive a transform.** `Annotation` mounts as a plain DOM sibling *inside* the transforming layer — `Canvas`'s pan/zoom children for `DiagramScene`, `Camera`'s scene div for `CodeScene` — in the same untransformed local coordinates every other element there uses, so the browser's own transform carries it on every frame and there is no sync code to drift. This is what let `CodeStep.annotate` finally render; it had been schema-valid and validated but silently inert.
- **Five content scenes** — `TitleScene`, `BulletScene`, `CodeScene`, `TerminalScene`, `OutroScene`. Each is a data-only wiring layer over existing primitives (`Reveal`, `Stagger`, `Highlight`, `Camera`, `CodeBlock`, `Terminal`), timed entirely off `useSequence(sceneSteps(scene), scene.pace)`. None of them accepts a `className`.
- **`CodeDiff`** (`src/scenes/code-diff`) — animates between two full sources: added rows grow in, removed rows collapse, changed rows swap old for new word by word (the two fades never overlap, so the row is legible at every frame). `linesDiff` runs the same LCS `wordDiff` already used, over lines instead of words, so there is one diff algorithm in the library rather than two; row grouping reuses `DiffBlock`'s `pairDiffLines` unchanged.
- **`Link`** (`src/ui/link`) — a styled `<a>`. Nothing in `src/ui/` exposed one standalone, and AGENTS.md §0 rule 1 forbids hand-rolling one outside it.
- **`src/lib/themes.ts`** — the theme-profile list, now shared by the showcase's theme picker and the scene schema's `VideoTheme` union instead of being declared in both.
- **Presentation components for screencasts and technical video.** Each composes existing primitives rather than restyling markup:
  - **`Terminal`** — shell session with prompt/command/output framing, composing `CodeBlock` for the output body.
  - **`DiffBlock`** — unified and split diff views with word-level intra-line highlighting.
  - **`DeviceFrame`** — browser / window / phone chrome to wrap a screenshot or a live demo.
  - **`Timeline`** — horizontal or vertical event sequences.
  - **`Comparison`** — before/after, either side-by-side or as a draggable wipe.
  - **`StatGrid`** — a grid of `StatCard`s with a shared column rhythm; `StatCard` itself gains a numeric delta and a sparkline slot.
  - **`Callout`** — `Alert`'s `note` / `tip` variants plus an `xl` presentation size, for on-screen asides large enough to read in a video.
  - **`SequenceDiagram`** — UML lanes, dashed lifelines, activation bars, notes, and self-messages. Message arrows are `ConnectionLayer` edges (no hand-drawn `<path>` anywhere in the component) with message kinds mapped onto the existing `sync`/`async`/`data`/`error` union; a self-message is the same edge mechanism with two waypoints. `progress` reveals items strictly in order and truncates the in-flight message to a true geometric prefix of its own route, corner included, rather than a beeline toward the reveal front.
  - **`Annotation`** — a leader-line callout for pointing at part of a diagram or screenshot. Path `d`, arc length, and arrowhead angle all come from `connection-line/geometry.ts`. The label auto-flips to the other side of the target before it would run past `containerWidth`, measured with `offsetWidth`. `progress` strokes the line on over the first 60% (via `stroke-dashoffset` computed from the prop — no CSS transition or keyframes) and fades the label in over the remaining 40%.
  - **`FileTree`** — a file/folder tree with git-status decoration and a trailing metadata column, built as a data-shaping layer over `TreeView` rather than a fork of it.
  - **`GraphGroup`** — a labelled boundary region (VPC, cluster, service boundary) drawn behind the nodes and edges it encloses. Stacking is DOM order, not `z-index`: render groups before nodes. Nests without compounding fills (flat 5% alpha per level) and tints by plain alpha compositing, never `backdrop-filter`, so it stays inside Canvas's drag performance contract (AGENTS.md §0.12).
- **`src/lib/layout.ts`** — `layered()` (longest-path DAG ranking with barycentre crossing reduction) and `grid()` placement, so a diagram's node positions can be computed instead of hand-placed. Shares `GRID`/`snap` with `graph-node/grid.ts` rather than redeclaring them. `scripts/prove-layout-crossings.mjs` measures the reduction on a fixture graph: **13 edge crossings → 1**.
- **`Port`**: `shape: "circle" | "socket"`. The half-disc "female port" look was previously accidental — a full circle straddling the node border with its outer half clipped by the node's `overflow-hidden`, which also meant row ports and legacy ports disagreed on shape. `socket` draws a true half-disc from SVG arc geometry, so the effect survives anyone touching an ancestor's `overflow`. The hit target stays a full circle.
- **`GraphNode`** header/footer variations: `headerIcon`, `headerStatus`, `subtitle`, `headerDots`, `accentColor`, `footerMetric`, `footerAction`, and `footerProgress` (reusing `Progress`). A `subtitle` takes the header to `HEADER + 1` cells — still a whole number of grid cells, so rows and ports stay grid-aligned per AGENTS.md §7.
- **`CellType`**: eight new value types — `sparkline`, `tags`, `code`, `color`, `hash`, `user`, `progress`, `secret` — each composing an existing component rather than restyling markup.
- **`TreeView`**: a per-node `trailing` slot (rendered after the `value` column) and a `className` prop. `TreeView` was the only component in the library without a `className`, so anything wanting to style a tree had to wrap it in a spare `<div>`.
- **`ConnectionLine`**: `variant="orthogonal"` with obstacle avoidance, explicit `waypoints`, and semantic `kind` (`sync` | `async` | `data` | `error`) as an axis independent of `state`.

### Changed

- **`Cursor` moves with easing rather than linearly** — the pointer now accelerates and settles instead of sliding at constant speed. This changes the default look (the previous behaviour is not recoverable by a prop), which is deliberate: the linear motion was the thing being complained about.
- **`Morph` documents what it actually is.** It interpolates position, size and opacity between two caller-supplied snapshots. It is not shape morphing and cannot turn one object into a different one — the showcase said neither. Its demos now show its real strengths: a card moving between layout slots, a cross-fade between two different elements, a list row expanding into a detail panel.
- **`Stagger` and `Reveal` now explain their relationship** — `Stagger` renders one `Reveal` per child with offset timing — and a side-by-side demo runs the same five chips both ways, so the difference is visible instead of described.
- **`CodeBlock`**: the frame's header bar and language badge extracted into `CodeBlock.chrome.tsx` (`CodeHeaderBar`, `LanguageBadge`) and `codeBlockVariants` exported. The same markup had accumulated three copies — two inside `CodeBlock` itself and a third in the scenes-tier `CodeDiff` — which matters because `CodeScene` cuts between a `CodeBlock` and a `CodeDiff` mid-scene, so any drift between them shows up as the header shifting on a step boundary. `CodeDiff`'s row padding was also aligned to `px-panel`/`py-panel` (it was `px-2`/`py-1.5`) so the code sits in the same place across that cut. No visual change to `CodeBlock`.
- Additive extensions carrying the visual scenes: **`ConnectionLine`/`ConnectionLayer`** gain `progress` (the stroke becomes a true geometric prefix of the route, reusing the arc-length walk the label-gap math already had, with the label and arrowhead held back until it completes); **`GraphNode`** gains `shape: "box" | "pill"`; **`Annotation`**'s `side` widens to include `"top"`/`"bottom"`; **`StatCard`**/**`StatGrid`** take a `ReactNode` value (so a live `CountUp` drops in), plus `positiveIsGood` and a sparkline `progress`; **`BarChart`**/**`LineChart`** gain `focus`.
- **`CodeBlock`** additionally gains `focusRange` (dims lines outside the range) and `lineId` (per-line ids for `offsetTop`-based measurement); **`Terminal`**'s `TerminalPromptGlyph` gains `"#"`; **`DiffBlock`** exposes the generic `lcsDiffFlags` its word diff already ran internally. All three are additive — omitted, every one renders exactly as before.
- **`CellType`**: the JSON popover now syntax-highlights, via `CodeBlock language="json" highlight` — `CodeBlock` already supported JSON, it simply wasn't switched on.
- **`ConnectionLine`** decomposed into `ConnectionPath` + `geometry.ts` / `layout.ts` / `gapped-path.ts`, so the routing math has one home shared with `ConnectionLayer`. Edge labels no longer sit on a translucent badge fighting the stroke; the path is interrupted beneath the label instead — the conventional diagramming fix, and readable on curved paths where the old semi-transparent badge was not.
- **`Slider`**: `step` now derives ~500 increments from the actual range instead of defaulting to `1`. The reported "low FPS" was two separate problems, neither of them dropped frames: `CellType`'s audio seek bar read its position from the `timeupdate` DOM event, which the HTML spec fires only ~4×/second (now driven by rAF while playing), and every other slider was *quantized* rather than jittering — `step=1` over a 0–100 range means the thumb can only land every ~4px on a 400px track. Confirmed there is no systemic cause: no `backdrop-filter` in the stylesheets, and `--backdrop-blur` is `0px` in every theme except neon and frosted.
- **`DataList`**: the "Label width" showcase demo rewritten to be self-explanatory (it previously showed three widths with nothing indicating what was varying).
- **`TexturedSurface`** no longer runs `getComputedStyle(document.documentElement)` on every render when an explicit `texture` was requested and the value is never consulted, and its two layer shapes moved into `TextureLayers.tsx` (the markup was inlined twice in one long render). It deliberately does **not** rasterize its textures to cached bitmaps: that was tried on the theory that the browser re-evaluates the `feTurbulence` filter per compositor tile, and the theory measures out false — with `background-size` varied per frame to force genuine re-rasterization, the SVG source ran ~17.5ms/frame against ~22.3ms for an equivalent cached PNG. Five-octave fractal noise cannot beat a bitmap resample unless the browser is already caching the filtered result, so a second cache only adds a larger, worse-resampling copy. (The reported texture lag is therefore still unexplained — see TODO.md.)

### Fixed

- **Substring highlights sat two characters to the left of the text they named.** The overlay anchored each rect at the line div's `offsetLeft` — its *border-box* left — but that div carries `px-panel`, so the first character actually begins 16px (≈2.2 monospace characters) further in. Every `highlightRanges` example in the showcase was therefore drawing a correctly-*sized* box over the wrong span, which is the other half of "highlighting random incomprehensible parts of the code": the `match` API fixed which characters were asked for, this fixes where they were drawn. The padding is read from computed style rather than hardcoded, since it's a theme token.
- **The `CodeScene` "Playing" demo was unreadable** (owner: "the 'Playing' scene is weird, i dont understand what it tries to convey"), for three independent reasons. A changed diff row *cross*-faded two absolutely-stacked layers, painting two different monospace strings onto the same pixels — mid-transition a row read `let sum = 0;bl = items.reduce(…`. The two fades no longer overlap, which costs one blank beat and buys a row that is legible on every frame. Separately the diff ran for the step's entire duration, so the rewritten source was never shown as ordinary code and the step's own `focus`/highlight had nothing to land on; it now settles into a plain `CodeBlock` partway through. And every camera keyframe was framed at the *container's* full width, which pins `min(W/w, H/h)` to 1 — the camera could only ever pan, never zoom, so a "focus lines 2–5" step looked identical to the wide shot before it. The focus rect now comes from the line elements themselves, with a zoom ceiling so leaning in doesn't crop the file away.
- **`Terminal`'s `rows` was a cap, not a height.** It set `max-height`, so the box still started short and grew line by line until it hit the ceiling — the exact behaviour `rows` exists to prevent (owner: "I dont like how the terminal's size gets bigger whenever a new line is added, I want to see a constant height terminal that does not change or move"). It is now an exact height — measured line-height × `rows`, plus the body's own measured padding — from the first frame onward, with the transcript scrolling underneath it. `flex-1` is dropped in that case, because a `0%` flex-basis wins over `height` in a column flex container and silently restored content sizing. `TerminalScene` now defaults to 12 rows: a scene draws into a fixed video frame, where a growing box makes the whole composition jump.
- **The `after` pane's header separator still vanished mid-reveal.** The previous round synchronised the fade across the whole column, which was the wrong fix: partial alpha *itself* is the problem, because a 1px `border-border` hairline drops below the eye's threshold long before the text beside it does. `Comparison` now reveals the after column with a left-to-right `clip-path` instead of an opacity ramp, so every pixel it draws is drawn at full strength.
- **Numeric `CellType`s mixed two alignments in one column.** The number/unit grid put the `1fr` on the *number*, which right-aligns a suffix correctly but tears a prefix apart — `$` pinned to the cell's left edge with the digits flung to the right (owner: "Currency type has dollar sign on the left, and the value on the right, is it purposely done?"). Types with no unit at all (`number`, `duration`, `signed`) skipped the grid entirely and rendered left-aligned. An empty leading `1fr` spacer gives every numeric type the same right-aligned behaviour and keeps a prefix glued to its digits.
- **`Annotation`'s arrowheads rendered in the page's text colour.** Every shape in `ARROWHEADS` paints with the `fill="currentColor"` *attribute*, which resolves against the inherited `color` property — a `fill-primary` class on the wrapping `<g>` sets that `<g>`'s own fill and is ignored by a child declaring its own. So the head came out near-black next to a correctly-accented leader line (owner: "why does triangle arrowheads … have smaller black arrowheads within them"). `ConnectionPath` already coloured its head with `text-*`; `Annotation` does now too.
- **The `+`/`-` markers and line numbers in a diff sat high in their rows.** A diff row is a flex container, and the gutter cells carried `text-xs`'s 16px line box against the code column's `leading-relaxed` 19.5px. A short cell stretches to the row's height but paints its glyph at the top of that box, so the markers rode ~2px above the code. Matching the line-height puts every cell on one shared baseline, which vertical centring would only have approximated.
- **Every DiagramScene rendered its nodes piled in the top-left corner.** `layered()`/`grid()` used the *gap* as the whole node PITCH — a position was `index * gap`, with the node's own extent never added. At the default 4-cell layer gap (64px) against a 12-cell-wide diagram node (192px), consecutive layers overlapped by 128px and an entire graph collapsed into roughly one node's worth of space. Every option there is named a *gap*, so it is one now: pitch is `nodeSize + gap`, with the footprint passed in. Crossing reduction is unaffected (it depends on ordering, not spacing) and `prove-layout-crossings.mjs` still reports 13 → 1. Separately, nothing centred the result — layout necessarily emits origin-anchored coordinates — so `centerOffset`/`shiftRects` centre content in the measured canvas, applied to the rects themselves rather than a wrapper transform so edges, flow tokens and annotation callouts stay in agreement.
- **Bezier edges kinked into an S on every short span.** The control handle was `max(dist * 0.4, 30)`; on a 60px edge that floor is *half the distance*, pushed out along two different normals. The handle now scales with how much turning the curve actually has to do, derived from the same dot products the anchor selection scores with — near-collinear normals get short handles and a nearly straight line, perpendicular ones get long handles and a properly round corner. Sampling is adaptive too, since gapped/trimmed beziers render as the sampled polyline.
- **`DomDriver` auto-paused forward playback before it ever moved.** The first tick after mount (or any `play()`/`seek()`, which reset `lastTsRef`) has no previous timestamp, so `dtSeconds` is 0 and `next = frame + 0`. Starting at frame 0 that satisfies the `next <= 0` boundary test, which the driver reads as "played backward into 0, stop" and sets `playing = false`. Masked everywhere `loop` is true (the pause branch is non-loop-only), which is every `MotionPreview` demo — `Presenter` is the one consumer using `loop=false`, so every scene it showed froze on its opacity-0 entrance frame. Owner: "the controls work fine, but not sure what Im looking at, I dont really see the scenes."
- **`highlightRanges` took character offsets nobody could verify.** `{ line: 2, start: 6, end: 18 }` cannot be checked by eye, so in practice the numbers drifted and landed mid-token (owner: "highlighting random incomprehensible parts of the code... I assume it might be because of the positional arguments it takes"). It now takes `match: string | RegExp` with an `occurrence` selector; text that isn't on the line highlights NOTHING rather than the wrong span. Offsets remain as an escape hatch.
- **Four showcase demos silently lost their Preview/Code tabs.** `extractDemoSource` rejected `render: () => { … }` block bodies outright, and `DemoSection` falls back to a plain box whenever extraction returns null — so any demo needing a local `const` looked structurally different from every other demo on its page.
- **A colour utility naming a token that doesn't exist is invisible to every check.** `bg-info/70` shipped in Timeline's span bars; there is no `--color-info` (StatusDot's own `info` variant resolves to `bg-primary`), so Tailwind emitted no rule and the bar simply wasn't there. tsc, eslint and Tailwind itself are all silent. New `check-tokens.mjs` compares source against the BUILT stylesheet — Tailwind emits a rule per utility it resolves, so a literal class with no matching rule is by construction one Tailwind rejected. That needs no model of Tailwind's namespace (a first attempt that enumerated prefixes and palettes produced ~40 false positives) and cannot drift. Verified in both directions, including that it fails on the original bug — which it did not, at first: `active: "bg-info/70"` is a single-word literal, and those had been skipped as unverifiable.
- **`GraphNode` row ports rendered as vertical lines** — see below; and `Port` gained `mount` to fix it.
- **`npm run validate` never typechecked anything.** Its first step was `tsc --noEmit`, but the root `tsconfig.json` is a solution file (`"files": []` plus project references), so that command checked nothing and exited 0. The only real typecheck was `tsc -b` inside `build`, which `validate` doesn't run — `build:lib` is tsup and `vite build` doesn't typecheck either. Every type error in `src/` had been invisible for as long as the script looked like that. Now `tsc -b --force`, with `--force` because the incremental cache will happily report success for a project it believes unchanged, which is the same silent pass in a different shape. This surfaced 15 pre-existing errors, all now fixed: `Tuner.tsx` used three state types it never imported; `Tuner.Preview.tsx` imported `React` as a named export of `"react"`; a `Presets.tsx` preset omitted a required field; `ChartFrame` declared `children` required though `loading`/`empty` short-circuit before calling it; `CodeBlock.highlight.tsx` annotated returns as `JSX.Element` under a config with no global JSX namespace; and the showcase held its texture in `useState("theme")` (inferred `string`) and passed it through four components typed `texture: string`, so the `TexturedSurface` union was unchecked at every one of those call sites.
- **Edges attached to nothing.** Owner: "it feels like you drew the components and slapped lines on top of it." An edge could only be specified as two *points*, so callers passed node centres and the stroke ran into each box. `anchors.ts` lets `from`/`to` be a shape instead: eight anchors per rect (four side centres, four corners), chosen by a cost that rewards leaving and arriving along the side's own outward normal rather than by shortest distance — shortest alone picks corners almost every time, which is exactly what reads as accidental. The chosen normal flows into the path math, so a bezier leaves and arrives perpendicular to the side it touches instead of always horizontally. `SequenceDiagram` was the reported example: messages ran lane-centre to lane-centre straight through the 12px activation bars, so an arrowhead landed *inside* the bar it pointed at.
- **Arrowheads penetrated their target.** The polygon had its base at the local origin and its tip 8px past it, so `translate(to)` put the tip 8px beyond `to` — i.e. inside the node, since `to` is a point on its border. Flipped to tip-at-origin and shared as `ARROWHEAD_POINTS` so `ConnectionPath` and `Annotation` can't drift.
- **Edge labels sat off the line.** Two independent causes: the badge was an inline box in a tightly-fitted `foreignObject`, so the anonymous line box's strut (inherited font metrics, not the badge's own `text-xs leading-none`) pushed it below the stroke; and its `x` was clamped into the route's x-bbox, shoving it off-centre on short or steep edges. Now a slack box centred on the anchor with flex centring — exact on first paint, before any measurement lands. Separately, the stroke gap under the label ran `halfWidth + 6` along the arc, overshooting the badge by 6px each side and biting a visible notch out of the line (owner: "why does the label delete or cover the part of the lines"), and on a steep edge used the half-*width* where the badge's *height* is what covers the stroke. It's a ray/box intersection against the badge's own border now.
- **`GraphNode`'s row ports rendered as vertical lines.** Owner: "is the port on that graph example supposed to look like a vertical line? I did not see that variation in the Ports showcase." It isn't a variation. The node's root carries both `overflow-hidden` and `contain: [layout paint]`, neither escapable by a descendant, and the socket bulged *outward* — so its entire visible half was clipped away, leaving only the flat chord's 2px stroke. New `Port` `mount` prop (`"outward"` default / `"inward"`) inverts the arc; row ports mount inward. The showcase demo for it uses a real clipping ancestor rather than a dashed rule standing in for one, because the existing socket demo cannot reproduce the bug.
- **`Timeline` rescaled every lane independently.** Each lane computed its own min/max, so two events with the same `at` in different lanes landed at different x positions and a lane whose events shared one `at` stretched that instant across the full width — which defeats the only reason `lane` exists. One scale over all events now. Also, point events are positioned proportionally to `at` and the label is by far the widest part of an event, so close neighbours always overlapped; `labelPlacement="stagger"` (the new default) alternates labels above and below the rule, making adjacent collisions impossible without measuring anything.
- **`Markdown` produced live `javascript:` links.** Link targets were passed straight to `href`, so `[x](javascript:alert(1))` rendered an executable URL — React only *warns* about those, it still sets the attribute, so nothing in the stack was stopping it. Targets are now scheme-checked (http/https/mailto/tel, plus relative and anchor links), and anything else renders with no href at all. In the same file, `escapeHtml` was applied to strings then passed as JSX *text children*, which React escapes again — so "Tom & Jerry" displayed as the literal "Tom &amp;amp; Jerry". Verified with `renderToStaticMarkup` and removed; React's own escaping is the correct and only layer.
- **`Spotlight` rendered nothing at all in two of its three demos.** Its root was a block box with `overflow: hidden` whose children were all absolutely positioned — a diagram's nodes, a dashboard's cards — so it had no normal-flow content to derive a height from, collapsed to 0px, and then clipped its own (correctly positioned) scrim and children out of existence. Measured live in the showcase: 0px tall before, 64px and 176px after. It now defaults to `w-full h-full`, which is a no-op for normal-flow content because `height: 100%` against an auto-height parent resolves to `auto` — the one demo that did render is unchanged at 144px.
- **`Pulse` didn't start or end at rest.** The wave was `sin(t·2π)` rescaled into [0,1], which sits at 0.5 — already mid-breath — at both ends of every period and only reaches true rest a quarter-period late. A finite `loop` therefore settled on a different value than it started from, reading as a snap. It's one hump per period now, `sin(t·π)`, which is 0 at both ends and peaks in the middle.
- **`Shake`'s first frame was already displaced.** Its oscillation term is naturally 0 at frame 0, but the jitter term is raw noise with no such property, and it was scaled only by `decay` — which is at full strength at progress 0. Jitter is now gated by the eased phase as well, so both terms start at exactly 0.
- **`Camera` moved at raw constant speed** between keyframes, the last unstyled movement curve in the motion tier. Legs are now shaped by the same easing/spring vocabulary every other primitive uses, extracted into `core/legEase.ts` so `Camera` and `Cursor` share one definition instead of each carrying a copy. It pins only the two endpoints, matching `useProgress` — clamping the middle to [0,1] (as the extracted copy did) silently flattens `snappy` and `bouncy` into the same critically-damped curve.
- **The showcase frame readout printed a raw float** (`40.99800000000001/120`). `DomDriver` reports the unrounded rAF-accumulated frame deliberately, since sub-frame precision is useful to a logic consumer like the Presenter's seek comparison; `MotionPreview` is a display, so it rounds at that boundary. Every motion demo shares this one readout, which is why it appeared throughout.
- **`Cursor`'s hand glyph was unreadable at 18px**, where a single intricate outline collapses into a blob. Rebuilt from separated bold primitives — one extended finger, two folded knuckles, a palm — with real gaps between them. `Cursor` also gains a `children` escape hatch for a fully custom pointer, centred on the tracked position since an arbitrary node has no predictable tip.
- **`Spotlight`'s scrim inverted in every dark theme.** It dimmed with `--color-fg`, which is near-black in the light palette but flips to `oklch(0.95 …)` in `dark`, `neon` and the rest — so the "dim everything except this" overlay *lightened* the surroundings. Replaced with `--shadow-scrim`, a fixed near-black token that doesn't move with the theme, and softened the defaults (`feather` md→lg, `dim` 0.7→0.6). The demos were rebuilt around what the primitive is for: spotlighting a region of code, a node in a diagram, one card in a dashboard.
- **`Slider` printed a raw float.** Deriving ~500 steps from the range (the earlier smoothness fix) made `String(value)` render `33.400000000000006`, which read as noise and spilled past the right edge of the row. Displayed precision now derives from the step, and the readout is `tabular-nums shrink-0` so it holds constant width mid-drag. The input's own `value`/`step` are untouched.
- **`Wipe variant="radial"` never finished revealing wide boxes.** A `circle()` percentage radius resolves against `sqrt((w²+h²)/2)`, and the old reasoning compared that to the box's half-diagonal — correct only for a centre origin. Every origin here is an edge midpoint, where the farthest corner is `sqrt(w² + (h/2)²)` away: on a 400×100 box a 100% radius reaches ~291px against the ~403px needed. Worst case approaches `sqrt(2)`, so the radius now sweeps to 142%.
- **`TextSwap mode="roll"` rolled the incoming line the wrong way.** Its offset was driven by `progress` rather than `1 - progress`, so the new text began correctly positioned and travelled *away* while fading in. It now rises from below and settles, like an odometer.
- **`Highlight`'s overlays hugged the glyphs.** `fill`/`box`/`glow` get breathing room from a new `--spacing-highlight` token applied as a negative inset — not padding, which would have pushed the text apart.
- **`Shake` read as mechanical**: the `rotate` amplitude was too small to notice (4°→14°), the default oscillation too fast (now `slow`), and the motion ran at constant speed — it now decays through an eased envelope so it settles rather than stopping dead.
- **Motion showcase presentation** — demo content that sat flush top-left is centred, and reveal-type demos hold on their starting state before animating so the "before" is visible. Both are implemented once in `MotionPreview`, frame-driven off `useTimeline` rather than a timer. `Trace`'s canvas was enlarged too; its path had been clipped.
- **The manifest generator silently dropped any schema field whose doc comment contained a semicolon.** `splitTopLevelFields` scanned for top-level `;` without skipping comments or strings, so the comment split the segment mid-sentence and the field it documented vanished from `COMPONENTS.md` with no error. `DiagramStep.focus` ("Node ids to spotlight; everything else dims") was lost this way. It matters more than an ordinary doc bug: the manifest is what an agent in a consuming project reads to learn what it may write, so an omission reads as "this feature doesn't exist."
- **`Camera` and `CodeScene`'s measurement effects could spin forever under frame capture.** Each called `setState` unconditionally from a `useLayoutEffect` whose dependencies change identity every render (`useSequence` returns a fresh object each time). A live rAF preview hid it — every tick yields to the browser — but Remotion's synchronous capture crashed with React error #185 the moment a `code` scene mounted. Guarded with value equality (`rectsEqual`/`rectRecordsEqual`/`keyframesEqual`), matching what `useCanvasSize`/`useFrameSize` already did. Found by rendering the reference video, which is precisely the class of bug a real render is meant to catch.
- **Charts animated with a CSS transition over a `progress`-driven opacity.** `BarChart`'s bars and `Heatmap`'s cells carried `transition-opacity` while their opacity was a function of `progress`. Under frame capture that does nothing; in live mode it lags the timeline by the transition duration — so the same scene rendered to MP4 and rendered live disagreed, which is the exact failure the progress-in convention exists to prevent. Removed from both; the remaining transitions in `PieChart`/`ScatterPlot` are hover-only and stay. The new `focus` dimming also moved from a raw `opacity-30` to the token-mapped `opacity-muted`.
- **`TreeView` + `CellType type="image"`**: an image value rendered a 32px thumbnail inside a 24px tree row and overflowed it. New `--spacing-thumb-sm` token and a `compact` size on `ImageDisplay`, which `TreeItem` opts every image value into automatically. Image rendering outside a tree is unchanged.
- **`ConnectionLine`**: `orthogonal` obstacle avoidance only tested the route's vertical spine. For a flat edge that spine degenerates to a point, so a route could pass the check while both of its horizontal legs ran straight through the obstacle. Both legs are now tested (`rectBlocksHorizontalSpan` / `elbowBlockedByRect` in `geometry.ts`).
- ~~**`DataTable`**: sticky header restructured to render outside `ScrollArea`.~~ **Retracted** — this entry was never true. `git show` across every revision of `DataTable.tsx` confirms `<TableHeader sticky>` has always rendered inside `ScrollArea`. Nothing was changed and nothing has regressed; the entry is struck rather than deleted so the record of the false claim survives.

- **`src/motion/` — a frame-driven motion engine**, published as `my-you-eye/motion` (remotion-free) and `my-you-eye/motion/remotion` (the sole module importing remotion, so a plain-UI consumer never pulls a video renderer into their bundle). Ships as a subpath of this package rather than a separate `@lib/motion`, so one version bump moves the whole library — see TODO.md D1.
  - **Foundation:** `MotionRoot`, `DomDriver` (rAF clock: play/pause/seek/reverse/rate, honours `prefers-reduced-motion`), `RemotionDriver`, `useTimeline`, `useProgress`, `useSequence`, and the `Timing` / `Beat` / `EasingName` / `SpringName` contract. Primitives never call a clock API; both drivers write through one `TimelineProvider`, so the same primitive renders identically in a video and in a live presentation. This implements the driver abstraction AGENTS.md §9e defers — see TODO.md D2 for why `@remotion/player` alone is insufficient (inside a Player the frame is owned by playback, so nothing can react to a hover, drag, or live value change).
  - **Timing is semantic, not numeric.** `Beat` is `"instant" | "quick" | "normal" | "slow"` (raw frames remain an escape hatch), so a consuming project cannot pick a janky duration — taste stays in the library. `easing` and `spring` are mutually exclusive at the type level, not by documented precedence.
  - **25 primitives.** Rewritten: `Reveal`, `Stagger`, `TypeText`, `Highlight`, `Slide` (`SlideTransition` kept as a deprecated alias). New: `Wipe`, `Draw`, `Unmask`, `Spotlight`, `Pulse`, `Shake`, `Ripple`, `Trace`, `Camera`, `CountUp`, `TextSwap`, `Caption`, `Morph`, `Cursor`, `Beat`.
  - `CountUp` reuses `src/lib/format.ts`, so tweened numbers format identically to `CellType` without crossing the tier boundary. `Camera` measures via an `offsetLeft`/`offsetTop` walk, never `getBoundingClientRect()`, which returns post-transform pixels and would compound with the camera's own zoom. `Spotlight` dims via a box-shadow cut-out and never touches `filter`/`backdrop-filter` (AGENTS.md §0.12).
  - New **`motion` showcase group**, each demo wrapped in a live play/pause/replay/scrub preview.
- **`scripts/check-motion.mjs`**, wired into `npm run validate` — fails the build on any wall-clock API (`useCurrentFrame`, `Date.now`, `performance.now`, `setTimeout`, `setInterval`, `requestAnimationFrame`, unseeded `Math.random`) outside the driver layer, on any CSS `transition`/`@keyframes`/`animation:` in the tier, on either direction of a ui↔motion import, on remotion escaping its one allowed module, and on a primitive folder not reachable from `src/motion/index.ts`. Non-determinism corrupts MP4 output frame-by-frame rather than failing loudly, so it needs a build gate rather than review.

### Changed

- **`apps/video`** imports from `my-you-eye/motion` instead of the `packages/motion` `file:` dependency.

### Removed

- **`packages/motion/`** — migrated into `src/motion/`. The pnpm-monorepo plan (old Phase 5) is cancelled; see TODO.md D1.

- **`ConnectionLayer`** — renders many edges in a single `<svg>`, where `ConnectionLine` renders one full-size stacked `<svg>` per edge (30 edges meant 30 of them, with the attendant layout cost and z-order fights). Both share all path/arrowhead/label geometry through one internal `ConnectionPath`, so the arrowhead-angle and point-at-t math exists in exactly one place.
- **`src/lib/format.ts`** — the pure `Intl` number/percentage/bytes/duration/currency/signed/compact formatting extracted from `CellType`, so the forthcoming `CountUp` motion primitive can format identically without crossing the `src/ui` tier boundary (AGENTS.md §9b).
- **`Slider`**: `size: "sm" | "md"` variant. **`Button`**: `size: "icon-sm"` variant. Both added so `CellType` could compose real components instead of native elements.
- **`CellType.shared.tsx`** — one `useTruncated` hook + `EllipsisBadge`, replacing three duplicated `ResizeObserver` blocks.
- **`--spacing-control`, `--spacing-thumb`, `--width-audio-time`, `--min-width-audio-min`** tokens.

### Fixed

- **`CodeBlock`**: substring highlights (`highlightRanges`) were positioned from hardcoded font metrics (`CHAR_W = 7.2`, `LINE_H = 19.5`, `PAD = 16`), so every highlight silently drifted under any of the 9 themes or 7 font families. Now measured from real rendered geometry via a hidden ruler.
- **`CodeBlock`**: `highlightRanges` now forces `wrap={false}`. The overlay assumes one visual row per logical line, so a wrapped line desynced every rect below it — a correct-but-scrolling block beats a silently-misaligned wrapped one.
- **`CodeBlock`**: the line-number gutter scrolled out of view horizontally; it is now sticky with an opaque background. The floating copy button's `-mb-7` negative-margin hack is replaced with absolute positioning, and `navigator.clipboard` is guarded so the component can't throw in a non-secure context.
- **`ConnectionLine`**: `labelPosition` linearly interpolated between the endpoints while the component drew a cubic bezier, so labels floated off curved edges. Now evaluates the actual rendered path — closed-form cubic for `bezier`, length-walked polyline for `stepped`.
- **`ConnectionLine`**: the label badge used an inline `backdrop-filter` while rendering inside `Canvas`'s transforming layer — precisely the composite-repaint failure mode AGENTS.md §0.12 exists to prevent. Removed. Label width was guessed as `label.length * 3.5`, clipping non-ASCII and wide-glyph labels; now measured. `rounded-sm` → token-mapped `rounded-ui-sm`.
- **`GraphNode`**: legacy `ports` (used when `rows` is absent) distributed across header height plus one grid cell, ignoring the node body entirely, so on any node taller than 48px every port bunched near the top. Now spread across the node's real height, snapped to grid lines via `grid.ts`.
- **Zoom-invariant measurement**: `ConnectionLine` and `GraphNode` measured with `getBoundingClientRect()`, which reports post-transform viewport pixels, then fed the result back as untransformed layout/SVG units. Inside `Canvas`'s `scale(zoom)` layer that is wrong by exactly the zoom factor — labels drift sideways and ports spread across `zoom ×` the node's height. Both now use `offset*`, which is layout-space.

### Changed

- **`CellType`**: `AudioDisplay` composes `Slider` + `Button` instead of hand-rolling `<input type="range">` and `<button>`; `ImageDisplay` composes `Image` instead of hand-rolling `<img>` twice. Arbitrary spacing values mapped to tokens.
- **`Canvas`** deliberately left untouched — it uses no native scrolling, so routing it through `ScrollArea` would fight the drag performance contract (AGENTS.md §7) for no reuse win.

- **Scrollbar tokens** — `--scrollbar-width` / `--scrollbar-radius`. `globals.css` scrollbar rules are now token-driven instead of hardcoded `6px`/`3px`, making AGENTS.md §0.10's "all token-driven" claim true. Same 6px/3px visual result.
- **`--color-surface-opaque`** (tokens.css + all 9 theme files) — guaranteed-opaque companion to `--color-surface`, same mechanism and rationale as `--color-canvas-surface`. Automatically enforced across themes by `check-themes.mjs`'s `color-` prefix rule.
- **`--shadow-subtle`** token for hover-lift affordances (defined, not yet applied).
- **`--spacing-panel-sm` / `--spacing-panel-lg`** (12px/24px) alongside the existing 16px `--spacing-panel`, giving Card/Alert/StatCard a shared 3-step padding scale.
- **`--spacing-tree-row` / `--spacing-tree-row-compact`** — fixed grid-unit row-content heights for `TreeItem`.
- **`--width-data-list-label-sm/-md/-lg`** for `DataList`'s label column.
- **`--scrollarea-fade-size`** token + `.scroll-fade-x/-y/-xy` CSS-mask classes.
- **`ScrollArea`**: `orientation` (`"vertical" | "horizontal" | "both"`) and `fade` (CSS-mask edge fade) props. Base class now sets `scrollbar-gutter: stable`.
- **`Table`**: a real showcase (Composition / Variants / Density / Sticky header) replacing an empty `demos: []` placeholder that existed only to satisfy `check-showcase.mjs`.
- **`TreeView`**: `density` prop; `indent` now accepts `"sm" | "md" | "lg"`.
- **`DataList`**: `density`, `striped`, and `labelWidth` props.
- **`Card` / `Alert` / `StatCard`**: `size` prop (`"sm" | "md" | "lg"`).
- **Tier-boundary lint rules** for the upcoming `src/motion` / `src/scenes` / `src/present` layer (AGENTS.md §9b), plus `check-showcase.mjs` and `registry.ts` coverage for them. Inert until those directories exist.

### Changed

- **`TableHeader`** sticky background: `bg-bg` → `bg-surface-opaque`. It previously used the page background regardless of the surface the table sat on, so the sticky header was a different colour from its own table and rows showed through at the seam on translucent themes.
- **`TableHead`**: row height is now padding-driven and matches `TableCell` exactly, instead of a fixed `h-8`/`h-10` — closes a ~2–5px header/body height mismatch that misaligned columns between a sticky header and its body.
- **`Table` / `TableRow`**: removed the no-op `density` variant (both values mapped to `""` while `DataTable` passed the prop through, so callers believed it worked). Density is now owned by `TableHead`/`TableCell`; `DataTable`'s `density` prop is unaffected.
- **`Table`**: `variant="striped"` class string no longer carries a stray leading space.
- **`TreeItem`**: row-content height is now a fixed `--grid-unit` multiple rather than intrinsic/stretched, so the chevron and the elbow connector always agree on vertical centre — previously a taller-than-text value kinked the guide line. Consistent with AGENTS.md §7's "height is a function of row count, never content-driven".
- **`TreeItem`**: the value wrapper no longer truncates itself (width constraint only) — `CellType`'s own truncation detection and "…" popover now actually fire, where the outer clip used to win.
- **`TreeView`**: `variant="condensed"` deprecated in favour of `density="compact"`; raw-number `indent` deprecated in favour of `"sm" | "md" | "lg"`.
- **`DataList`**: `variant="compact"` deprecated in favour of `density="compact"`; label/value row restructured from flex to a two-column CSS grid, so long labels truncate instead of wrapping.
- **Density vocabulary unified** to `density: "compact" | "normal"` across `Table`, `DataTable`, `DataList`, `TreeView` — previously three names (`density`, `variant="compact"`, `variant="condensed"`) for one concept. Old props still work, marked `@deprecated`.
- **`patterns/graph/GraphNode.tsx`** renamed to `GraphNodeRenderer.tsx` to match its export. Node width now comes from `NODE_WIDTH` alone, instead of that plus an independently-drifting `max-w-40` class pinning every editor node to exactly 160px.
- **`Card`/`Alert`/`StatCard`** default padding is now a shared token-sourced `size="md"` (16px). Card's default is visibly tighter than before and now matches Alert/StatCard; the previous 24px is available as `size="lg"`.
- **`Card variant="elevated"`**: `shadow-lg` → the `shadow-elevated` token.
- **`--shadow-card` / `--shadow-elevated`**: softened to two-layer shadow recipes.
- **`Button`**: focus ring is now `ring-inset`; transition timing made explicit via `--duration-fast` / `--ease-standard`. Same for the `Combobox` / `MultiSelect` triggers.
- **`CommandPalette` / `Combobox` / `MultiSelect`**: internal `ScrollArea` uses `rounded-b-[inherit]` so the scrollbar clip matches the popover's corner radius.

### Fixed

- **Scrollbar gutters no longer cut across rounded corners** in `ScrollArea`, `DataTable`, `CommandPalette`, `Combobox`, and `MultiSelect` — fixed by applying the radius to the scrolling element itself plus `scrollbar-gutter: stable`.
- **`DataTable`**: the previous `[Unreleased]` claim that the "sticky header [was] restructured to render outside ScrollArea" was **never true** — `<TableHeader sticky>` has been inside `ScrollArea` in every revision of the file since it was created, so this was an unimplemented aspiration rather than a regression. The underlying complaint (scrollbar over the rounded corner) is now genuinely fixed as described above. Entry corrected below.

### Platform hardening (merged from `master`, ships to consumers first in this release)

### Added

- **`--color-warning-fg` token** — added to `tokens.css` `@theme` and all 9 theme files (default via `dark.css`, brutal, comic, contrast, frosted, glass, metallic, neon, stark), each chosen to pass ≥4.5:1 WCAG AA against that theme's `--color-warning` in both light and dark mode. Closes the gap where `warning` was the only semantic color pair without a dedicated `-fg` token.
- **`check-contrast.mjs`**: 3 new declared-token pairs — `warning-fg/warning`, `fg/surface`, `muted/surface` — checked across all 9 themes × light/dark (all pass without needing any theme value changes).
- **`check-contrast.mjs`**: a bounded class-level cross-wire guard that scans `src/ui/**/*.tsx` (excluding showcase files) for a `bg-<sem>` and a mismatched `text-<sem2>-fg`/`text-bg`/`text-fg` co-occurring in the same Tailwind class string (grouped by modifier prefix, e.g. `hover:`/`data-[state=…]:`, to avoid false-pairing unrelated states) and fails if the rendered pairing doesn't hit 4.5:1 in every theme/mode. This is the check that would have caught the `Button`/`Badge` danger mis-wiring below. See its `NOTE(human)` for the heuristic's known limits (doesn't join classes split across array elements or separate `cn()` arguments).

### Changed

- **New `decorators` category** (governance framework, Track B). Formalized the five-category model in `AGENTS.md` §1 — components / themes / decorators / motion / effects — with a category map, a "which home does this belong to" step, and a triage workflow for decomposing HTML found elsewhere into existing categories (or identifying the new entry that must be added first). Added a §2-decorator checklist covering the rules specific to wrapper-style visual effects.
- **`TexturedSurface` moved** from `src/ui/patterns/textured-surface/` to `src/ui/decorators/textured-surface/` as the reference decorator. Public import path is unchanged (`import { TexturedSurface } from "my-you-eye"`) — the move is internal. Its showcase `group` changed from `patterns` to the new `decorators` tab.
- **`check-showcase.mjs`** now recognizes category container dirs (`patterns`, `decorators`, `effects`) instead of hardcoding `patterns`, so category folders aren't mistaken for component folders missing a showcase.
- **`SKILL.md`** (consumer-facing) gained a `decorators` catalog section plus guidance on wrapping and nesting decorators to compose effects.

### Fixed

- **WCAG AA contrast failures** (theme/profile audit):
  - `Badge` solid `warning` variant used `text-bg` as a stand-in for a missing `-fg` token (measured 2.0–2.6:1). Now uses the new `text-warning-fg`.
  - `Badge` solid `success` variant had the same `text-bg` hack even though `--color-success-fg` already existed (broken ≥2.26:1 in brutal light/dark, frosted-dark, glass-dark). Now uses `text-success-fg`.
  - `Badge` solid `danger` variant and `Button` `danger` variant both rendered `bg-danger` with `text-primary-fg` instead of `text-danger-fg` (e.g. glass-dark: 3.09:1 vs the correct 6.02:1). Fixed both; grepped the rest of `src/ui` for the same `bg-<X> text-<Y>-fg` cross-wire — no other instances found.
- **Type-check no-op**: `npm run validate`'s Types step ran bare `tsc --noEmit`, which — because root `tsconfig.json` uses project references with `files: []` — traversed no files and reported 0 errors unconditionally. Changed to `tsc -p tsconfig.app.json --noEmit`, the config that actually covers `src/**`. This surfaced 6 pre-existing type errors, now fixed:
  - `CellType.complex-displays.tsx`: `TreeDisplay`'s `replacements` prop was typed `unknown[]` instead of `UrlReplacement[]`, tripping when forwarded to `TreeView`. Retyped at the source (imported `UrlReplacement` from `./CellType`).
  - `CodeBlock.highlight.tsx`: `Cannot find namespace 'JSX'` (React 19 / automatic JSX runtime no longer exposes a global `JSX` namespace) — added `import type { JSX } from "react"`.
  - Showcase theme-selector state (`App.tsx`, `Sidebar.tsx`, `DemoSection.tsx`, `ComponentPage.tsx`): `texture` was typed as a bare `string` even though it's genuinely restricted to `TexturedSurface`'s `TextureKey | "theme"` union (confirmed: `handleThemeChange` sets it to `"frosted-glass"`/`"brushed-aluminium"`/`"theme"` depending on the selected theme). Added a shared `ShowcaseTexture` type in `showcase/types.ts` (`NonNullable<TexturedSurfaceProps["texture"]>`) and used it across all four files, including `ComponentPage.tsx` which only surfaced once the others were fixed (cascade).

- **`TexturedSurface`**: fixed a nesting bug where an inline-texture surface (`paper-grain`/`frosted-glass`/`brushed-aluminium`) silently zeroed the opacity of any nested `texture="theme"` child, by replacing the shared `--texture-opacity-surface` kill-switch with a dedicated `--texture-suppress` flag that the theme path always resets on itself. No existing rendered output changes — verified byte-identical for every current showcase composition; a new "Nested inline → theme" demo shows the previously-invisible child now rendering. `Canvas` now also zeroes `--texture-opacity-surface`/`--texture-suppress` on its transforming layer so `texture="theme"` surfaces are genuinely suppressed inside it (its prior claim, based only on `--texture-opacity`, was not actually reachable by the surface opacity path); its comment now also states that non-theme `TexturedSurface` (numeric-opacity path) cannot be suppressed by CSS and must not be placed inside `Canvas`.
- **`TexturedSurface`**: `TEXTURE_STRENGTHS`, `TEXTURE_CONFS` and `LAYER_SVGS` are now typed against the `TextureKey` union instead of `Record<string, …>`, so a texture missing from any of the three tables fails to compile. Added a DEV-only `console.warn` when an inline `texture` prop has no matching config (previously silently fell through to theme rendering). Added a `?? 0` fallback for `LAYER_OPACITY[layer]` so an untyped/bad `layer` degrades to `opacity: 0` instead of an invalid `opacity: NaN`/`1`.
- **`svg-utils.ts`**: `PAGE_MEDIUM_URI` now sources its data URI directly from `layerPaper.surface.medium.primary` instead of re-calling `pAssets` with hand-copied numbers that had silently drifted from the `page.medium` preset AGENTS.md claimed it mirrored. Rendered output is unchanged (same params); the drift is now impossible to reintroduce independently. AGENTS.md updated to describe the true (surface.medium) source and to clarify that `texture="theme"` mode's `strength` only selects the SVG preset, not opacity.
- **`Presets.tsx`**: fixed a pre-existing `MetallicState` type error (`tileableMetallicSvg` call missing the required `angle` field) — the field is unused by that generator, so output is unchanged.
- **`Tuner.Preview.tsx`**: fixed an invalid `type React` import from `"react"` (no such export) by importing `CSSProperties` directly.
- **`Tuner.tsx`**: fixed missing `PaperState`/`FrostedBlurState`/`MetallicState` type imports (previously relied on them being in scope, which they weren't); added a top-of-file NON-CANONICAL comment — its state is a design playground, not the shipped preset matrix.
- **`TexturedSurface`**: inline texture path no longer wraps children in a `relative` div (fixes flex `justify-between` layout for header). Decorative elements use `-z-10` and `pointer-events-none` so non-positioned children stack above naturally.
- **`DateTimeTzDisplay`**: timezone badge no longer clipped — date+time merged into a `min-w-0 flex-1 truncate` group that absorbs space deficit before the `flex-shrink-0` badge is ever touched. Removed `flex-1` to keep badge left-aligned next to time. Zero-padded day (`2-digit`) and hour (`2-digit`) for aligned table cells.
- ~~**`DataTable`**: sticky header restructured to render outside ScrollArea — scrollbar no longer covers the top-right rounded corner.~~ **Retracted — never implemented.** See the corrected entry above.
- **`TreeDisplay` / `ArrayDisplay`**: "…" badge now conditional on actual overflow via `ResizeObserver` + `scrollWidth > clientWidth`. Removed `flex-1` from preview span so content stays left-aligned.

### Added

- **`--texture-type` CSS token** — themes declare their texture type (`paper-grain`, `frosted-glass`, `brushed-aluminium`), used by `TexturedSurface`'s `texture="theme"` path.
- **`--theme-font` CSS token** — themes declare their preferred font; showcase auto-syncs font picker.

### Changed

- **`comic` theme**: recolored from warm cream/red to pulp newsprint (`oklch 0.92 0.025 65`) with CMYK cyan-blue primary, golden yellow secondary, near-black ink borders.
- **`metallic` theme**: shifted from warm (hue 0) to cool gray-blue (hue 255) palette; dark mode uses `screen` blend for texture visibility.
- **Paper grain & frosted glass presets**: SVG noise params updated across all layers (higher frequency, more octaves, larger tiles).
- **Page ↔ surface presets swapped** for all three materials — page (background) now has coarser noise at `LAYER_OPACITY 0.55`, surface is finer at 0.30.
- **`DateTimeTzDisplay`**: zero-padded day (`2-digit`) and hour (`2-digit`) for aligned table cells.
- **`DataTable.showcase`**: `lastLogin` column widened to `"lg"` (26%) for datetime-tz breathing room.
- **Version bump**: 0.2.1 → 0.2.2

### Fixed

- **`TableCell`**: added `overflow-hidden`/`min-w-0` so cell content correctly truncates at the cell boundary under `table-layout: fixed` instead of visually spilling into adjacent cells.

### Added

- **`DataTable`**: `columns[].width` hint (`xs`–`xl`) for proportional column sizing under fixed layout, rendered via `<colgroup>`.
- **`DataTable`**: `layout` prop (`"fixed" | "auto"`) — `"auto"` sizes columns to content with horizontal scroll, for rows with divergent content widths.
- **`TruncatedCellValue`** — universal popover for truncated text. Uses `useLayoutEffect` + `useRef` to detect `scrollWidth > clientWidth` (fires after layout, so dimensions are accurate). Only shows the badge and Popover when actually truncated. Uses `overflow-hidden whitespace-nowrap` (no CSS `text-overflow: ellipsis`) in truncated state to avoid double "…". Applied to `text` (default) and `status` CellType variants.

### Changed

- **`DataTable.showcase`**: restructured to 4 focused demos — Default, Striped, Scrolling + sticky header, Truncation. 20 users → 10. "Compact & striped" replaced with "Striped" (same 6 columns as Default, just striped). Truncation split into sub-tables (Text & Links, Complex) with `<hr>` separators.
- **`Table.showcase`**: removed "Variants & density" demo (empty demos array — kept file for check-showcase).
- **`DataList.showcase`**: renamed from "DataList" to "List". Added "Striped" demo (via `[&>div:nth-child(odd)]`) and "Scrolling" demo (bounded container with 20 items). Removed "Long values".
- **`DataList`**: added `overflow-hidden` to root `<dl>` and `min-w-0` to each flex row, matching the TableCell width-containment fix.

- **CellValue numeric display visual hierarchy** — all numeric types refactored to use `Intl.NumberFormat.formatToParts()` with per-part styling via a `styledParts` helper:
  - `number` — integer at `font-medium`, decimal/fraction at `text-muted text-xs`, grouping commas dimmed.
  - `percentage` — uses `style: "percent"` (locale-aware `%` placement), value anchored, `%` sign at `text-muted text-xs`.
  - `bytes` — auto-selects unit (B/KB/MB/GB/TB) then renders value at `font-medium` with unit at `text-muted text-xs` via `style: "unit"`.
  - `duration` — coarsest unit at `font-medium`, finer units at `text-muted text-xs` with muted spacing between.
  - `currency` — new type using `style: "currency"` (default USD), amount anchored, currency symbol at `text-muted text-xs`. Fraction and grouping also dimmed.
  - `signed` — new type with up-arrow icon + `text-success` for positive, down-arrow + `text-danger` for negative, value anchored at `font-semibold`.
  - `compact` — new opt-in prop on `number`, `bytes`, and `currency` types: passes `notation: "compact"` to `Intl.NumberFormat` (e.g. `1.2M`). The compact suffix renders at `text-muted text-xs`.

- **CellValue date display visual hierarchy** — three date subcomponents redesigned for scanability:
  - `DateSystemDisplay` now uses `Intl.DateTimeFormat.formatToParts()` to style month+day at `font-medium` with the year/wkday at `text-muted text-xs` — the comma stays, but hierarchy comes from weight/color not separators. `tabular-nums` on all digits.
  - `DateTimeTzDisplay` splits into three visually distinct zones: compact muted date (same treatment as DateSystem), `font-semibold` time as the anchor, and the timezone offset in a small `bg-muted/10` pill badge.
  - `DateHumanDisplay` relative string now renders at `font-medium text-primary` so it has presence in the column.

### Fixed

- **Showcase header overlap** — removed `sticky top-0 z-50` from the header so it stays in normal flow instead of floating over sidebar/main content when scrolling. Mobile sidebar `top-[57px]` → `top-0` since the header is no longer fixed.

### Removed

- **`FilingTabs` standalone component** — deleted `src/ui/patterns/filing-tabs/`. Filing tab visual is now a variant of `Tabs` (`variant="filing"`), not a separate component tree.

### Changed

- **`Tabs` now threads `variant` via context** — `Tabs` (Root) accepts a `variant` prop that propagates to `TabsList`, `TabsTrigger`, and `TabsContent` via React context. Sub-components still accept an explicit `variant` prop that overrides the context value. Existing `"underline"` and `"pills"` variants are unchanged.
- **New `Tabs variant="filing"`** — file-folder-style tabs with seamless active-tab-to-panel merge via background-match + `-mt-px` overlap. Tab bar is `width: fit-content; max-width: 100%` (content-width, no full-width stretch) with `overflow-x: auto` for many-tab scrolling. Inactive triggers use `translate-y-[2px]` to sit behind the active tab. `scrollIntoView` on focus ensures keyboard-navigated tabs are visible. Replaces the former `FilingTabs` component.
- **`Tabs.showcase.tsx`** — adds single "Filing" demo (replaces three identical FilingTabs demos from the deleted component).

- **CellValue JSON and Tree previews** — both types rewritten for meaningful scanability:
  - `json` no longer shows a raw 50-char `JSON.stringify()` slice. Instead, renders first 3 key:value pairs (or array items) with syntax-colored tokens via a hand-rolled tokenizer: keys in `text-secondary`, string/number/boolean values in `text-primary font-medium` (anchor), nulls in `text-muted italic`, punctuation in `text-muted`, nested objects/arrays collapsed to `{N}`/`[N]` pills. A `Badge` pill shows `N keys` or `N items`. Empty objects/arrays show `empty` in muted italic. Circular references and BigInt handled safely via a `WeakSet`-tracking replacer.
  - `tree` no longer shows only `{N}`. For objects, renders the first 4 key names after a count badge (e.g. `3 keys id, name, score…`). For arrays, shows a `N items` label. Empty trees show `empty`.
  - Both keep the existing popover-on-click interaction (full `CodeBlock` / `TreeView`).

### Added

- **`feTurbulence seed` support** — `FrostedBlurState` now accepts optional `seed?: number`, threaded through `frostedBlurSvg` and `fullFrostedSvg`. Enables multiple independent noise fields for layered/wang-tiled compositing.
- **`PAGE_MEDIUM_FROSTED_LAYERS`** — new export in `svg-utils.ts`: comma-separated list of 3 frosted-glass SVG data URIs at different randomness seeds for layered page overlay. Replaces single-URI `PAGE_MEDIUM_FROSTED_URI`.
- **Layered offset compositing for glass theme** — `html::before` now stacks 3 copies of the frosted noise at coprime sizes (1×, 0.667×, 0.5×) with offset positions and per-layer blend modes (overlay/screen/normal). Combined with seed diversity, eliminates visible tile periodicity.
- **Glass theme frosted page texture** — mesh gradient moved from `::before` to `html[data-theme="glass"]` background; a new `::before` overlays frosted-glass noise using the `--texture-*` token system (same pattern as comic). Tokens: `--texture-opacity: 0.22`, `--texture-opacity-surface: 0.15`, `--texture-blend: hard-light`, `--texture-size: 3334px`.
- **Frosted glass presets retiled for ≥10 cycles** — all 9 layerFrosted presets updated: `tile = ceil(10 / freq)` to guarantee minimum cycle density. Page layer tiles now 2000–5000px (prev 350–500), surface 667–1250px (prev 250–350), foreground 250–500px (prev 140–200). Eliminates visible periodic repetition at any viewport size.
- **Option B for noise mode Tile size slider** — `FrostedGlassNoise` now keeps the user's requested `tile` for CSS `background-size` (slider always responsive), while `frostedSvgBody` internally generates SVG at ≥10-cycle `genTile`. SVG viewBox decoupled from display size: grain scales down proportionally with display tile, but the slider never "goes dead."
- **Seeded procedural blob placement for gradient mode** — `FrostedGradState.seed` drives a mulberry32 PRNG that places 10 blobs at random positions (instead of 4 hardcoded blobs). Same seed always produces the same arrangement (deterministic). Backward compatible: without `seed`, the original 4 hardcoded blobs are used.

- **`TexturedSurface.ParamTable`** — static subcomponent that renders a 3×3 layer×strength matrix for any texture. Each cell shows the combination as a small textured badge. Enables copyable one-liner showcase demos (`<TexturedSurface.ParamTable texture="paper-grain" />`) instead of loops in the code view.
- **`TexturedSurface` showcase redesigned** — single-instance demos per texture (paper-grain, frosted-glass, brushed-aluminium) with literal JSX for direct copy-paste. `render: () => <Tuner />` fix so the code extractor sees JSX, not a named function reference.

- **`FilingTabs` pattern** — `src/ui/patterns/filing-tabs/`. Browser-tab-style tabs where the active trigger merges seamlessly into the content panel via concave radial-gradient notches (`::before`/`::after` pseudo-elements). Z-index layering: active trigger at `z-20`, panel at default (`z-10` via `relative`), inactive triggers at `z-0`. Notch radius reads `var(--radius-ui-lg)` so it tracks theme changes. `min-w-[calc(var(--radius-ui-lg)*3)]` prevents notch overlap on narrow tabs. `overflow-visible` on `TabsList` avoids clipping the notches. Wraps Radix `Tabs` primitives with no DOM contract changes.

- **`TexturedSurface` qualitative per-layer noise presets** — three tiers now use materially different SVG noise parameters (frequency, octaves, contrast stretch, tile size) instead of just scaling opacity of the same grain. Page: coarse low-freq (0.035) high-contrast (3.2) noise. Surface: medium. Foreground: fine high-freq (0.11) low-contrast (1.6) noise. Applied to all three materials (paper, metallic, frosted). Theme mode still uses opacity scaling via CSS calc.
- **`TexturedSurface` unified render path** — merged separate tiled/full render branches into a single path using `tileSize` presence to split tile vs cover layers. Eliminates code duplication and enables both modes from the same conf structure.
- **`TexturedSurface` `alignToViewport` prop** — optional boolean (default `false`). When true, tiled texture layers use `background-attachment: fixed` for viewport-anchored phase alignment across nested surfaces. Degrades gracefully to independently-tiled layers when a `transform` ancestor breaks the fixed attachment (no error, just lost alignment).
- **`TexturedSurface` `layer` prop** — `"page" | "surface" | "foreground"` (default `"page"`). Three-tier texture hierarchy with distinct noise assets per tier. Lighter layers use finer higher-octave noise at reduced tile size for qualitatively lighter grain, not just lower opacity.
- **`TexturedSurface` theme-mode uses factory-generated SVGs** — theme mode now generates `--texture-paper` inline from `LAYER_SVGS["paper-grain"]` per layer instead of reading raw SVG data URIs from CSS tokens. Removed hardcoded SVG data URIs from comic.css (remnants predating `texture-factory.ts`). The page-level `html::before` overlay still reads the theme's `--texture-paper` token for full-page Comic feel.
- **`TexturedSurface` isolation hardening** — all render modes (tiled, full, theme) now use `isolate` on the root element, ensuring mix-blend-mode on texture layers never leaks outside the component's stacking context. Prevents double-texture artifacts when TexturedSurface contains elements with their own `::after` textures.
- **`--texture-opacity-surface` token** — new theme token split from `--texture-opacity`. `--texture-opacity` now controls page-level overlay (via `html::before`), `--texture-opacity-surface` controls surface-level texture (via `TexturedSurface::after`). Both default to `0` in `tokens.css`, required by all themes.
- **`tileableMetallicSvg` in svg-utils** — anisotropic noise with `stitchTiles='stitch'` for seamless tiling; no SVG-level rotation wrapper. Used by Tuner when metallic angle > 0.5°.

### Changed

- **Texture opacity split (page vs surface)** — `TexturedSurface::after` now reads `--texture-opacity-surface` instead of `--texture-opacity`. Comic theme: page overlay at `--texture-opacity: 0.7`, surface texture at `--texture-opacity-surface: 0.35` for contrast. Frosted/metallic moved their surface opacities to the new token (page overlay off). All other themes set both to `0`.
- **Tuner metallic preview (rotated path)** — now renders a centered square layer sized to `2 × max(w, h)` via ResizeObserver, applying CSS `transform: rotate(angle)`. Container `overflow: hidden` clips the excess. Non-rotated path keeps `absolute inset-0` tiled.
- **Presets "Heavy brush"** — uses `tileableMetallicSvg` with same oversized square + CSS `rotate(45deg)` approach.
- **TexturedSurface rendering strategy per material** — Frosted and rotated materials now use an element-sized (non-tiled) SVG layer sized by container-query formula (`calc(100cqw + 100cqh)`), provably covering the element at any rotation angle. Paper and 0° metallic keep tiling but add a second grain pass at a coprime tile size (97px for paper, 127px for metallic) at 15% opacity to break residual periodicity. Frosted receives a fine dither noise overlay at 3% opacity to suppress colour banding.

### Fixed

- **DemoSection width squeeze** — replaced `flex items-center justify-center` default layout with a plain block container. Added `layout?: "fill" | "center"` to demo entries (default `fill`) so wide components (Combobox, MultiSelect, Progress, CodeBlock, Textarea) fill available width, while small inline components can opt into centered layout.
- **CodeBlock empty header bar** — the header `<div>` is now conditional: only rendered when `header` or `language` is present. When absent, the copy button floats over the code area's top-right.
- **CodeBlock colors** — replaced `bg-secondary`/`text-fg`/`text-muted` with dedicated `--color-code-bg`/`--color-code-fg`/`--color-code-muted` tokens, defined in every theme. Background now sits slightly recessed from the page surface with comfortable contrast.
- **CodeBlock language badge placement** — badge rendered in the header bar when present; as a subtle top-right overlay (paired with copy button) when there is no header bar.
- **TreeView structural identity** — added `kind?: "object" | "array"` to `TreeNode`. Branches now show `{} N` or `[] N` sigils with child count. Object keys vs values are visually distinct via weight/color. Array indices render as dim monospace. Depth guide lines highlight on hover to trace the parent path. Empty collections show as `[]`/`{}` explicitly.
- **TreeView `objToTreeNodes`** (CellValue) — now passes `kind: "object"` or `kind: "array"` on branch nodes so JSON trees display correct sigils.
- **Toolbar actions overflow on narrow viewports** — actions div (`New` button) was not explicitly stretching to full width in the `<sm:` flex-column layout, causing it to overlap the search field. Added `w-full sm:w-auto` so it fills the column on narrow screens and reverts to content-width on desktop.
- **TexturedSurface explicit textures invisible on opaque backgrounds** — `::after` with `-z-10` rendered behind the opaque `bg-surface`, hiding the overlay on any non-translucent theme. Replaced with a three-layer positioned stack (solid bg → texture overlay at `opacity` + no blend mode → content) that works on any background.
- **TexturedSurface metallic SVG vertical banding** — `baseFrequency='0.02 0.5'` (extreme directional noise) created visible vertical seam-like transitions. Changed to isotropic `baseFrequency='0.4'` for clean grain without directional artifacts.
- **TexturedSurface explicit-texture rendering strategy** — SVGs now use `feColorMatrix` to output pure black with noise-controlled alpha (R=G=B=0, A=c×noise_R). The overlay renders at `mix-blend-mode: normal` (no CSS blend mode), compositing a dark grain directly on the background. This avoids the static-TV-snow look of full-color feTurbulence output and works universally on any background color (light or dark) without blend-mode-dependent visibility. Paper (alpha cap 0.4), frosted (0.6), metallic (0.5). Per-texture strength opacities: paper 0.35/0.60/0.90, frosted 0.20/0.35/0.50, metallic 0.15/0.30/0.50. Frosted uses `baseFrequency='0.005' numOctaves='4'` (sub-visible cloud-like haze for etched glass), metallic uses `baseFrequency='0.5 0.005'` (directional for brushed metal streaks).

### Added

- **Code surface color tokens** — `--color-code-bg`, `--color-code-fg`, `--color-code-muted` added to `@theme` in `tokens.css` and every theme file. Automatically enforced by `check-themes.mjs`.
- **TreeView `kind` field** — optional `kind?: "object" | "array"` on `TreeNode` enables structural sigils, child counts, and dimmed array indices. `hovered` tracking highlights depth guide lines along the path from root to the hovered row.

- **Canvas performance under Glass theme** — `background-attachment: fixed` on `html[data-theme="glass"]` replaced with a `position: fixed; pointer-events: none` `::before` pseudo-element (own composited layer, never repaints). `Canvas` now overrides `--backdrop-blur` and `--texture-opacity` to `0` as inline custom properties on its transforming layer, so no descendant (including anything a consumer renders inside a node) applies `backdrop-filter` or texture while panning/zooming — a structural fix, not a per-component patch. `will-change: transform` moved onto that single transforming layer only (removed the temptation to put it on individual nodes). `GraphNode` gained `contain-[layout_paint]` so one node's paint/layout never cascades to its siblings.
- **Theme color defects (contrast + hierarchy)** — base `--color-bg` softened from pure white (`oklch(1 0 0)`) to `oklch(0.985 0 0)`. Glass light `--color-border` was a white border on a light background (invisible); now a themed, sufficiently-opaque tone. Glass dark `--color-primary` was *darker* than glass light `--color-primary` (an inversion — dark-mode accents must gain luminance); now brighter, paired with a near-black `--color-primary-fg` (matches the pattern every other theme already uses for dark-mode primary). Semantic colors (`--color-danger`, `--color-success`, `--color-warning`) were carrying alpha in Glass; now fully opaque everywhere — transparency is reserved for `--color-surface-*`. `--color-bg` is opaque in every theme now (was `/0.8` in Glass).
- **Badge / Kbd vertical cramping** — new `--density-chip-min-h` / `--density-chip-py` tokens; both components now use a `min-height` instead of relying on `py-0.5` alone.

### Added

- **`scripts/check-contrast.mjs`** — wired into `npm run validate`. Asserts WCAG AA (≥4.5:1) for `fg`/`bg`, `muted`/`bg`, `primary-fg`/`primary`, `danger-fg`/`danger`, `success-fg`/`success`, `secondary-fg`/`secondary` across every theme, light and dark, by resolving the same cascade the browser uses (theme file overrides tokens.css/dark.css by source order; a theme's own `.dark` block overrides its own light block).
- **Canvas surface boundary tokens** — `--color-canvas-surface` (opaque, per-theme) and `--texture-opacity` / `--texture-blend` (per-theme, default off) added to `tokens.css` and every theme file; enforced by `scripts/check-themes.mjs`. `GraphNode` now renders with `bg-canvas-surface` instead of `bg-surface`.
- **Typography depth** — `--text-3xl`, `--text-4xl`; `--font-weight-normal/medium/semibold/bold`; `--leading-tight/snug/normal/relaxed`; `--tracking-tight/normal/wide`.
- **Motion tokens** — `--duration-fast/normal/slow`, `--ease-standard/in/out`. Replaced hardcoded `duration-300` (Progress) and `duration-200` (Drawer) with token-driven values.
- **Z-index scale** — `--z-base`, `--z-canvas-grid`, `--z-canvas-controls`, `--z-dropdown`, `--z-overlay`, `--z-toast`. Replaced hardcoded `z-50`/`z-10`/`z-[100]` in Canvas, Dialog, Drawer, Popover, Tooltip, DropdownMenu, Select, Toast.
- **Focus ring tokens** — `--focus-ring-width`, `--focus-ring-offset`. Replaced hardcoded `ring-2`/`ring-offset-2` across all focusable primitives.
- **`TexturedSurface` rebuilt as a real overlay** — the texture is now a `::after` pseudo-element (`pointer-events-none`, opacity/blend from theme tokens, sized from `--texture-size`) instead of being baked into the element's own `background-image`. It rasterizes once and is a no-op in every theme except `comic` (the only theme that sets `--texture-opacity` above 0), enforced by the boundary tokens above.

### Removed

- **`TexturedText`** — the earlier "paper texture" attempt on text (`bg-clip-text` + a fixed blend mode, regardless of theme) only changed colors and font sizes; it didn't model texture as an overlay, had no per-theme on/off, and duplicated `Typography`'s scope. Removed rather than patched — text-clip textures can't share the overlay model `TexturedSurface` now uses. `TexturedSurface` (below) is the supported way to apply texture.

### Changed

- **Toast shadow** — `shadow-lg` → `shadow-elevated` so toast shadows use the theme's `--shadow-elevated` token instead of a hardcoded Tailwind shadow. Fixes toasts ignoring theme shadows (visible in Glass theme's tinted shadows).
- **Glass dark mode `--color-primary-fg`** — changed from purple-tinted `oklch(0.15 0.05 290)` to neutral `oklch(0.1 0 0)` so foreground text works on success/danger colored backgrounds without hue clash.

### Added

- **Brutal theme** (`brutal.css`) — neo-brutalism with stark warm off-white bg, punchy orange primary, bright yellow secondary, thick 3px black borders, solid block offset shadows (4px/8px), sharp radii (4px/0px).
- **Stark theme** (`stark.css`) — strict monochrome with pure white/black backgrounds, zero saturation, micro-contrast surfaces, black/white primary buttons, ultra-thin borders.
- **`--color-success-fg` and `--color-danger-fg` tokens** — new token layer across all themes (tokens.css, dark.css, neon.css, contrast.css, comic.css, glass.css). Each theme defines appropriate foreground colors for success and danger semantic backgrounds, matching each theme's primary-fg pattern. Toast uses `text-success-fg` / `text-danger-fg` instead of `text-primary-fg`, giving every theme independent control over toast variant text colors.
- **GraphNode radius** — `rounded-ui` → `rounded-node` so node corner radius (`--radius-node: 6px`) is fixed and invariant across all themes. Only `--radius-ui*` tokens are themeable.
- **Glass theme contrast fix** — darkened bg (light `0.95→0.92`, dark `0.12→0.08`), secondary changed to dark low-opacity wash (light) / bright low-opacity wash (dark), surfaces bumped 5-10% opacity, dark mode primary darkened (`0.70→0.48`) for white primary-fg universally, all semantic fg tokens unified to white.
- **Glass theme redesign** — complete color token overhaul for true glassmorphism. Mesh gradient backgrounds (light: blue-violet-amber-cyan radial spots; dark: deep indigo-violet-cyan-teal glows). Surfaces at 50-85% opacity with 24px backdrop blur. Vibrant indigo primary (`oklch 0.55 0.22 290`). Expanded radii (16px/10px/24px). Tinted shadows. Improved contrast ratios on frosted surfaces.

### Added

- **Plus Jakarta Sans font option** — `--font-plus-jakarta` token in `tokens.css`, `@font-face` via Google Fonts, `[data-font="plus-jakarta"]` rule in `globals.css`, selectable from the showcase header dropdown.

## [0.2.0] — 2026-07-18

### Added

- **Glass theme** — `glass.css` profile with semi-transparent glass surfaces (15-65% opacity), 24px backdrop blur on surfaces, teal/neutral gradient background (light) / deep space with cyan-violet-magenta radial glows (dark), glass edge highlights via `inset box-shadow`. Multiple color-scheme iterations during development.
- **Comic theme** — `comic.css` profile with cream/paper-like background (SVG noise filter texture), warm saturated colors, thick borders (`2px`), rounded corners, playful 3D drop shadows, Comic Sans font family via `--font-comic` token.
- **Comic Sans font option** — `--font-comic` token in `tokens.css`, `[data-font="comic"]` rule in `globals.css`, selectable from the showcase header dropdown.
- **Surface token layer** — `--color-surface`, `--color-surface-hover`, `--color-surface-active`, `--color-surface-elevated` tokens in `tokens.css` and all theme files, decoupling component surfaces from page background.

### Changed

- **CellValue truncation** — all render paths (text, number, percentage, date, datetime, bytes, duration, status, tree fallback, default) now wrap text in `truncate` elements so content gets ellipsis when the column is too narrow.
- **CellValue AudioDisplay** — replaced hardcoded pixel values `min-w-[200px]`, `w-[100px]` with Tailwind rem equivalents (`min-w-48`, `w-24`) so they respect user zoom.
- **Toast variants** — default variant uses `bg-surface-elevated` instead of `bg-bg` (fixes invisible toast on transparent glass backgrounds); success/danger variants use `text-primary-fg` instead of `text-bg` for the same reason.
- **Glass theme opacity** — `--color-surface-elevated` bumped from 30% → 65% opacity (light) and 25% → 55% opacity (dark) for readable overlay content while preserving frosted glass feel.
- **Card** — background migrated from `bg-bg` to `bg-surface` (base surface token).
- **Dialog, Drawer, Popover** — backgrounds migrated from `bg-bg` to `bg-surface-elevated` (elevated surface token).
- **GraphNode** — background migrated from `bg-bg` to `bg-surface`.
- **Glass theme** — multiple color scheme iterations (warm → cool blue → teal+neutral) based on feedback.
- **Font selector priority** — `[data-font]` rules remain unlayered so font dropdown always overrides theme default fonts.
- **Theme data attributes** — `[data-font]` selectors placed after theme `@import` statements so font selector takes priority.
- **OrchestratorNode width** — wrapper gets `position: relative` and GraphNode receives `max-w-[160px]` so right-side port anchors always align with the actual node right edge.

### Added

- **CLI tool** — `bin/my-you-eye.mjs` with `init` (copies SKILL.md + components.json to `skills/`), `list` (component table), `sync` (overwrite re-copy). Zero external deps. Ships via `package.json` `bin` and `files`.
- **SKILL.md** — agent skill file shipped with the package for AI agents in consuming projects.
- **components.json** — machine-readable component catalog with group, name, and variant metadata for all 52 components.

### Changed
- **Toast backgrounds** — success/danger variants changed from translucent (`bg-success/10`) to solid (`bg-success text-bg`, `bg-danger text-bg`).
- **GraphNode footer text** — changed from `"table"` to `"source"` in all variant demos.
- **Table sticky header** — removed `overflow-x-auto` from Table wrapper so `<thead>` sticky positions relative to outer `ScrollArea`.
- **StatCard layout** — `grid grid-cols-3 gap-4` → `flex flex-col gap-4` to prevent text overflow in narrow masonry columns.
- **TreeView demo height** — `h-80` → `h-[440px]` so 13 expanded items show without scroll.
- **Header controls** — native `<select>` elements replaced with reusable `Select` component (Radix-based, `size="sm"`) for theme and font pickers.
- **Popover positioning** — `updatePositionStrategy="always"` so popovers recalculate position on scroll and stay attached to their trigger.
- **CellValue JSON popover** — removed redundant custom `CopyButton` (CodeBlock has built-in copy-on-hover). Removed "JSON" header label. Widened preview to `max-w-[250px]`.

### Fixed

- **Custom scrollbar consistency** — replaced native `overflow-auto` divs with `<ScrollArea>` in Combobox (options list), CommandPalette (results list), DrawerBody (content area). CodeBlock `<pre>` gets the same webkit + Firefox scrollbar styling.
- **Textarea auto-resize** — changed from `useEffect`-based to `onChange`-based resize so it works on every keystroke, not just the first.
- **Port drag not moving node** — added `onMouseDown` stopPropagation to port hit zones so drag starts don't propagate to node drag handler.
- **Avatar images** — replaced `i.pravatar.cc` with `http.cat` (placekitten returned 521).
- **CellValue line limit** — compressed to 188 lines (was 327), under the 250-line lint limit.
- **Textarea unused import** — removed stale `useEffect` import.
- **CellValue audio display wrapping** — widened time label to `w-[100px]` and added `whitespace-nowrap`.
- **Table showcase** — removed duplicate "Striped + compact" demo and duplicate "Column alignment (numbers right)" demo.
- **GraphNode showcase** — all 3 demos use consistent row-accent-footer design with meaningful metadata.
- **Port showcase** — "Sides" and "Row-aligned ports" demos now use node-border-like containers matching GraphNode's port dot layout.
- **Canvas showcase white screen** — extracted `DraggableCanvasDemo` into module-level component to avoid hooks-in-render-function bug.
- **Showcase layout** — removed md:grid-cols-2 grid and column-divider; CSS columns pack uneven heights without ragged whitespace.
- **Port overlap** — multiple ports on same side no longer stack at top-1/2; distributed vertically by index.
- **ScrollArea export** — fixed missing named export so ScrollArea is consumable from the public API.

## [0.1.0] — 2026-07-17

### Added

- **Drawer component** — slide-in panel from left/right via Radix Dialog. Sizes: `sm | md | lg`. Subcomponents: Header, Title, Description, Body, Footer.
- **Combobox component** — autocomplete with search input inside Popover. Keyboard navigation, filtered options list.
- **CommandPalette component** — ⌘K-style fuzzy search overlay with grouped actions, keyboard navigation, and keyboard shortcut hints.
- **DataTable pattern** — auto-rendering table from `columns: {key, header, type, align}` + rows array, each cell rendered via CellValue.
- **Canvas components** — Canvas (drag-to-pan, ctrl+scroll zoom), GraphNode (grid-locked height, row-anchored ports, header/body/footer slots with traffic-light dots), Port (in/out variants, connected/highlighted states).
- **CellValue numeric types** — `number` (monospace, right-align, Intl.NumberFormat), `date`/`datetime` (relative + absolute), `bytes`, `duration`, `array` (chips via Badge).
- **CellValue JSON copy button** — copy-to-clipboard button in the JSON popover header.
- **Table alignment** — `align` prop on TableCell and TableHead (left/center/right). Numbers render right-aligned.
- **Table sticky header** — `sticky` prop on TableHeader for scrollable tables.
- **TreeView keyboard navigation** — arrow keys, Home/End for focus movement.
- **TreeView guide lines** — vertical indent guides connecting parent to children.
- **TreeView controlled state** — `expandedKeys`/`onToggle` props for external expand control.
- **TreeView depth-based expand** — `defaultExpandedDepth` (default 1) replaces all-collapsed default.
- **Select `showIndicator` prop** — suppress the checkmark indicator on SelectItem.
- **Showcase masonry layout** — CSS columns (columns-1/2/3), column-rule divider. Short and tall components pack without ragged gaps.
- **Showcase profile switcher** — dropdown in header to toggle between light/dark/neon/contrast profiles.
- **Showcase font switcher** — dropdown to toggle between Sans, Serif, Mono across the entire showcase.
- **Showcase token reference** — color swatches, spacing bars, radius samples, text sizes under the `typography` tab.
- **Showcase `canvas` group** — new tab for Canvas, GraphNode, Port components.
- **Theme/profile system** — profiles defined in `src/styles/themes/*.css` as complete token-override blocks. `--border-width`, `--backdrop-blur` tokens wired to Card and Dialog.
- **Theme validation** — `scripts/check-themes.mjs` asserts every profile defines the full color token set; wired into `npm run validate`.
- **Sample profiles** — neon (frosted, cyan glow) and contrast (bold borders, no shadows) shipped.
- **Snapping helper** — `snap()`/`useSnap` in canvas folder for 16px grid snapping.
- **URL replacements** — `replacements` prop on CellValue for pattern-based label display on URLs.
- **Global scale CSS hook** — `html { font-size: calc(1rem * var(--scale, 1)) }` ready for a scale slider.
- **GitHub Actions publish workflow** — auto-publishes to npm when a `v*` tag is pushed.
- **AGENTS.md rules** — §4 showcase layout fixed infrastructure; §0.9 theme/profile token-override contract.

### Changed

- **Dark mode** — moved from inline in tokens.css to `src/styles/themes/dark.css`.
- **Magic values → tokens** — replaced hardcoded `p-4`, `gap-3`, `gap-2`, `gap-1`, `opacity-60`, `shadow-sm` etc. with semantic token-mapped Tailwind classes across all component files.
- **Badge soft variants** — rewritten with proper Tailwind v4 `/15` opacity syntax (was a silent no-op).
- **GraphNode ports** — repositioned outside node border using `right-full`/`left-full`, labels never overlap node content.
- **CellValue JSON display** — now renders as headerless CodeBlock inside the Popover. Preview text truncated to prevent overflow.
- **Showcase demo containers** — DataList and TreeView variants displayed side-by-side instead of separate wide containers.
- **GraphNode rows alignment** — keys left-aligned with truncation, values right-aligned.
- **GraphNode header dots** — changed from three gray circles to red/yellow/green traffic-light window control colors.
- **GraphNode row hover** — added `hover:bg-muted/10 transition-colors` to rows for subtle interactive feedback.
- **GraphNode footer** — removed diamond icon prefix; footer content renders cleanly without a prefix.
- **GraphNode height** — content-driven height replaced with grid-derived height when `rows` prop is used.
- **Package renamed** — from `@sadigaxund/ui` to `my-you-eye`.
- **Canvas showcase** — merged 3 separate demos (empty grid, static nodes, draggable nodes) into a single "Pipeline canvas" demo with 3 draggable ETL nodes using row-based GraphNode.

### Fixed

- **Canvas dot grid** — `0.5px` → `1.5px` dots, removed `color-mix` for cross-browser compatibility.
- **Badge soft variant** — `bg-opacity-15` was a silent no-op in Tailwind v4; soft variants now properly show tinted backgrounds.
- **GraphNode showcase** — Variant nodes all sat at `x=0, y=0` overlapping each other. Staggered to 0/200/400 positions.
- **GraphNode "With accent & ports"** — missing `position: relative` container caused node to float against viewport.
- **Alert icon demo** — missing `max-w-lg` wrapper made icon demo stretch full width while others didn't.
- **Port label spacing** — circle and label were almost touching; added `gap-2` between them.
- **StatCard padding** — `p-panel` override (16px) was tighter than CardContent default `p-6 pt-0` (24px). Removed override to let default spacing apply.
- **Showcase overlay demos** — added `overflow-visible` to demo containers so Dialog/Popover/Tooltip portals don't clip.
- **Showcase 2-column layout** — full-width separators broke grid auto-flow, pushing all content to left column. Replaced with `gap-y-8`.
- **TreeView JSON overflow** — JSON values longer than container width spilling over. Preview now truncates with ellipsis.
- **GraphNode demo overflow** — "With rows" node positioned at `x=10` crossed the center column separator. Moved to `x=80`.
- **Showcase URL demos** — replaced privacy masking with visual link labels (e.g. `example.com/path`, `API Docs →`).

## [0.0.0] — 2026-07-17

### Added

- **Scaffold** — Vite + React + TypeScript + Tailwind v4 project setup.
- **Design tokens** — base color palette (bg, fg, primary, secondary, success, warning, danger), border radius, font families, text sizes.
- **Showcase app** — auto-discovering component showcase with group tabs and dark mode toggle.
- **ESLint config** — flat config banning styled native elements outside `src/ui/`, hardcoded color values, restricted imports.
- **Validation pipeline** — `npm run validate` runs type checking, linting, showcase coverage check, and full build.
- **CI** — GitHub Actions workflow running validation on push and PR.

### Components

- **Phase 1** — Spinner, Button, Input, Label, Card, Badge, Alert.
- **Phase 2** — Checkbox, RadioGroup, Switch, Textarea, Select, FormField.
- **Phase 3** — Dialog, Tooltip, DropdownMenu, Popover, Toast, ConfirmDialog.
- **Phase 4** — Tabs, Breadcrumbs, Pagination, Avatar, Skeleton, EmptyState, Table.
- **Phase 5** — PageShell, Toolbar, StatCard.
- **Phase 6** — Separator, Progress, StatusDot, Kbd, CellValue.
- **Phase 7** — Canvas (initial), GraphNode, Port.
- **Phase 8** — ConnectionLine, ScrollArea, Image, FileDrop, Avatar, CellValue (image/audio), MultiSelect.
