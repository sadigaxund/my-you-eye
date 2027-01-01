# Components

> Auto-generated from `*.showcase.tsx` and `src/scenes/schema/*.ts` by `scripts/gen-manifest.mjs`. Do not edit by hand.

Import from whichever subpath matches what you need:

```tsx
import { Button, Card } from "my-you-eye";
import { Reveal, Stagger } from "my-you-eye/motion";
import { CodeScene, DiagramScene, SceneRenderer } from "my-you-eye/scenes";
import { Presenter, SpeakerView, useSteps } from "my-you-eye/present";
import { PlayerEmbed } from "my-you-eye/present/player";
import { VideoRoot } from "my-you-eye/video";
import "my-you-eye/styles.css";
```

**162 components** across 13 groups and 4 tiers (`ui` / `motion` / `scenes` / `present`).

## Video schema

`my-you-eye/scenes` is the entire authoring surface for a video: one `Video` object, described field-by-field below. Nothing in this schema is a `className`, `style`, color, frame count, or pixel coordinate — appearance and pacing are the library's job, not the caller's (TODO.md D5). `<VideoRoot video={video} />` (`my-you-eye/video`) renders it to MP4; `<Presenter video={video} />` / `<PlayerEmbed video={video} />` (`my-you-eye/present`, `my-you-eye/present/player`) render the same object live, with identical pacing.

### `Video`

| Field | Type | Description |
|---|---|---|
| `meta?` | `VideoMeta` | — |
| `scenes` | `Scene[]` | — |

### `VideoMeta` (`Video.meta`)

| Field | Type | Description |
|---|---|---|
| `fps?` | `24 \| 30 \| 60` | Frames per second. Default 30. |
| `size?` | `VideoSize` | Output dimensions. Default "1080p". |
| `theme?` | `VideoTheme` | Theme profile. Default "default". |
| `appearance?` | `"light" \| "dark"` | Light or dark rendering of the chosen theme. Default "dark" — video content is watched on a bright screen in a dark room far more often than the reverse. |
| `font?` | `FontMode` | Typeface set, from the same list the showcase's font picker uses. Default "sans". |
| `title?` | `string` | Video title. Used for the Remotion composition id and the presenter's document title; never rendered into a frame (author a `title` scene for that). |
| `watermark?` | `string` | Persistent corner handle/watermark, e.g. "@yourchannel". |
| `progressBar?` | `boolean` | Thin progress bar along the bottom edge of every frame. Default true. |
| `chapters?` | `boolean` | Chapter markers derived from `title` scenes. Default true. |

### Fields every scene accepts (`SceneBase`)

| Field | Type | Description |
|---|---|---|
| `id?` | `string` | Stable id — used for chapter markers, presenter deep-links, and to name the scene in validation errors. Derived from the index when omitted. |
| `pace?` | `Pace` | Coarse pacing for every step in this scene. Default "normal". This is the only timing dial: everything else is derived from how much you wrote in `say`. |
| `transition?` | `SceneTransition` | Transition into this scene from the previous one. Default "fade". |
| `notes?` | `string` | Speaker-view note for the scene as a whole. Never rendered on screen. |

### Fields every step accepts (`StepBase`)

| Field | Type | Description |
|---|---|---|
| `id?` | `string` | Stable id. Auto-derived from the step's index when omitted; only worth setting for a step you want to deep-link to from the presenter. |
| `say?` | `string` | The narration line for this step. It does three jobs at once: speaker-view script, the content-length input that derives this step's duration (longer line → longer step), and the reserved anchor for narration/TTS timing later (TODO.md Phase G). Writing it is how you control pacing — there is no duration field. |
| `hold?` | `Beat` | Extra hold after the step's animation finishes, before the next step begins. For letting a reveal land. |
| `caption?` | `string` | Lower-third caption rendered on screen for this step's duration. Use for a key term, not for a transcript of `say`. |

### Scene kinds

Each `Video.scenes[]` entry is one of these eleven, discriminated by `kind`. Every scene's own fields are listed below IN ADDITION to `SceneBase` above; every step type's own fields are listed IN ADDITION to `StepBase` above.

#### `kind: "title"` — `TitleScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"title"` | — |
| `title` | `string` | — |
| `subtitle?` | `string` | — |
| `chapter?` | `string` | Eyebrow above the title, e.g. "Part 3" or "01". |
| `align?` | `"center" \| "left"` | — |

#### `kind: "bullets"` — `BulletScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"bullets"` | — |
| `heading?` | `string` | — |
| `bullets` | `BulletItem[]` | — |

Step (`BulletItem`):

| Field | Type | Description |
|---|---|---|
| `text` | `string` | — |
| `children?` | `string[]` | Sub-points revealed together with their parent. |
| `emphasis?` | `"none" \| "strong"` | Marks the bullet that lands the point. Default "none". |

#### `kind: "code"` — `CodeScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"code"` | — |
| `code` | `string` | Source shown before the first step runs. |
| `lang?` | `string` | Language id for the highlighter, e.g. "ts", "tsx", "python". |
| `file?` | `string` | Filename shown in the header tab. |
| `lineNumbers?` | `boolean` | Show the line-number gutter. Default true. |
| `steps` | `CodeStep[]` | — |

Step (`CodeStep`):

| Field | Type | Description |
|---|---|---|
| `focus?` | `LineRange` | Lines to focus. Everything else dims and the camera frames the range. |
| `highlight?` | `string[]` | Substrings inside the focused lines to highlight inline. Matched literally, not as a regex. |
| `code?` | `string` | Replaces the source for this step. Rendered as an animated diff from whatever was on screen before it — that diff is the whole reason to split a walkthrough into steps rather than showing the final file. |
| `typed?` | `boolean` | Types the source in character by character instead of cutting to it. Meaningful on the first step, or on any step that supplies `code`. |
| `annotate?` | `CodeAnnotation[]` | Leader-line callouts pinned to source lines. |

#### `kind: "terminal"` — `TerminalScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"terminal"` | — |
| `entries` | `TerminalStep[]` | — |
| `cwd?` | `string` | — |
| `user?` | `string` | — |
| `host?` | `string` | — |
| `title?` | `string` | Caption for the window title bar. Defaults to `cwd`. |
| `prompt?` | `"$" \| ">" \| "#" \| "❯"` | — |
| `scheme?` | `"default" \| "matrix" \| "amber"` | Color decorator — forwarded to `Terminal`'s `scheme`. Default "default". |
| `chrome?` | `"dots" \| "none"` | Window-chrome decorator — forwarded to `Terminal`'s `chrome`. Default "dots". |
| `rows?` | `number` | Fixed visible height in lines — forwarded to `Terminal`'s `rows`. Defaults to 12: a scene draws into a fixed video frame, so the terminal always holds a constant height and scrolls its content rather than growing as it types. This only tunes how tall it holds. |

Step (`TerminalStep`):

| Field | Type | Description |
|---|---|---|
| `command?` | `string` | Command typed after the prompt. Omit for an output-only entry (a banner, a log tail). |
| `output?` | `string` | Output body shown under the command. |
| `language?` | `string` | Language id for highlighting `output`. |
| `exitCode?` | `number` | Process exit code — renders a plain status line (0 reads success, non-zero danger). |
| `spinner?` | `string` | Shows a spinner with this label while the step runs, before `output` lands. For a step that should read as "this takes a while". |
| `cwd?` | `string` | Per-entry overrides of the prompt chrome — each independently optional, and each PERSISTS to every following entry until overridden again, mirroring `Terminal`'s own per-entry override semantics (a real shell's `cd`/`ssh` changes the prompt for every command after it, not just that one line). Falls back to the scene-level prop of the same name when never set by any entry up to this point. |
| `user?` | `string` | — |
| `host?` | `string` | — |
| `promptGlyph?` | `"$" \| ">" \| "#" \| "❯"` | — |

#### `kind: "diagram"` — `DiagramScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"diagram"` | — |
| `preset?` | `DiagramPreset` | Default "architecture". |
| `title?` | `string` | — |
| `nodes` | `DiagramNode[]` | — |
| `edges` | `DiagramEdge[]` | — |
| `groups?` | `DiagramGroup[]` | — |
| `layout?` | `DiagramLayout` | Overrides the preset's default placement strategy. |
| `steps` | `DiagramStep[]` | — |

Step (`DiagramStep`):

| Field | Type | Description |
|---|---|---|
| `reveal?` | `string[]` | Node and group ids that appear on this step. Anything never named in any step's `reveal` is present from the first frame. |
| `connect?` | `string[]` | Edge ids whose line draws on this step. |
| `flow?` | `string[]` | Edge ids that carry animated flow tokens for this step's duration — the "watch the request travel" beat. |
| `focus?` | `string[]` | Node ids to spotlight; everything else dims. |
| `annotate?` | `DiagramAnnotation[]` | Leader-line callouts pinned to nodes. |

#### `kind: "sequence"` — `SequenceScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"sequence"` | — |
| `title?` | `string` | — |
| `participants` | `SequenceParticipantSpec[]` | — |
| `messages` | `SequenceStep[]` | Ordered messages and notes. Order is both the vertical stacking order and the reveal order. Activation bars are derived from it. |

Step variant (`SequenceMessageStep`):

| Field | Type | Description |
|---|---|---|
| `type` | `"message"` | — |
| `from` | `string` | Participant id the message leaves from. |
| `to` | `string` | Participant id it arrives at. Equal to `from` draws a self-call loop. |
| `label?` | `string` | — |
| `kind?` | `"sync" \| "async" \| "data" \| "error"` | Default "sync". Use "data" for a return/reply and "error" for a failure path — that is what makes the diagram readable at a glance. |

Step variant (`SequenceNoteStep`):

| Field | Type | Description |
|---|---|---|
| `type` | `"note"` | — |
| `text` | `string` | — |
| `on` | `string[]` | Participant ids the note attaches to. One anchors it to that lane; two or more span from the leftmost to the rightmost. |

#### `kind: "chart"` — `ChartScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"chart"` | — |
| `title?` | `string` | — |
| `subtitle?` | `string` | — |
| `chart` | `ChartSpec` | — |
| `steps?` | `ChartStep[]` | Omit for a single-beat scene that just draws the chart on. |

Step (`ChartStep`):

| Field | Type | Description |
|---|---|---|
| `series?` | `string[]` | Series labels revealed on this step. Omitted on every step means the whole chart draws on over the scene's first step. |
| `callout?` | `{ value: number; label: string; format?: NumberFormat; }` | A number to pull out as a counted-up callout while this step runs. |
| `focus?` | `string` | Category label to spotlight — its bar/point/slice stays lit and the rest dim. |

#### `kind: "stat"` — `StatScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"stat"` | — |
| `heading?` | `string` | — |
| `stats` | `StatItem[]` | — |
| `columns?` | `2 \| 3 \| 4 \| 5 \| 6` | Tiles per row at the widest breakpoint. Default 4. |

Step (`StatItem`):

| Field | Type | Description |
|---|---|---|
| `label` | `string` | — |
| `value?` | `number` | Numeric target — counted up from zero. |
| `text?` | `string` | Non-numeric value ("Healthy", "us-east-1"). Use instead of `value`. |
| `format?` | `NumberFormat` | — |
| `delta?` | `number` | Change against the previous period, signed. |
| `positiveIsGood?` | `boolean` | Whether a positive `delta` should read as good. Default true — set false for metrics like latency or error rate. |
| `sparkline?` | `number[]` | Trend series drawn as an inline sparkline. |

#### `kind: "compare"` — `CompareScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"compare"` | — |
| `mode?` | `"columns" \| "wipe"` | "columns" sets them side by side; "wipe" overlays them under a divider that sweeps across. Default "columns". |
| `heading?` | `string` | — |
| `before` | `ComparePane` | — |
| `after` | `ComparePane` | — |
| `say?` | `string` | Narration for the reveal of `after`. |

`ComparePane`:

```ts
type ComparePane =
  | { content: "code"; label: string; code: string; lang?: string }
  | { content: "text"; label: string; text: string }
  | { content: "image"; label: string; src: string; alt?: string };
```

#### `kind: "walkthrough"` — `WalkthroughScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"walkthrough"` | — |
| `frame?` | `"browser" \| "window" \| "phone"` | Chrome drawn around the screenshot. Default "browser". |
| `image` | `string` | Image rendered inside the frame — a URL or a data URI. |
| `url?` | `string` | Address shown in the browser chrome. |
| `title?` | `string` | Caption for window/phone chrome. |
| `steps` | `WalkthroughStep[]` | — |

Step (`WalkthroughStep`):

| Field | Type | Description |
|---|---|---|
| `to?` | `PercentPoint` | Where the cursor travels to, in percent of the frame. |
| `action?` | `"none" \| "click" \| "double-click" \| "drag"` | What the cursor does on arrival. Default "none". |
| `type?` | `string` | Text typed after the action lands. |
| `spotlight?` | `PercentRect` | Region to spotlight — everything outside it dims. |
| `annotate?` | `string` | Callout pinned at the cursor. |

#### `kind: "outro"` — `OutroScene`

| Field | Type | Description |
|---|---|---|
| `kind` | `"outro"` | — |
| `title?` | `string` | — |
| `subtitle?` | `string` | — |
| `links?` | `OutroLink[]` | — |
| `cta?` | `string` | Closing call to action, e.g. "Subscribe for part 4". |

## canvas

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `Annotation` | `my-you-eye` | — | Marker variants, Auto-flip near the container edge, Vertical sides (top/bottom), Progress reveal |
| `Canvas` | `my-you-eye` | — | Empty grid, Populated graph, Edge states |
| `ConnectionLayer` | `my-you-eye` | — | Many edges, one svg, Parallel edges (automatic bundling), Edge states share the same visual language as ConnectionLine |
| `ConnectionLine` | `my-you-eye` | — | Path variants, Edge states, Decorations (arrowheads + labels), Label positions, Label on a genuinely curved path, ConnectionLayer (one svg, many edges), Shape anchoring (from/to as a rect, not a point), Arrowhead shapes, Orthogonal routing avoids obstacles, Waypoints, Edge kind (semantic styling), Draw-on progress |
| `Graph` | `my-you-eye` | — | Pipeline editor (drag nodes, connect ports, delete selected) |
| `GraphGroup` | `my-you-eye` | border: **dashed** / solid | Architecture boundaries, Label placement |
| `GraphNode` | `my-you-eye` | variant: **default** / muted / selected / simple<br>shape: **box** / pill | Variants, Simple variant, Legacy ports on a tall node, Free-form body, Header variations, Accent bar color, Footer variations, Shape (state-machine pill), All variations together |
| `Port` | `my-you-eye` | side: **in** / out<br>state: connected / **default** / highlighted | States (circle), Socket shape — mounted on a border, Socket mount — outward vs inward, Socket shape — all states, Circle vs socket, side by side |

### canvas — props

#### `Annotation`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `target` | `Point` | Point being annotated, in the same coordinate space as the nearest `position: relative` ancestor (e.g. a `Canvas`'s canvas-space, or a screenshot `Image`'s own pixel space). |
| `label` | `ReactNode` | — |
| `side?` | `"left" \| "right" \| "top" \| "bottom"` | Preferred side the label sits on. "left"/"right" (default "right") are auto-flipped near a container edge when `containerWidth` is given; "top"/"bottom" anchor the label directly above/below `target` instead (no auto-flip — there's no `containerHeight` prop to flip against, so a vertical leader alw… |
| `distance?` | `number` | Distance (px) from `target` to the label's near edge, before flip. |
| `marker?` | `"none" \| "arrow" \| "pin" \| ArrowheadShape` | Pointer-end decoration at `target`. |
| `leaderVariant?` | `Extract<ConnectionVariant, "straight" \| "stepped">` | Leader-line shape — reuses `connection-line/geometry.ts`'s own variant names (a subset: a callout leader is either direct or right-angled, never a curve). |
| `containerWidth?` | `number` | Width (px) of the space Annotation overlays — used only to flip the label to the opposite side of `target` before it would run past this edge. |
| `progress?` | `number` | 0→1 reveal progress, default 1. |
| `accentColor?` | `"primary" \| "success" \| "warning" \| "danger" \| "muted"` | — |

#### `Canvas`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `gridSize?` | `number` | — |
| `initialZoom?` | `number` | — |
| `minZoom?` | `number` | — |
| `maxZoom?` | `number` | — |
| `zoomStep?` | `number` | — |
| `controls?` | `ReactNode` | — |
| `onBackgroundClick?` | `() => void` | — |
| `offset?` | `{ x: number; y: number }` | — |
| `zoom?` | `number` | — |
| `onOffsetChange?` | `(o: { x: number; y: number }) => void` | — |
| `onZoomChange?` | `(z: number) => void` | — |

#### `ConnectionLayer`

Also accepts everything from `Omit<SVGAttributes<SVGSVGElement>, "id">`.

| Prop | Type | Description |
|---|---|---|
| `edges` | `ConnectionLayerEdge[]` | Edges to render. |
| `bundleParallelEdges?` | `boolean` | Automatically nudges apart edges that share an endpoint pair (default true). |
| `autoLabelPlacement?` | `boolean` | Automatically searches for a label position clear of every other edge's path when an edge has a `label` but no explicit `labelPosition` (default true). |

#### `ConnectionLine`

Also accepts everything from `VariantProps<typeof connectionLineVariants>`.

| Prop | Type | Description |
|---|---|---|
| `from` | `EdgeEnd` | A bare `{x, y}` (the route starts exactly there), or an `AnchoredEnd` `{ rect, anchor?, inset? }` — a shape the edge attaches to. |
| `to` | `EdgeEnd` | — |
| `arrowhead?` | `ArrowheadProp` | `true` draws the default solid triangle; a shape name selects another terminator (`"open"`, `"circle"`, `"diamond"`, `"bar"`, `"crow"`, …). |
| `label?` | `string` | — |
| `labelPosition?` | `number` | Position along the actual rendered path (0–100), default 50 (midpoint). |
| `labelElevated?` | `boolean` | Toggles a subtle drop shadow on the label badge (default true). |
| `waypoints?` | `Point[]` | Points the route must pass through, in order, between `from` and `to`. |
| `obstacles?` | `ObstacleRect[]` | Rects an `orthogonal` route detours around. |
| `kind?` | `ConnectionKind` | Semantic edge type — see `KIND_STYLES`. |
| `offset?` | `number` | Perpendicular offset (px) applied to the whole route. |
| `progress?` | `number` | 0→1 draw-on progress (TODO.md D4's progress-in convention). |
| `className?` | `string` | — |

#### `Graph`

| Prop | Type | Description |
|---|---|---|
| `initialNodes` | `EditorNode[]` | — |
| `initialEdges?` | `EditorEdge[]` | — |
| `snapToGrid?` | `boolean` | — |
| `className?` | `string` | — |
| `controls?` | `ReactNode` | — |
| `onChange?` | `(state: { nodes: EditorNode[]; edges: EditorEdge[] }) => void` | — |

#### `GraphGroup`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `VariantProps<typeof graphGroupVariants>`.

| Prop | Type | Description |
|---|---|---|
| `x` | `number` | Canvas-space position/size, same coordinate space as `GraphNode`'s `x`/`y`. |
| `y` | `number` | — |
| `width` | `number` | — |
| `height` | `number` | — |
| `label?` | `ReactNode` | — |
| `icon?` | `ReactNode` | Icon shown before the label text. |
| `labelPlacement?` | `"top-left" \| "top-center" \| "top-right" \| "outside-top"` | Where the label chip sits relative to the region. "top-left" (default) is the usual choice for architecture diagrams ("VPC", "Cluster", …). "outside-top" floats the chip entirely above the box instead of inset, for when the group's own top-left corner needs to stay clear (e.g. a node is positioned … |
| `accentColor?` | `"primary" \| "success" \| "warning" \| "danger" \| "muted"` | — |

#### `GraphNode`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof graphNodeVariants>`.

| Prop | Type | Description |
|---|---|---|
| `x` | `number` | — |
| `y` | `number` | — |
| `header?` | `ReactNode` | — |
| `accent?` | `boolean` | — |
| `ports?` | `PortDef[]` | — |
| `footer?` | `ReactNode` | — |
| `rows?` | `GraphNodeRow[]` | — |
| `headerIcon?` | `ReactNode` | Icon shown at the start of the header, before the title — rendered in a small tinted tile in `accentColor`. |
| `headerStatus?` | `ReactNode` | Status/badge slot shown at the end of the header, after the title — e.g. a `StatusDot` or `Badge`. |
| `subtitle?` | `ReactNode` | Second, muted line under the header title. |
| `headerDots?` | `boolean` | Mac-style red/amber/green window buttons at the start of the header. **Off by default**, and deliberately so: they are the chrome of a macOS window, and on a service/queue/database node they say nothing — three decorations sitting in the one place a reader looks first (owner: "they kinda feel rando… |
| `accentColor?` | `"primary" \| "success" \| "warning" \| "danger" \| "muted"` | Accent bar color, only visible when `accent` is true. |
| `footerMetric?` | `ReactNode` | Metric/count shown at the end of the footer row (e.g. "42 items"). |
| `footerAction?` | `ReactNode` | Small action slot (e.g. a `Button`) at the end of the footer row, after `footerMetric` if both are given. |
| `footerProgress?` | `number` | 0–100 progress value rendered as a compact inline bar in the footer, alongside `footer`'s text. |

#### `Port`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof portVariants>`.

| Prop | Type | Description |
|---|---|---|
| `label?` | `string` | — |
| `shape?` | `"circle" \| "socket"` | "circle" (default) renders a full disc — the original look, unchanged, for a freestanding port that isn't mounted on any edge (e.g. a legend swatch, or GraphNode's legacy `ports` prop which already floats beside the node with its own label). "socket" renders a true half-disc via SVG path geometry —… |
| `mount?` | `"outward" \| "inward"` | Which way a `socket`'s rounded half bulges, relative to the border it's mounted on. `"outward"` (default) bulges away from the node — correct for a freestanding mount where nothing clips it. `"inward"` bulges into the node. |

## charts

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `BarChart` | `my-you-eye` | — | Single series (vertical), Grouped, multi-series, Stacked, Horizontal, Horizontal, grouped, Long category label, Bare, Bare, several series, Current category, Stress, Empty, Draw-on progress (50%), Focus a category |
| `CalendarHeatmap` | `my-you-eye` | — | Year of activity, trailing="wrap", trailing="empty", Gap, no border, explicit ramp, Compact labels, months below, Phone width, minCell, minRow and startLabel, Cell radius, Sunday start, 26 weeks, Three levels, Fluid, Fluid, phone width, Weekday labels, Pairs input, Empty, Stress |
| `ChartFrame` | `my-you-eye` | — | Axes, gridlines & a custom plot, Loading, Empty |
| `Funnel` | `my-you-eye` | — | Four stages, Two stages, Long stage labels, Empty, Draw-on progress (50%) |
| `Gauge` | `my-you-eye` | — | Basic, Threshold bands — healthy, Threshold bands — critical, Custom range, Long label, Draw-on progress (50%) |
| `Heatmap` | `my-you-eye` | — | Activity calendar, Single column, Long row label, Empty, Draw-on progress (50%) |
| `Legend` | `my-you-eye` | — | Rect swatches (bar / area fills), Line swatches, Dot swatches (scatter / points), Vertical orientation, Compact, muted, Status tones, Even columns, Stress |
| `LineChart` | `my-you-eye` | — | Single series, Multi-series, Area fill, No point markers, Long category label, Empty, Draw-on progress (50%), Focus a category |
| `PieChart` | `my-you-eye` | — | Pie, Donut with center label, Single category (no legend), Long labels, Empty, Draw-on progress (50%) |
| `RangePlot` | `my-you-eye` | — | Log axis, Linear axis, Primary tone, no guides, halo, Muted tone, compact rows, Given domain, no axis, Dot size, rail and halo, Fixed columns, inline layout, Empty, Status tone, Stress |
| `ScatterPlot` | `my-you-eye` | — | Single series, With trend line, Multi-series (3, all-pairs cap), Long point label (tooltip), Loading, Empty, Draw-on progress (50%) |
| `Sparkline` | `my-you-eye` | — | Basic, Area fill, Downward trend, danger token, Inside StatCard, Empty, Draw-on progress (50%) |

### charts — props

#### `BarChart`

| Prop | Type | Description |
|---|---|---|
| `categories` | `string[]` | One label per data point — the category axis. |
| `series` | `BarChartSeries[]` | — |
| `orientation?` | `"vertical" \| "horizontal"` | — |
| `mode?` | `"grouped" \| "stacked"` | Only meaningful with 2+ series. |
| `title?` | `string` | — |
| `subtitle?` | `string` | — |
| `height?` | `number` | — |
| `valueFormat?` | `(value: number) => string` | — |
| `progress?` | `number` | 0→1 draw-on progress. |
| `focus?` | `string` | Category label to spotlight — every other category's bars dim to `opacity-muted`. |
| `bare?` | `boolean` | Only the bars and their category labels, for a small card: full-width columns that fill the container's height (at least 7rem, or `height`), a stub for zero, a tooltip per column. |
| `current?` | `string \| number` | The category to mark as the current one (semibold label): its index, or its label (the first match, so use the index when labels repeat). |
| `categoryLabels?` | `string[]` | `bare` only: a full name per category ("Tuesday" for "T"), for screen readers and the tooltip. |
| `className?` | `string` | — |

#### `CalendarHeatmap`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `values` | `CalendarHeatmapEntries` | Value per day, keyed "YYYY-MM-DD" — a record or `[date, value][]` (repeated dates add up). |
| `end?` | `string \| Date` | Last day shown: "YYYY-MM-DD" or a `Date` (read in the viewer's local calendar). |
| `weeks?` | `number` | Columns (Monday/Sunday-based weeks), the last one containing `end`. |
| `weekStart?` | `WeekStart` | — |
| `levels?` | `number \| ReadonlyArray<number>` | Colour steps INCLUDING the empty one (so 5 = empty + 4 steps of the primary colour at rising opacity). |
| `fluid?` | `boolean` | Square cells that fill the container's width instead of fixed cells that scroll. `weeks` becomes the MAXIMUM: as many of the most recent weeks as fit at `minCell` are shown (53 on a wide column, ~26 on a phone). |
| `minCell?` | `number` | Fluid mode only: the smallest cell edge, in rem, before older weeks are dropped. |
| `maxCell?` | `number` | Fluid mode only: the largest cell edge, in rem, so few weeks do not blow up into giant squares. |
| `weekdays?` | `WeekdayLabels` | Weekday names at the start of each row: "alternate" (default), "all", "none", or the weekdays to name (0 = Sunday). |
| `max?` | `number` | Value that maps to the strongest step. |
| `valueFormat?` | `(value: number) => string` | Formats the tooltip / accessible value. |
| `legend?` | `boolean` | Show the "Less ■■■■■ More" key. |
| `locale?` | `string` | BCP 47 tag for month / weekday / date names. |
| `lessLabel?` | `string` | — |
| `moreLabel?` | `string` | — |
| `label?` | `string` | Accessible name of the grid. |
| `trailing?` | `"blank" \| "wrap" \| "empty"` | The cells after `end` in the last column: "blank" (default) leaves them without a box (the last column is shorter); "empty" keeps them as zero-coloured cells in a full 7-row column (no tooltip, not focusable, hidden from assistive tech); "wrap" treats the grid as a cycle and fills them with the sam… |
| `gap?` | `number` | Space between cells, in rem. |
| `cellBorder?` | `boolean` | Draw the 1px cell border (default) or none: the empty cell is then just the secondary fill and coloured cells have no edge. |
| `cellRadius?` | `CalendarHeatmapCellRadius` | Corner radius step of cells and legend swatches: "cell" (default, the 2px token), "none", "sm", "md" or "full". |
| `labelSize?` | `CalendarHeatmapLabelSize` | Size of weekday, month and legend text: "xs" (default, 12px) or "2xs" (11px). |
| `monthLabels?` | `"above" \| "below"` | Where month names go: "above" (default) or "below" the grid. |
| `endLabel?` | `boolean` | Right-align the current month's label to end on the last column when it starts in the last two weeks, dropping any label it would overlap. |
| `startLabel?` | `boolean` | Name the first column too, with the month the grid starts in. |
| `minRow?` | `number` | Fluid mode only: the least height of a row, in rem, with the square cells centred in it. |

#### `ChartFrame`

| Prop | Type | Description |
|---|---|---|
| `title?` | `string` | — |
| `subtitle?` | `string` | — |
| `height?` | `number` | Total SVG height in px, INCLUDING the x-axis band (dataviz rule: a fixed height must include the axis band, never just the plot). |
| `xLabels?` | `string[]` | Category labels for the x-axis. |
| `currentX?` | `number` | Index of the x label to mark as the current one (semibold, `fg`). |
| `yTicks?` | `number[]` | Clean, already-rounded tick values for the y-axis (0 / 1,000 / 2,000…). |
| `yDomain?` | `[number, number]` | [min, max] the y-axis spans. |
| `formatYTick?` | `(value: number) => string` | — |
| `yAxisWidth?` | `number` | Explicit left-band width (px), reserved regardless of `yTicks`. |
| `legend?` | `ChartFrameLegendItem[]` | — |
| `loading?` | `boolean` | — |
| `empty?` | `boolean` | — |
| `emptyTitle?` | `string` | — |
| `emptyDescription?` | `string` | — |
| `children?` | `(ctx: ChartFrameRenderCtx) => ReactNode` | Optional because `loading` and `empty` short-circuit before the plot is ever rendered — a caller in either of those states has no marks to draw and was previously forced to pass a dummy render function to satisfy the type. |
| `tooltip?` | `ReactNode` | Tooltip content for the current hover target; ChartFrame owns positioning, the chart owns content and calls `onHover` from its marks. |
| `className?` | `string` | — |

#### `Funnel`

| Prop | Type | Description |
|---|---|---|
| `stages` | `FunnelStage[]` | Stages in order, first = the widest / entry stage. |
| `title?` | `string` | — |
| `subtitle?` | `string` | — |
| `valueFormat?` | `(value: number) => string` | — |
| `progress?` | `number` | 0→1 draw-on progress. |
| `className?` | `string` | — |

#### `Gauge`

| Prop | Type | Description |
|---|---|---|
| `value` | `number` | — |
| `min?` | `number` | — |
| `max?` | `number` | — |
| `bands?` | `GaugeThresholdBand[]` | Threshold bands, ascending by `upTo`. |
| `label?` | `string` | — |
| `valueFormat?` | `(value: number) => string` | — |
| `size?` | `number` | — |
| `progress?` | `number` | 0→1 draw-on progress. |
| `className?` | `string` | — |

#### `Heatmap`

| Prop | Type | Description |
|---|---|---|
| `xLabels` | `string[]` | Column labels (e.g. hours, days). |
| `yLabels` | `string[]` | Row labels (e.g. days, services). |
| `values` | `number[][]` | Row-major values: `values[row][col]`. |
| `title?` | `string` | — |
| `subtitle?` | `string` | — |
| `valueFormat?` | `(value: number) => string` | — |
| `progress?` | `number` | 0→1 draw-on progress. |
| `className?` | `string` | — |

#### `Legend`

Also accepts everything from `Omit<HTMLAttributes<HTMLUListElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `items` | `LegendItem[]` | — |
| `swatch?` | `"rect" \| "line" \| "dot"` | Swatch shape — "rect" for bar/area fills, "line" for line series, "dot" for point/scatter series. |
| `orientation?` | `"horizontal" \| "vertical"` | — |
| `itemMaxWidth?` | `string` | Optional cap on each entry's label width (any CSS length, e.g. "8rem"). |
| `size?` | `"default" \| "compact"` | `default` = today's roomy legend. `compact` = a dense key for a small card: 8px swatch, 6px swatch-to-text gap, 16px between keys and 2px between wrapped lines. |
| `tone?` | `"default" \| "muted"` | Ink of the label. `default` = secondary-fg; `muted` = the muted token. |
| `valueTone?` | `"default" \| "muted"` | Ink of `item.value`. `default` = fg, medium, tabular; `muted` = muted, regular weight (reads as one run with the label). |
| `columns?` | `number` | Lay the entries out in this many equal columns (24px apart, rows 6px apart) instead of wrapping where the text ends: the label is cut with an ellipsis, the value sits at the column's end and never wraps, so nothing moves when a number gets longer. |

#### `LineChart`

| Prop | Type | Description |
|---|---|---|
| `categories` | `string[]` | — |
| `series` | `LineChartSeries[]` | — |
| `area?` | `boolean` | Fill the area under each line at a light wash. |
| `showPoints?` | `boolean` | Show a marker dot at every data point. |
| `title?` | `string` | — |
| `subtitle?` | `string` | — |
| `height?` | `number` | — |
| `valueFormat?` | `(value: number) => string` | — |
| `progress?` | `number` | 0→1 draw-on progress. |
| `focus?` | `string` | Category label to spotlight — every series' point marker at every other category dims to `opacity-muted` (the lines themselves, which span every category, stay at full opacity). |
| `className?` | `string` | — |

#### `PieChart`

| Prop | Type | Description |
|---|---|---|
| `slices` | `PieChartSlice[]` | — |
| `innerRadius?` | `number` | Donut hole radius as a fraction of the outer radius (0 = pie, default 0). |
| `centerLabel?` | `string` | Text shown at the center — only meaningful with `innerRadius > 0`. |
| `centerValue?` | `string` | — |
| `title?` | `string` | — |
| `size?` | `number` | — |
| `progress?` | `number` | 0→1 draw-on progress. |
| `className?` | `string` | — |

#### `RangePlot`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `rows` | `RangePlotRow[]` | — |
| `scale?` | `RangeScale` | Axis scale. |
| `domain?` | `[number, number]` | Axis range. |
| `ticks?` | `number[]` | Explicit tick values. |
| `tickFormat?` | `(value: number) => string` | Tick text. |
| `showAxis?` | `boolean` | Draw the ticks and faint guide lines. |
| `tone?` | `ChartToneToken` | `chart-1..8`, `primary` / `muted`, or `success` / `warning` / `danger`. |
| `guides?` | `boolean` | Faint vertical guide lines behind the rows (the tick labels stay). |
| `rowHeight?` | `"sm" \| "md" \| "lg"` | Plot-row height: "sm" 1.25rem (stacked layout) / 1.75rem (wide), "md" the default, "lg" taller. |
| `valueWeight?` | `"normal" \| "medium" \| "semibold"` | Value-column weight. |
| `valueTone?` | `"default" \| "muted" \| "primary"` | Value-column ink. |
| `halo?` | `boolean \| "tone" \| "surface"` | Ring around the filled (median) dot. `true` / `"tone"` = a soft 4px tint of the plot's tone; `"surface"` = a 2px ring in the card colour, so the dot separates from the rail and the range line. |
| `dotSize?` | `"sm" \| "md"` | Dot diameter: `sm` 10px (default) or `md` 12px, both dots. |
| `rail?` | `boolean` | A 2px secondary line across the whole plot width, behind the range line. |
| `range?` | `"solid" \| "soft"` | Range line: `solid` (default) = the tone, `soft` = the tone at 45%. |
| `minGap?` | `number` | Minimum distance (rem) from the filled dot to the ring, in the plot's own width: `max(calc(a% + 1rem), b%)`. |
| `edge?` | `"inset" \| "flush"` | `inset` (default) = 6px each side so a dot never touches the edge. `flush` = the rail and range run edge to edge. |
| `layout?` | `"stack" \| "inline"` | `stack` (default) = below 28rem of the plot's own width the label sits above the plot. `inline` = label \| plot \| value on one line at every width. |
| `columns?` | `"auto" \| "fixed"` | `auto` (default) = columns sized from the widest label / value. `fixed` = `labelWidth` / `valueWidth`, independent of the data. |
| `labelWidth?` | `RangeWidth` | With `columns="fixed"`: any CSS length, or `{ base, sm }` (`sm` from a 24rem container up). |
| `valueWidth?` | `RangeWidth` | — |
| `columnGap?` | `"default" \| "sm"` | Gap between the label, plot and value columns: `default` 12px, `sm` 10px. |
| `labelSize?` | `"xs" \| "sm" \| "md"` | Text size of the label / value column: `xs` 12px, `sm` 13px, `md` 14px (default). |
| `valueSize?` | `"xs" \| "sm" \| "md"` | — |
| `labelTone?` | `"secondary" \| "fg" \| "muted"` | Label ink: `secondary` (default), `fg` or `muted`. |
| `fromLabel?` | `string` | Names of the two dots, shown as a key and used in the accessible text ("Median", "p95"). |
| `toLabel?` | `string` | — |
| `label?` | `string` | Accessible name of the whole plot. |

#### `ScatterPlot`

| Prop | Type | Description |
|---|---|---|
| `series` | `ScatterSeries[]` | — |
| `trendLine?` | `boolean` | Draw a linear least-squares trend line through every point (all series pooled). |
| `title?` | `string` | — |
| `subtitle?` | `string` | — |
| `height?` | `number` | — |
| `width?` | `number` | — |
| `xFormat?` | `(value: number) => string` | — |
| `yFormat?` | `(value: number) => string` | — |
| `loading?` | `boolean` | — |
| `progress?` | `number` | 0→1 draw-on progress. |
| `className?` | `string` | — |

#### `Sparkline`

| Prop | Type | Description |
|---|---|---|
| `data` | `number[]` | Plain numeric series — no axes, no categories (feeds StatCard's inline trend slot). |
| `token?` | `ChartColorToken` | — |
| `area?` | `boolean` | — |
| `width?` | `number` | SVG pixel width. |
| `height?` | `number` | SVG pixel height. |
| `progress?` | `number` | 0→1 draw-on progress. |
| `className?` | `string` | — |

## data

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `CellType` | `my-you-eye` | — | Data Types, New data types, Numeric types, Column alignment |
| `CheckboxTree` | `my-you-eye` | — | Publish-style picker |
| `DataList` | `my-you-eye` | striped: **false** / true<br>justify: between / **start** | Density (normal vs compact), Striped, Label width, Alignment, Between, Stress, Scrolling |
| `DataTable` | `my-you-eye` | variant: **default** / striped<br>density: compact / **normal** | Default, Striped, Scrolling + sticky header, Alignment, Truncation, Row click & actions, Empty state |
| `SortableList` | `my-you-eye` | — | Playlists, Whole-row drag, Clickable media rows, Rows move aside, Async save, Custom indicator, Disabled, Empty, Stress |
| `Table` | `my-you-eye` | variant: **default** / striped | Composition, Variants, Density, Truncation & expand, Sticky header |
| `Timeline` | `my-you-eye` | — | Horizontal — single lane, Horizontal — lanes, Spans — events with a duration, Shared scale across lanes, Label placement, Density, Progress (playhead reveal), Vertical — single lane, Vertical — lanes |
| `TreeList` | `my-you-eye` | density: compact / **normal** | Vault browser |
| `TreeView` | `my-you-eye` | — | Density (normal vs compact), Tall values (elbow/chevron alignment), Depth-based expand, Controlled expand state, Leading icons (click a row, then use arrow keys), Messy nested payload (hover to trace depth guides), Controlled selection & tones, Inline rename, Drag to move, Long leaf value |

### data — props

#### `CellType`

| Prop | Type | Description |
|---|---|---|
| `type?` | `CellValueType` | — |
| `value?` | `unknown` | — |
| `badgeVariant?` | `BadgeProps["variant"]` | — |
| `badgeStyle?` | `BadgeProps["tone"]` | — |
| `statusVariant?` | `StatusDotProps["variant"]` | — |
| `statusPulse?` | `boolean` | — |
| `replacements?` | `UrlReplacement[]` | — |
| `dateFormat?` | `Intl.DateTimeFormatOptions` | — |
| `compact?` | `boolean` | — |
| `fractionDigits?` | `number` | Fraction digits (0-20). |
| `currency?` | `string` | ISO 4217 currency code for "currency" type (default "USD"). |
| `displayUnit?` | `string` | Force a byte unit (e.g. "GB"). |
| `codeLanguage?` | `string` | Highlight language for "code" type (e.g. "ts", "sql"). |
| `avatarSrc?` | `string` | Optional photo URL for "user" type — falls back to initials (Avatar's own fallback behavior) when omitted. |

#### `CheckboxTree`

Also accepts everything from `Omit<HTMLAttributes<HTMLUListElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `data` | `CheckboxTreeNode[]` | — |
| `checked` | `ReadonlySet<string>` | Ids of every currently-included FILE. |
| `onNodeToggle` | `(node: CheckboxTreeNode, nextChecked: boolean) => void` | — |

#### `DataList`

Also accepts everything from `HTMLAttributes<HTMLDListElement>`, `VariantProps<typeof dataListVariants>`.

| Prop | Type | Description |
|---|---|---|
| `items` | `DataListItem[]` | — |
| `replacements?` | `UrlReplacement[]` | — |
| `variant?` | `"default" \| "compact"` | — |
| `density?` | `"normal" \| "compact"` | — |
| `justify?` | `"start" \| "between"` | "start" (default): a label column, values after it. "between": label at the start, value at the end in semibold tabular figures, lighter lines and no side padding; long text wraps. |
| `labelWidth?` | `"sm" \| "md" \| "lg"` | Label ("dt") column width. |

#### `DataTable`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof dataTableVariants>`.

| Prop | Type | Description |
|---|---|---|
| `columns` | `DataTableColumn[]` | — |
| `rows` | `Record<string, unknown>[]` | — |
| `stickyHeader?` | `boolean` | — |
| `replacements?` | `UrlReplacement[]` | — |
| `layout?` | `"fixed" \| "auto"` | "fixed" locks columns to width hints/equal share (default). "auto" sizes columns to content and enables horizontal scroll — use for rows with divergent content widths (e.g. a type smoke test) where fixed columns would clip legitimate content. |
| `rowKey?` | `(row: Record<string, unknown>, index: number) => string \| number` | Stable React key for a row. |
| `onRowClick?` | `(row: Record<string, unknown>, e: React.MouseEvent<HTMLTableRowElement>) => void` | Row-level click (open-detail pattern). |
| `renderActions?` | `(row: Record<string, unknown>) => React.ReactNode` | Per-row action controls rendered in a trailing cell (#25) — icon buttons, menus. |
| `actionsHeader?` | `string` | Column header for the actions cell. |
| `actionsWidth?` | `string` | Width of the trailing actions column under layout="fixed" (any CSS width: "10%", "8rem"). |
| `emptyState?` | `ReactNode` | Rendered in place of rows when `rows` is empty. |

#### `SortableList`

Also accepts everything from `Omit<HTMLAttributes<HTMLUListElement>, "children" \| "aria-label">`.

| Prop | Type | Description |
|---|---|---|
| `items` | `T[]` | — |
| `getKey` | `(item: T) => string` | — |
| `renderItem` | `(item: T, state: SortableItemState) => ReactNode` | Draws one row. |
| `onReorder` | `(from: number, to: number) => unknown` | Called once per move: final indices for a pointer drag, intermediate ones for the keyboard. |
| `onSortStart?` | `(key: string, index: number) => void` | A drag (a handle press, or a row drag passing its threshold or hold) or a keyboard pick-up starts. |
| `getLabel?` | `(item: T) => string` | Handle names and announcements. |
| `label` | `string` | Accessible name of the list. |
| `disabled?` | `boolean` | — |
| `dragFrom?` | `"handle" \| "row"` | Where a pointer drag starts. "handle" (default): the `handleProps` element only. "row": anywhere on the row (mouse after a ~5px move, touch after a ~400ms hold; a quick swipe still scrolls). |
| `dropIndicator?` | `boolean` | Show where a pointer drag will land: an accent-colour insertion line at the drop point (updating as the pointer moves). |
| `empty?` | `ReactNode` | Rendered instead of the list when `items` is empty. |

#### `Table`

Also accepts everything from `HTMLAttributes<HTMLTableElement>`, `VariantProps<typeof tableVariants>`.

#### `Timeline`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `events` | `TimelineEvent[]` | — |
| `orientation?` | `"horizontal" \| "vertical"` | "horizontal" (default): lanes stack as rows, events spaced proportionally to `at` along the row — for roadmaps and request traces. "vertical": lanes sit as columns, events stack sequentially top-to-bottom — for a git-history/changelog read. |
| `lanes?` | `string[]` | Explicit lane display order. |
| `density?` | `TimelineDensity` | Row height and text scale. `compact` also drops event descriptions in the vertical orientation — at that density they're what overflows. |
| `labelPlacement?` | `TimelineLabelPlacement` | Horizontal only. `"stagger"` (default) alternates labels above and below the rule so neighbouring events can't collide; `"below"` puts them all under it, which is tighter but only safe when events are well separated. |
| `axis?` | `(at: number) => string` | Horizontal only. |
| `progress?` | `number` | 0→1 reveal (TODO.md D4's progress-in convention). |

#### `TreeList`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children" \| "onSelect">`, `VariantProps<typeof treeListVariants>`.

| Prop | Type | Description |
|---|---|---|
| `columns` | `TreeListColumn[]` | — |
| `nodes` | `TreeListNode[]` | — |
| `defaultExpandedDepth?` | `number` | — |
| `expandedIds?` | `Set<string>` | — |
| `onExpandedChange?` | `(id: string) => void` | — |
| `selectedId?` | `string` | — |
| `onSelect?` | `(node: TreeListNode) => void` | — |
| `stickyHeader?` | `boolean` | — |
| `replacements?` | `UrlReplacement[]` | — |

#### `TreeView`

| Prop | Type | Description |
|---|---|---|
| `data` | `TreeNode[]` | — |
| `indent?` | `IndentSize \| number` | "sm" \| "md" \| "lg", mapped to --grid-unit multiples (12 / 16 / 24px). |
| `variant?` | `"default" \| "condensed"` | — |
| `density?` | `"normal" \| "compact"` | — |
| `defaultExpandedDepth?` | `number` | — |
| `expandedKeys?` | `Set<string>` | — |
| `onToggle?` | `(id: string) => void` | — |
| `replacements?` | `UrlReplacement[]` | — |
| `className?` | `string` | Merged onto the root `<ul>`. |
| `selectedId?` | `string` | Controlled selection, decoupled from internal keyboard-focus state. aria-selected reports this; focus stays internal. |
| `onSelect?` | `(node: TreeNode) => void` | — |
| `renamingId?` | `string \| null` | Render this row's label as an inline Input; commit on Enter/blur, cancel on Escape. |
| `onRenameCommit?` | `(node: TreeNode, newName: string) => void` | — |
| `onRenameCancel?` | `() => void` | — |
| `draggable?` | `boolean` | Enable HTML5 drag-and-drop of rows onto folder rows ("into" moves). |
| `onMove?` | `(sourceId: string, targetId: string, mode: "into" \| "before" \| "after") => void` | Called after a legal drop (#11). |

## decorators

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `AmbientBackdrop` | `my-you-eye` | — | Now playing card, Cross-fade, Colour, Overrides, With TexturedSurface, Empty src, Stress |
| `TexturedSurface` | `my-you-eye` | variant: elevated / **surface**<br>radius: **default** / lg / none / sm | Tuner, Paper grain, Frosted glass, Brushed aluminium, Paper grain — full matrix, Frosted glass — full matrix, Brushed aluminium — full matrix, Theme-driven, Nested inline → theme, Composed |

### decorators — props

#### `AmbientBackdrop`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "color">`.

| Prop | Type | Description |
|---|---|---|
| `src?` | `string \| null` | Image url. |
| `color?` | `string` | Any CSS colour (`var(--color-primary)` included), tinted like a picture (same blur, dim, saturate and overlay) while `src` is empty. |
| `blur?` | `number \| string` | Blur radius. |
| `dim?` | `number` | Brightness multiplier, 0-1. |
| `saturate?` | `number` | Saturation multiplier. |
| `overlay?` | `number` | Opacity (0-1) of the `--color-bg` overlay that keeps text legible. |

#### `TexturedSurface`

Also accepts everything from `VariantProps<typeof texturedSurfaceVariants>`, `Omit<HTMLAttributes<HTMLDivElement>, "color">`.

| Prop | Type | Description |
|---|---|---|
| `color?` | `string` | — |
| `texture?` | `TextureName` | — |
| `strength?` | `TextureStrength` | — |
| `layer?` | `TextureLayer` | — |

## display

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `ActionBar` | `my-you-eye` | position: static / **sticky**<br>variant: **elevated** / flat | In a scrolling container, With progress, With offset, In flow, Flat, Stress |
| `Avatar` | `my-you-eye` | size: lg / **md** / sm | Sizes, Fallback variants, With image, With ring, With status dot, Stress |
| `Badge` | `my-you-eye` | variant: danger / **neutral** / primary / success / warning<br>tone: soft / **solid**<br>size: control / count / **md** / sm | Variants (solid), Variants (soft), Sizes, Control height, Counts, Corner count, Long label, Removable, removeIcon and removeHover, removeHover strength, ringTone, Stress |
| `Card` | `my-you-eye` | variant: **default** / elevated / outlined | Variants, Content only, With footer actions, Size |
| `CodeBlock` | `my-you-eye` | variant: **default** / elevated<br>size: inherit / sm / **xs** | Bare (no header, no language), Language-only (badge overlay, no header bar), With header + language, Elevated, Line numbers, No wrap (horizontal scroll), Syntax highlighting (TS), Line highlights, Line highlights (implicit gutter), Multi-color highlights, Substring highlights, Substring highlights on a long line (wrap forced off), Merged highlights, Focus range (dims everything outside it), Bare (embedded in another surface), Syntax highlighting (CSS / HTML / SQL / YAML / Python), Sizes, Stress, Pre-tokenised lines, Extending the built-in tokenizer |
| `Collapsible` | `my-you-eye` | — | Advanced options, Controlled, Default open, Sizes, textSize="sm", FAQ, Disabled, Stress |
| `DeviceFrame` | `my-you-eye` | variant: **browser** / phone / window | Browser, Window, Phone, Without chrome, Stress |
| `DiffBlock` | `my-you-eye` | variant: **default** / elevated | Unified, Unified — word diff, Unified — word diff, heavily rewritten lines, Split, Split — word diff, Elevated |
| `DiffStatChip` | `my-you-eye` | size: md / **sm** | Sizes, In context |
| `EmptyState` | `my-you-eye` | — | Default, With icon and action |
| `FileIcon` | `my-you-eye` | — | Neutral defaults, Custom resolver |
| `Image` | `my-you-eye` | fit: contain / **cover** / fill / none / scaleDown<br>radius: full / lg / **md** / none / sm<br>aspect: **auto** / square / tall / video / wide<br>bordered: true<br>shadowed: true | Fit modes, Border radius, Aspect ratio, Styles, With caption, Fallback, No broken icon, previewSrc, Stress |
| `Kbd` | `my-you-eye` | — | Default, Combinations |
| `Markdown` | `my-you-eye` | — | Rendered markdown, Lists, quotes and pictures, Reading size, Without pictures, Stress |
| `Marquee` | `my-you-eye` | — | Fits, Clipped, Speed, mode="loop", Resizable container, Links inside, Stress |
| `MediaCard` | `my-you-eye` | active: **false** / true<br>interactive: **false** / true<br>selected: **false** / true | Albums grid, Artists, Centred, With play overlay, Cover badge: tab, Reserved badge room, Cover badge: edge, Cover badge: scrim, Cover badge: inset, Duration on a video card, Badge with overlay action, Title suffix, Title lead, Disabled, Selection mode, Selection states, Selection: border and large tick, tickRestTone="border" |
| `MediaGrid` | `my-you-eye` | — | Min card width, Empty, Stress |
| `MediaRow` | `my-you-eye` | size: **md** / sm<br>active: **false** / true<br>interactive: **false** / true<br>selected: **false** / true | Track list, Active & playing, Subtitle leading, Static rows, Circle covers, Title suffix, Title lead, Disabled, Selection mode, Selection states, Selection: border and large tick, tickAlign="end" and tickRestTone="border", Muted, Stress |
| `ScrollArea` | `my-you-eye` | orientation: **both** / horizontal / vertical | Vertical scroll, Horizontal scroll, Both axes, Rounded corners (radius on ScrollArea itself, not a wrapper), Edge fade, Card row |
| `Separator` | `my-you-eye` | orientation: **horizontal** / vertical | Horizontal, Vertical, Border tiers |
| `StatusButton` | `my-you-eye` | — | Details, Extra content, State only, Stress |
| `StatusDot` | `my-you-eye` | variant: danger / info / **neutral** / success / warning<br>size: **md** / sm / xs | Variants, Sizes, Pulsing |
| `Steps` | `my-you-eye` | — | Installation, Start number and headings, Stress |
| `Terminal` | `my-you-eye` | variant: **default** / elevated<br>scheme: amber / **default** / matrix<br>chrome: **dots** / none | Prompt glyphs, Title bar, Exit status & spinner, Variant, Color schemes, Chrome decorator, Fixed height, scrolls as content grows, Prompt segments, changed mid-session |
| `Thread` | `my-you-eye` | tone: accent / **default**<br>size: **md** / sm | Career history, Tones, Sizes, Headings & current, Stress |
| `VirtualList` | `my-you-eye` | — | 10,000 rows |

### display — props

#### `ActionBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "aria-label">`, `VariantProps<typeof actionBarVariants>`.

| Prop | Type | Description |
|---|---|---|
| `aria-label` | `string` | Accessible name of the region (required: the bar is a landmark). |
| `offset?` | `string` | Extra distance from the bottom edge: any CSS length or var(). |
| `position?` | `"sticky" \| "static"` | `"sticky"` (default) pins the bar to the bottom of its scroll container. `"static"` leaves it in the document flow: it scrolls with the page and `offset` is ignored; the progress slot stays on its top edge. |
| `progress?` | `ReactNode` | Slot drawn flush on the top edge (e.g. a thin progress line). |

#### `Avatar`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`, `VariantProps<typeof avatarVariants>`.

| Prop | Type | Description |
|---|---|---|
| `src?` | `string` | — |
| `alt?` | `string` | — |
| `fallback` | `string` | — |

#### `Badge`

Also accepts everything from `HTMLAttributes<HTMLSpanElement>`, `VariantProps<typeof badgeVariants>`.

| Prop | Type | Description |
|---|---|---|
| `onRemove?` | `() => void` | Makes the badge a removable chip: the label plus a small x button with a 24px hit area (the badge's visual size is unchanged). |
| `removeLabel?` | `string` | Accessible name of the x button. |
| `removeIcon?` | `ReactNode` | Custom glyph for the x button, e.g. a lucide `<X className="size-3.5" />` (give it its own size class, otherwise it takes the xs icon size). |
| `removeHover?` | `RemoveHover` | Hover colour of the x button: "tint" (the chip's colour at 15%; the default on a solid chip), "strong" (20%; the default on `tone="soft"`, whose own fill is already 15%), "danger" or "soft". |
| `ringTone?` | `"opaque" \| "surface"` | `size="count"` only. |

#### `Card`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof cardVariants>`.

#### `CodeBlock`

Also accepts everything from `HTMLAttributes<HTMLPreElement>`, `VariantProps<typeof codeBlockVariants>`.

| Prop | Type | Description |
|---|---|---|
| `code` | `string` | — |
| `language?` | `string` | — |
| `header?` | `string` | — |
| `wrap?` | `boolean` | — |
| `showLineNumbers?` | `boolean` | — |
| `highlight?` | `boolean` | Enable syntax highlighting via the built-in tokenizer — see `tokenizeCode` for the full built-in language set (JS/TS, JSON, shell, CSS, HTML, Python, YAML, SQL, with aliases). |
| `highlightLines?` | `number[]` | 1-indexed line numbers to highlight. |
| `highlightColor?` | `CodeBlockHighlightGroup["color"]` | Color for highlightLines (default "primary"). |
| `highlightGroups?` | `CodeBlockHighlightGroup[]` | Multi-color highlight groups. |
| `highlightRanges?` | `HighlightRangeDef[]` | Substring-level highlight ranges (0-indexed char positions within each line). |
| `focusRange?` | `[number, number]` | 1-based line numbers outside this `[start, end]` range get a reduced opacity (the `opacity-focus-dim` token) instead of full contrast — the "focus on this range, dim the rest" treatment a code walkthrough needs. |
| `lineId?` | `(lineNumber: number) => string` | Assigns an `id` to each rendered line's row element, keyed by its 1-based line number. |
| `bare?` | `boolean` | Strips the persistent header bar (filename/language badge) and the block's own opaque background/border, leaving only a hover-revealed copy button in the corner. |
| `tokens?` | `readonly HighlightedLine[]` | Pre-tokenised lines, bypassing the built-in tokenizer entirely — the escape hatch for a language outside `tokenizeCode`'s built-in set (an external Lezer/CM6 parser, for example). |

#### `Collapsible`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "title" \| "children">`.

| Prop | Type | Description |
|---|---|---|
| `title` | `ReactNode` | Header content (the whole header is the toggle button). |
| `children` | `ReactNode` | Always mounted; inert while closed, so typed state survives a close/reopen. |
| `open?` | `boolean` | Controlled open state. |
| `defaultOpen?` | `boolean` | — |
| `onOpenChange?` | `(open: boolean) => void` | — |
| `disabled?` | `boolean` | — |
| `size?` | `"sm" \| "md"` | Header size, matching the Button tiers: "sm" (default, 32px, text-xs) or "md" (40px, text-sm, the size of md list labels). |
| `textSize?` | `"xs" \| "sm" \| "base" \| "lg"` | Header text size. |
| `contentAlign?` | `"edge" \| "title"` | Where the content starts: "edge" (default) at the component's edge, "title" on the title text's line. |
| `chevron?` | `"start" \| "end"` | "start" (default): chevron before the title. "end": at the row's far edge. |

#### `DeviceFrame`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof deviceFrameVariants>`.

| Prop | Type | Description |
|---|---|---|
| `url?` | `string` | Address shown in the browser variant's URL bar. |
| `title?` | `string` | Title shown in the window variant's centered title bar (and the browser tab, if given alongside `url`). |
| `chrome?` | `boolean` | The drawn device parts: the browser or window title bar, the phone's notch and home bar. `false` leaves only the frame around the content, for pictures that already show their own. |
| `children` | `ReactNode` | — |

#### `DiffBlock`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof diffBlockVariants>`.

| Prop | Type | Description |
|---|---|---|
| `lines` | `DiffLine[]` | — |
| `language?` | `string` | — |
| `header?` | `string` | — |
| `mode?` | `"unified" \| "split"` | "unified" (default): single column with +/- markers. "split": two-column side-by-side. |
| `highlight?` | `boolean` | Syntax-highlight line content via CodeBlock's built-in tokenizer — see `tokenizeCode` for the built-in language set (JS/TS, JSON, shell, CSS, HTML, Python, YAML, SQL, with aliases). |
| `wordDiff?` | `boolean` | Word-level intra-line diff for a removed line immediately followed by an added line (a 1:1 changed pair). |

#### `DiffStatChip`

Also accepts everything from `React.HTMLAttributes<HTMLSpanElement>`, `VariantProps<typeof diffStatChipVariants>`.

| Prop | Type | Description |
|---|---|---|
| `added` | `number` | Number of added lines, rendered as "+N". |
| `removed` | `number` | Number of removed lines, rendered as "-N". |

#### `EmptyState`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `icon?` | `ReactNode` | — |
| `title` | `string` | — |
| `description?` | `string` | — |
| `action?` | `ReactNode` | — |

#### `FileIcon`

Also accepts everything from `Omit<HTMLAttributes<HTMLSpanElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `name?` | `string` | Basename handed to the resolver (e.g. "notes.md", "guides"). |
| `folder?` | `boolean` | True renders as a folder (open/closed states); false as a file. |
| `open?` | `boolean` | Folder expanded state; meaningful when `folder` is true. |
| `size?` | `number` | Square icon size in px (default 16). |
| `resolve?` | `FileIconResolver` | — |

#### `Image`

Also accepts everything from `ImgHTMLAttributes<HTMLImageElement>`, `VariantProps<typeof imageVariants>`.

| Prop | Type | Description |
|---|---|---|
| `caption?` | `string` | — |
| `fallback?` | `ReactNode` | Shown in place of the image when `src` is empty or the image fails to load. |
| `onFallback?` | `() => void` | Called when the fallback is shown because the image failed to load (not for an empty `src`). |
| `previewSrc?` | `string` | A smaller version of the same picture (usually already cached, e.g. a list thumbnail). |

#### `Kbd`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

#### `Markdown`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `content` | `string` | — |
| `size?` | `"sm" \| "md" \| "inherit"` | Text size. `"sm"` (default) is the compact panel size; `"md"` is for reading a page (`text-base` body, headings stepping above it); `"inherit"` follows the container's font size. |
| `images?` | `boolean` | Load pictures (`![alt](src)`; http, https and relative sources only). |
| `headingIds?` | `boolean \| string` | Give every heading an `id` from its text (`#install`), repeats numbered. |

#### `Marquee`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | The single line: a string, or inline nodes with several targets (the artists of a song, breadcrumb steps). |
| `speed?` | `number` | Scroll speed in px/s. |
| `mode?` | `"alternate" \| "loop"` | `alternate` (default): scroll to the end and back, resting at both ends. `loop`: one direction forever, text + seam + text, no rest and no jump at the seam. |
| `separator?` | `ReactNode` | Loop only: node drawn at the seam between the two copies (e.g. a small dot). |
| `gap?` | `"sm" \| "md" \| "lg"` | Loop only: space around the seam, from the spacing tokens. |
| `fadeEdges?` | `boolean` | Loop only: fade both clipped edges with a token-sized mask. |
| `pauseOnHover?` | `boolean` | Pause while the pointer is over it (keyboard focus always pauses). |

#### `MediaCard`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "title" \| "onSelect">`, `Pick<VariantProps<typeof mediaCardVariants>, "active">`, `SelectionLook`.

| Prop | Type | Description |
|---|---|---|
| `title` | `string` | — |
| `titleSuffix?` | `string` | Secondary part of the title, drawn after it in the subtitle style; one shared truncation. |
| `titleLead?` | `ReactNode` | A small decorative mark before the title; same slot as `MediaRow.titleLead` (1cap tall, on the baseline, 0.3em before the name, never cut). |
| `titleLeadLabel?` | `string` | What `titleLead` means, in words: screen-reader text read after the title and suffix. |
| `subtitle?` | `string` | — |
| `cover?` | `string \| null` | — |
| `fallbackIcon?` | `ReactNode` | Shown when there is no cover or it fails to load. |
| `shape?` | `"square" \| "circle"` | — |
| `overlayAction?` | `ReactNode` | Action over the cover (e.g. |
| `coverBadge?` | `ReactNode` | Always-visible marker on the cover (a count, "New", a duration). |
| `coverBadgePlacement?` | `"inset" \| "edge" \| "tab" \| "scrim"` | Where `coverBadge` sits. |
| `reserveBadge?` | `boolean` | Keeps the room a hanging `coverBadge` takes on a card that has none, so names line up in a row that mixes both. |
| `align?` | `"start" \| "center"` | Alignment of title and subtitle under the cover. |
| `disabled?` | `boolean` | Unavailable item: cover and text are dimmed (the library's disabled opacity), no hover fill, `aria-disabled="true"` on the select button; `overlayAction` and `coverBadge` stay at full strength. `onSelect` STILL fires so the app can say why. |
| `selectable?` | `boolean` | Selection mode, part 1: a checkbox on the cover (top-start) on hover / focus starts selecting; not drawn on touch (long-press via `useRowSelection`). |
| `selecting?` | `boolean` | Selection mode, part 2: the grid is selecting. |
| `selected?` | `boolean` | Picked: tinted (distinct from `active`), filled tick, `aria-checked`. |
| `onSelectedChange?` | `(selected: boolean, event: MouseEvent<HTMLElement>) => void` | — |
| `selectLabel?` | `string` | Accessible name of the cover checkbox. |
| `onSelect?` | `() => void` | Without it the card is static (no button). |

#### `MediaGrid`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `children?` | `ReactNode` | — |
| `empty?` | `ReactNode` | Shown instead of the grid when there are no children. |
| `minCardWidth?` | `string` | Minimum card width (CSS length). |

#### `MediaRow`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "title" \| "onSelect">`, `Pick<VariantProps<typeof mediaRowVariants>, "size">`, `SelectionLook`, `RowSelectionLook`.

| Prop | Type | Description |
|---|---|---|
| `title` | `string` | — |
| `titleSuffix?` | `string` | A part that belongs to the title but reads secondary (movement, version, featured artist), drawn after it on the same line in the subtitle style. |
| `titleLead?` | `ReactNode` | A small decorative mark before the title (pinned, favourite, new, live): 1cap tall, standing on the baseline, 0.3em before the name. |
| `titleLeadLabel?` | `string` | What `titleLead` means, in words ("Pinned"): screen-reader text read after the title and suffix. |
| `subtitle?` | `string` | — |
| `subtitleLeading?` | `ReactNode` | Inline mark before the subtitle text (a status ring, an "explicit" glyph, a verified badge), vertically centred on it. |
| `cover?` | `string \| null` | — |
| `fallbackIcon?` | `ReactNode` | Shown when there is no cover or it fails to load. |
| `coverShape?` | `"square" \| "circle"` | — |
| `index?` | `number` | Leading position number. |
| `meta?` | `ReactNode` | Duration, count... (tabular-nums, muted). |
| `actions?` | `ReactNode` | Rendered as siblings of the main button: clicking them never triggers `onSelect`. |
| `active?` | `boolean` | Current item: `aria-current`, primary border and tinted background. |
| `playing?` | `boolean \| "paused"` | Decorative activity glyph over the cover: `true` animates the bars, `"paused"` freezes them (a loaded but paused track is still marked); static under reduced motion. |
| `disabled?` | `boolean` | Unavailable item (offline, region-locked, removed): the main area is dimmed (the library's disabled opacity), has no hover fill and gets `aria-disabled="true"`; `actions` stay at full strength. `onSelect` STILL fires so the app can say why it cannot be used, which is why this is `aria-disabled` and… |
| `muted?` | `boolean` | Past or finished item (an ended link, a played episode): the cover, index, title and subtitle are dimmed to 60%, while `meta` (the word that says why) and `actions` stay at full strength. |
| `selectable?` | `boolean` | Selection mode, part 1: show a checkbox over the cover on hover / keyboard focus that starts selecting (not drawn on touch devices; use long-press via `useRowSelection`). |
| `selecting?` | `boolean` | Selection mode, part 2: the LIST is selecting. |
| `selected?` | `boolean` | Picked: tinted (distinct from `active`), filled tick, `aria-checked`. |
| `onSelectedChange?` | `(selected: boolean, event: MouseEvent<HTMLElement>) => void` | Fires on a tap/click while `selecting` and on the cover checkbox. |
| `selectLabel?` | `string` | Accessible name of the cover checkbox. |
| `onSelect?` | `() => void` | Without it the row is static (the main area is a div). |
| `hint?` | `string` | `title` attribute of the main area. |

#### `ScrollArea`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof scrollAreaVariants>`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `fade?` | `boolean` | Adds a CSS-mask fade at the scrollable edge(s) so a scrollable region visibly reads as scrollable even before it's touched. |

#### `Separator`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof separatorVariants>`.

#### `StatusButton`

Also accepts everything from `Omit<ButtonProps, "children" \| "variant" \| "pressed" \| "onPressedChange" \| "pressedVariant" \| "iconPlacement" \| "reserveLabels">`.

| Prop | Type | Description |
|---|---|---|
| `status?` | `StatusDotProps["variant"]` | The light's colour, a StatusDot variant. |
| `pulse?` | `boolean` | Make the light pulse. |
| `label` | `string` | The word on the button, and the popover's name. |
| `statusLabel?` | `string` | What the light's colour says ("Warning"), for screen readers only: colour alone carries nothing to them. |
| `details?` | `DataListItem[]` | The names and values in the popover. `stacked` puts a longer value under its name. |
| `children?` | `ReactNode` | More popover content, under the list. |
| `open?` | `boolean` | Controlled open state of the popover. |
| `defaultOpen?` | `boolean` | — |
| `onOpenChange?` | `(open: boolean) => void` | — |
| `align?` | `PopoverContentProps["align"]` | — |
| `side?` | `PopoverContentProps["side"]` | — |
| `popupClassName?` | `string` | Classes for the popover panel (18rem wide by default). |

#### `StatusDot`

Also accepts everything from `HTMLAttributes<HTMLSpanElement>`, `VariantProps<typeof statusDotVariants>`.

| Prop | Type | Description |
|---|---|---|
| `pulse?` | `boolean` | — |

#### `Steps`

Also accepts everything from `Omit<OlHTMLAttributes<HTMLOListElement>, "reversed" \| "type">`.

| Prop | Type | Description |
|---|---|---|
| `start?` | `number` | Number of the first step. |
| `children?` | `ReactNode` | The `Step`s. |

#### `Terminal`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof terminalVariants>`.

| Prop | Type | Description |
|---|---|---|
| `entries` | `TerminalEntry[]` | — |
| `prompt?` | `TerminalPromptGlyph` | Prompt glyph before each command. |
| `cwd?` | `string` | Working directory shown in the prompt chrome (and the title bar, if no `title` is given). |
| `user?` | `string` | Username shown before an "@host" segment in the prompt chrome. |
| `host?` | `string` | Hostname shown after "user@" in the prompt chrome. |
| `title?` | `string` | Caption for an optional window-style title bar above the entries. |
| `rows?` | `number` | Fixed visible height, expressed as a whole number of text lines (owner feedback: "I want to see a constant height terminal that does not change or move, and the content gets added within it ... like a scrolling action"). |

#### `Thread`

Also accepts everything from `OlHTMLAttributes<HTMLOListElement>`, `VariantProps<typeof threadVariants>`.

#### `VirtualList`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `items` | `readonly T[]` | — |
| `rowHeight` | `number` | Required, never inferred: fixed-height virtualization needs no measurement pass, and the caller reads the value off its own layout tokens so it cannot drift from the real row height. |
| `overscan?` | `number` | — |
| `renderRow` | `(item: T, index: number) => ReactNode` | — |
| `getKey` | `(item: T, index: number) => string` | — |
| `className?` | `string` | — |
| `style?` | `CSSProperties` | — |

## feedback

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `Alert` | `my-you-eye` | variant: danger / **info** / note / success / tip / warning<br>size: lg / **md** / sm / xl | Variants, With title, With icon, Size, Note & tip, Accent, Presentation size (xl), Stress |
| `LevelMeter` | `my-you-eye` | size: **md** / sm | Live, Sizes and tones, Faint rest, soft live, Rest and heights, Linear bins, Linear response, 4px bars, Analyser arrives late, Bar radius and gap, At rest, Stress |
| `Meter` | `my-you-eye` | size: **md** / sm / xs<br>shape: **round** / square | With remainder, Whole = sum of parts, Round segments, Square segments in a pill track, Single pill fill, Sizes, Custom heights, Square segments, Primary and muted tones, Status tones, Legend columns, Tones and value format, Empty, Stress |
| `Progress` | `my-you-eye` | variant: danger / **default** / success / warning<br>rounded: false / **true**<br>size: **md** / sm / xs | Variants, No label, Sizes, Segments, Flush on a card edge, Stress |
| `ProgressRing` | `my-you-eye` | thickness: **regular** / thin<br>size: lg / md / sm / **xs**<br>variant: danger / **default** / muted / success / warning | Values, Sizes, Large with text, Variants, Halo around a control, Thin vs regular, In a list row, Stress |
| `Skeleton` | `my-you-eye` | shape: circle / rect / **text** | Shapes |
| `Spinner` | `my-you-eye` | size: lg / **md** / sm | Sizes |
| `Toast` | `my-you-eye` | — | Placement, Limit and duration, Offset, Pill, Stress, Trigger toasts |

### feedback — props

#### `Alert`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof alertVariants>`.

| Prop | Type | Description |
|---|---|---|
| `title?` | `string` | — |
| `icon?` | `ReactNode` | — |
| `accent?` | `AlertAccent` | The look, for any variant. "stripe": a card with a 4px line in the variant's colour. "icon": an even border, only the icon coloured. "tint": a light ground and border in the variant's colour. "none": no box or padding, icon and text only, for a note in running text (pass `role="note"` if it should … |

#### `LevelMeter`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `VariantProps<typeof levelMeterVariants>`.

| Prop | Type | Description |
|---|---|---|
| `tone?` | `LevelMeterTone` | — |
| `height?` | `string` | Custom row height, any CSS length ("1.25rem", "var(--spacing-5)"); overrides `size`. |
| `restLevel?` | `number` | Resting bar height as a fraction of the row (0-1; at rest and the floor while live). |
| `restTone?` | `"tone" \| "faint"` | "faint" draws resting bars in a quiet `fg/10` and only takes the tone while live. |
| `intensity?` | `"full" \| "soft"` | "soft" draws live bars at 70% opacity of the tone. |
| `mapping?` | `BinMapping` | Bin-to-bar mapping: "log" groups bins into ~50 Hz-16 kHz bands (default); "linear" gives one FFT bin per bar. |
| `source?` | `MeterSource` | The analyser to read: the node, or a getter (`() => engine.analyser`) / ref read when `live` turns on, so a meter that renders before the audio engine creates its analyser still starts. |
| `curve?` | `number` | Exponent applied to the 0-1 level. |
| `gain?` | `number` | Multiplier on the 0-1 level (`bin / 255 * gain`, clamped to 1 before the curve). |
| `startBin?` | `number` | Mapping "linear" only: the FFT bin of the first bar. |
| `restMode?` | `"lift" \| "floor"` | "lift" (default): rest + (1 - rest) of the level. "floor": the larger of `restLevel` and the level. |
| `barRadius?` | `LevelMeterBarRadius` | Corner radius of the bars. |
| `gap?` | `number` | Space between bars, in rem. |
| `live?` | `boolean` | Run the loop. |
| `bars?` | `number` | Number of bars, clamped to 1-256 and rounded. |

#### `Meter`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `VariantProps<typeof meterVariants>`.

| Prop | Type | Description |
|---|---|---|
| `items` | `MeterItem[]` | — |
| `height?` | `string` | Custom bar height, any CSS length ("0.375rem", "var(--spacing-3)"); overrides `size`'s height. |
| `max?` | `number` | Whole = `max`; what the parts don't use is drawn as the track. |
| `segmentShape?` | `"flat" \| "round" \| "square"` | `flat` (default) = flush rectangles, the unused part is its own track segment. `round` = every segment a pill; `square` = hard-cornered segments. |
| `legend?` | `boolean` | Render "■ label value" keys under the bar (plus the remainder when `max` leaves one). |
| `legendSize?` | `LegendProps["size"]` | Legend density: `compact` = 8px swatch, 6px swatch gap, 16px / 2px key gaps and a 6px bar-to-legend gap. |
| `legendTone?` | `LegendProps["tone"]` | Legend label ink: `default` or `muted`. |
| `legendValueTone?` | `LegendProps["valueTone"]` | Legend value ink: `default` (fg, medium) or `muted` (muted, regular: "Kept 2.1 GB" as one muted run). |
| `legendColumns?` | `number` | Lay the legend out in this many equal columns, names cut and values at the column's end (Legend's `columns`). |
| `valueFormat?` | `(value: number) => string` | Formats legend values and the accessible text. |
| `remainderLabel?` | `string` | Legend / accessible name of the remainder. |
| `label?` | `string` | Accessible name of the meter (what is being measured). |

#### `Progress`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `Pick<VariantProps<typeof barVariants>, "variant">`, `VariantProps<typeof trackVariants>`.

| Prop | Type | Description |
|---|---|---|
| `value?` | `number` | Fill percentage 0-100. |
| `segments?` | `ProgressSegment[]` | Equal-share cells in one track, each filled to its own percentage. `aria-valuenow` is the rounded mean. |
| `label?` | `string` | — |
| `showLabel?` | `boolean` | Show the label row. |

#### `ProgressRing`

Also accepts everything from `Omit<SVGAttributes<SVGSVGElement>, "children">`, `VariantProps<typeof progressRingVariants>`, `VariantProps<typeof fillVariants>`.

| Prop | Type | Description |
|---|---|---|
| `value` | `number` | Fill percentage 0-100 (clamped). 0 draws only the track — the "queued" state. |
| `label?` | `string` | Accessible name. |
| `thickness?` | `"regular" \| "thin"` | `thin` is a hairline stroke (token width, does not scale with the ring). |
| `size?` | `"xs" \| "sm" \| "md" \| "lg" \| null` | `xs` 16px (default), `sm` 20px, `md` 24px, `lg` 112px. `lg` has its own look: a thinner stroke (7% of the width), round ends and an `fg` 15% track. |
| `center?` | `ReactNode` | Text laid over the middle of the ring, e.g. a value and a caption (pass the lines as a fragment; each is cut with an ellipsis at the ring's inner width). |
| `children?` | `ReactNode` | A control to draw the ring around (a halo): a sleep timer around an icon button, upload progress around an avatar. |

#### `Skeleton`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof skeletonVariants>`.

| Prop | Type | Description |
|---|---|---|
| `width?` | `string` | — |
| `height?` | `string` | — |

#### `Spinner`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof spinnerVariants>`.

#### `Toast`

| Prop | Type | Description |
|---|---|---|
| `placement?` | `ToasterPlacement` | Where the toast stack sits from `sm` up. |
| `mobilePlacement?` | `ToasterPlacement` | Where the stack sits below the `sm` breakpoint. |
| `limit?` | `number` | Max toasts shown at once; when exceeded the oldest are removed. |
| `duration?` | `number` | Default auto-dismiss delay in ms (Radix default 5000). |
| `container?` | `HTMLElement \| null` | Element the toast region is portalled into. |
| `label?` | `string` | Accessible label of the toast region (Radix default "Notifications (F8)"). |
| `closeLabel?` | `string` | Accessible name of every toast's close button. |
| `shape?` | `"card" \| "pill"` | `"card"` (default): the full card, anchored by `placement`. `"pill"`: a small rounded status message, as wide as its text (capped by `maxWidth`), centred horizontally on a top or bottom edge (`placement`'s `top-*` / `bottom-*`; the horizontal part is ignored), no close button unless `showClose`, a … |
| `maxWidth?` | `string` | Pill only: widest the pill grows before wrapping, any CSS length. |
| `pauseOnHover?` | `boolean` | Pause the auto-dismiss timer while the pointer is over a toast. |
| `pauseOnFocus?` | `boolean` | Pause the timer while focus is inside a toast. |
| `pauseOnWindowBlur?` | `boolean` | Pause the timer while the window is blurred. |
| `showClose?` | `boolean` | Render the close button. |
| `dismissOnTap?` | `boolean` | A tap (press + release under 10px of travel) dismisses a toast; Enter / Space does too when it has focus. |
| `offset?` | `{ top?: string; bottom?: string }` | Extra distance from the top/bottom edge, any CSS length (e.g. "4rem" to clear a fixed bottom bar). |
| `children?` | `ReactNode` | — |

## inputs

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `AutocompleteInput` | `my-you-eye` | — | Basic, Dense row, Inset label, In a Dialog, In a Popover, Stress |
| `Button` | `my-you-eye` | variant: danger / dashed / dashed-row / ghost / ghost-danger / ghost-soft / **primary** / secondary<br>size: compact / icon / icon-lg / icon-sm / icon-xs / lg / **md** / row / sm / xs<br>shape: **default** / round | Variants, Ghost danger, Dashed, Add row, Sizes, Icon at edge, Edge icon, tight widths, Stress, Icon-only tiers, Round transport, indicator, Icon-only (compact), Icon sizing, Touch target, Outline focus, On a tinted surface, blur={false}, Toggle (pressed), progress, reserveLabels, Disabled & loading |
| `ButtonGroup` | `my-you-eye` | size: 36 / **md** / sm<br>variant: **default** / tint<br>outline: group / **items** | Icon actions, Text items, On a tinted surface, size="36", variant="tint" with corner count, outline="group", Stable width, Stress |
| `Checkbox` | `my-you-eye` | size: **md** / sm<br>shape: round / **square** | Sizes, Shape round, With label, Stress, States |
| `ColorField` | `my-you-eye` | — | Accent color |
| `Combobox` | `my-you-eye` | — | Basic, Groups, Groups with actions, Boxed search, plain selection, trigger width, Compact picker, List height available, In a Dialog, Fit to longest option, Little room and scrolling, Stress, Uncontrolled, Touch focus and align, Disabled |
| `FieldTrigger` | `my-you-eye` | — | Next to a Select, Sizes and states, Fit to longest value, Stress |
| `FileDrop` | `my-you-eye` | state: **default** / dragging / error / success<br>size: lg / **md** / sm | Default, Sizes, States, Disabled, Single image only, Custom strings, Audio by extension, Busy, Controlled state, Stress |
| `Input` | `my-you-eye` | variant: bare / **default** / filled<br>size: **md** / sm<br>invalid: true | Variants, Sizes, Leading & trailing, Trailing menu trigger, Conditional trailing, Overflow, Stress, States, Inset label, Inset label states |
| `InputGroup` | `my-you-eye` | variant: **default** / filled<br>size: **md** / sm<br>invalid: true | Text addons, Menu and button addons, Both sides, Sizes, Filled, States, Stress |
| `Label` | `my-you-eye` | — | Default |
| `MultiSelect` | `my-you-eye` | — | Basic, Boxed search, Compact, fixed width, Uncontrolled, Empty, Touch focus and align, Disabled, Close on scroll, Stress |
| `NumberStepper` | `my-you-eye` | size: md / **sm** | In settings rows, Sizes, Format & decimal steps, Limits & disabled, Stress |
| `RadioGroup` | `my-you-eye` | — | With label, Default, Stress |
| `RangeSlider` | `my-you-eye` | size: **md** / sm<br>disabled: **false** / true | Basic, Min gap, Overlays & marker, Progress layers, Categorical overlays, Commit event, Seek bar, Live marker, Disabled, Stress |
| `SeekBar` | `my-you-eye` | — | Player, Media keys, Sizes, Disabled, Stress |
| `SegmentedControl` | `my-you-eye` | size: lg / md / **sm** / xs | Sizes, Disabled segment, Icon only, Icon option, Full width, Narrow container, Full width, tight, Stress, Controlled, Scrollable |
| `Select` | `my-you-eye` | size: **md** / sm<br>invalid: true | Groups, Empty value (Off), Aligned with trigger, List width, Icon + label, Sizes, States, No indicator, Fit to longest option, Stress |
| `SettingsRow` | `my-you-eye` | stackAt: md / **sm** | Control widths, Stacked (narrow container), Label as click target, Wide control, Align, Phone layout (controlSize), Phone layout (section default), Phone layout (sliders), descriptionBeside, phoneControlWidth, Stress |
| `SettingsSection` | `my-you-eye` | — | Appearance, Shared control width, Actions, actionsInline, controlSize auto, Stress |
| `Slider` | `my-you-eye` | size: **md** / sm | Basic slider, Sizes, Snap on release, Value bubble, bubblePadding and bubbleOffset, resetPlacement="end", resetSlot, resetSize and bubbleFade, Formatted value, Reset, Form rows, Track colour, Stress |
| `Switch` | `my-you-eye` | size: **md** / sm | Sizes, States, With label, Stress, On a surface |
| `TagInput` | `my-you-eye` | — | Basic, Separators & paste, Not creatable, Sizes & tones, Disabled, Inset label, Inset label states, Enter hint, Duplicate values, Trailing slot, suggestOnEmpty={false}, Beside other fields, Stress |
| `Textarea` | `my-you-eye` | variant: **default** / filled<br>invalid: true | Variants, States |

### inputs — props

#### `AutocompleteInput`

Also accepts everything from `Omit<InputProps, "value" \| "defaultValue" \| "onChange" \| "role">`.

| Prop | Type | Description |
|---|---|---|
| `value` | `string` | — |
| `onValueChange` | `(value: string) => void` | — |
| `suggest?` | `(query: string) => Promise<string[]>` | Async suggestions for the current text (also called with "" on focus). |
| `suggestOnEmpty?` | `boolean` | Ask `suggest` for "" when the field is focused or emptied. |
| `onPick?` | `(value: string) => void` | Fired when a suggestion is chosen (after onValueChange). |
| `debounceMs?` | `number` | Delay before `suggest` runs after typing. |
| `maxSuggestions?` | `number` | Cap on listed suggestions. |

#### `Button`

Also accepts everything from `ButtonHTMLAttributes<HTMLButtonElement>`, `VariantProps<typeof buttonVariants>`.

| Prop | Type | Description |
|---|---|---|
| `size?` | `VariantProps<typeof buttonVariants>["size"]` | Text sizes are `compact`, `sm`, `row`, `md` (default) and `lg`; icon-only sizes are `icon-xs` (20px; `xs` is a deprecated alias of `icon-xs`, for a text use `compact`), `icon-sm`, `icon` and `icon-lg`. |
| `loading?` | `boolean` | — |
| `pressed?` | `boolean` | Makes the button an independent on/off toggle. |
| `onPressedChange?` | `(pressed: boolean) => void` | Called after `onClick` (unless it called `preventDefault`) with the next pressed value. |
| `pressedVariant?` | `ButtonProps["variant"]` | Variant used while pressed. |
| `icon?` | `ReactNode` | Leading icon. |
| `iconPlacement?` | `"inline" \| "edge"` | Where the leading `icon` goes. "inline" (default): icon and label are centred together. "edge": the icon is pinned to the start padding edge and the label is centred on the whole button, so equal-width buttons share one label centre line. |
| `blur?` | `boolean` | Set `false` to drop the backdrop blur primary, secondary and danger draw at rest, for use on glass or tinted surfaces where the blur shows as a dark square. |
| `indicator?` | `boolean \| NonNullable<StatusDotProps["variant"]> \| ReactNode` | A corner mark for icon buttons ("something is here": unread items, an update): `true` is an `xs` `info` (primary) StatusDot, a StatusDot variant name picks its tone, any other node is placed as given. |
| `progress?` | `number` | How far an action is, 0 to 100 (clamped), drawn in the button's own ground from the start edge: on `primary` and `danger` the part not done is shaded away from the label colour, so it stays readable (`--button-progress-rest`, `--button-progress-cover`); on `secondary` and the quiet variants the don… |
| `reserveLabels?` | `readonly ReactNode[]` | The other labels this button will show ("Saving 100%", "Saved"): its width is the widest one's from the start. |

#### `ButtonGroup`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "aria-label">`, `VariantProps<typeof buttonGroupVariants>`.

| Prop | Type | Description |
|---|---|---|
| `aria-label` | `string` | Accessible name of the group (role="group"), e.g. "Playlist actions". |

#### `Checkbox`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`, `VariantProps<typeof checkboxVariants>`, `ControlLabelProps`.

#### `ColorField`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange" \| "defaultValue">`.

| Prop | Type | Description |
|---|---|---|
| `value` | `string` | Hex color, e.g. "#7c3aed". |
| `onChange` | `(hex: string) => void` | — |
| `presets?` | `string[]` | Quick-pick swatches rendered beside the trigger. |
| `label?` | `string` | Accessible name for the swatch trigger. |

#### `Combobox`

| Prop | Type | Description |
|---|---|---|
| `options?` | `ComboboxOption[]` | Flat option list. |
| `groups?` | `ComboboxGroup[]` | Grouped options: optional labels, and groups that collapse to one row until opened (or until a search matches inside them). |
| `value?` | `string` | Controlled selection. |
| `defaultValue?` | `string` | Initial selection for uncontrolled use. |
| `onChange?` | `(value: string) => void` | — |
| `placeholder?` | `string` | Shown on the built-in trigger when nothing is selected. |
| `searchPlaceholder?` | `string` | Placeholder of the search field inside the popup. |
| `emptyText?` | `string` | Zero state when nothing matches. |
| `className?` | `string` | — |
| `disabled?` | `boolean` | — |
| `trigger?` | `ReactNode` | Custom trigger (e.g. a Button), rendered through Popover's `asChild`: it must be a single element that forwards its ref and props. |
| `fitOptions?` | `boolean` | Built-in trigger only: keep the width of the widest option label (and the placeholder), so neighbours do not move when the selection changes. |
| `popupClassName?` | `string` | Extra classes for the popup (e.g. a width). |
| `searchVariant?` | `MenuSearchVariant` | Search row inside the popup: "bare" (default, no box) or "boxed" (a bordered input inset in the row). |
| `selectedStyle?` | `"check" \| "plain"` | Selected row: "check" (default, trailing check, and the selected row starts highlighted) or "plain" (no fill until you point at or arrow to a row; the check is in the accent colour). |
| `matchTriggerWidth?` | `boolean` | Custom `trigger` only: make the popup exactly as wide as the trigger (the built-in trigger always is). |
| `popupWidth?` | `MenuPopupWidth` | Popup width: "trigger" (the trigger's width) or any CSS length (`"18rem"`), capped at `100vw - 2rem`. |
| `listHeight?` | `"picker" \| "available" \| (string & {})` | List height: "picker" (default) caps it at `--spacing-picker-list` (22rem); "available" lets it grow to the room the viewport leaves, so a long list scrolls only when it must; any other string is a CSS length or expression used as the list's max-height (`"min(26rem, 55dvh)"`). |
| `density?` | `MenuPopupDensity` | "compact": 4px popup padding and gap, a 4px search row with no divider, no vertical list padding, and 26px group labels (weight 500). |
| `groupSeparator?` | `boolean` | Draw a 1px rule (4px above and below) between non-empty groups. |
| `searchFocus?` | `SearchFocus` | What takes the focus on opening: "always" (default) the search field; "fine-pointer" the search field, except on a touch screen (`hover: none`), where the list takes it so no on-screen keyboard covers it (a tap on the field still types). |
| `align?` | `"start" \| "center" \| "end"` | Which edge of the trigger the popup lines up with. |
| `minRows?` | `number` | The list opens below and shrinks to the room; it opens above only when fewer than this many rows fit below and more room is above. |
| `closeOnScroll?` | `boolean` | Close when an ancestor of the trigger (the page included) scrolls; never for a scroll inside the list. |
| `updatePositionStrategy?` | `"optimized" \| "always"` | "optimized" (default) follows the trigger on scroll and resize; "always" re-places every frame, for a trigger moved by a transform alone. |

#### `FieldTrigger`

Also accepts everything from `Omit<React.ComponentPropsWithoutRef<"button">, "value">`, `VariantProps<typeof triggerVariants>`.

| Prop | Type | Description |
|---|---|---|
| `value?` | `ReactNode` | The chosen value to show. |
| `placeholder?` | `string` | — |
| `fitOptions?` | `string[]` | Labels of every value this field can show; the trigger keeps the width of the widest (same recipe as `SelectTrigger`'s `fitOptions`, invisible `aria-hidden` copies in one grid cell). |

#### `FileDrop`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onDrop">`.

| Prop | Type | Description |
|---|---|---|
| `onDrop?` | `(files: File[]) => void` | Receives the files that passed validation (per file: valid files are still delivered when others are rejected). |
| `onReject?` | `(rejected: FileDropRejection[]) => void` | Rejected files with the reason. `count` rejects the whole batch when `multiple={false}` and more than one file arrives. |
| `accept?` | `string` | HTML `accept` format: comma list of `.ext`, `type/*` or `type/subtype`. |
| `multiple?` | `boolean` | — |
| `maxSize?` | `number` | — |
| `size?` | `"sm" \| "md" \| "lg"` | — |
| `disabled?` | `boolean` | — |
| `label?` | `ReactNode` | Main line. |
| `hint?` | `ReactNode` | Secondary line. |
| `dragLabel?` | `ReactNode` | Main line while dragging over. |
| `icon?` | `ReactNode` | Replaces the upload glyph. |
| `successLabel?` | `ReactNode` | Success line. |
| `busyLabel?` | `ReactNode` | Main line while busy. |
| `busy?` | `boolean` | Disabled + spinner + aria-busy; drops and clicks are ignored. |
| `state?` | `FileDropState` | Controlled override of the visual state. |
| `successDuration?` | `number` | ms before the success state clears on its own. |

#### `Input`

Also accepts everything from `Omit<InputHTMLAttributes<HTMLInputElement>, "size">`, `VariantProps<typeof inputVariants>`.

| Prop | Type | Description |
|---|---|---|
| `leading?` | `ReactNode` | Slot rendered inside the field's left edge (icon, unit prefix). |
| `trailing?` | `ReactNode` | Slot rendered inside the field's right edge (same null-vs-undefined rule as `leading`, #161) — shortcut hints via Kbd, unit suffixes. |
| `label?` | `string` | Inset label (#96): the field becomes a two-line box with this text as a small muted line above the value. |
| `labelPlacement?` | `LabelPlacement` | Only "inset" exists; `label` alone implies it. |
| `overflow?` | `"clip" \| "fade" \| "glide"` | What a value longer than the field looks like while it is not focused (#232). `"clip"` (default): cut at the edge. `"fade"`: fades out at the end. `"glide"`: fades, and glides once to its end and back when the value changes or the pointer enters (not with reduced motion). |

#### `InputGroup`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `VariantProps<typeof inputGroupVariants>`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | The field: an `<Input variant="bare" />` (or any control that fills the height). |
| `leading?` | `ReactNode` | Addon before the field: text ("https://"), a unit, a Button, a menu trigger. |
| `trailing?` | `ReactNode` | Addon after the field, same rules as `leading`. |
| `disabled?` | `boolean` | Dims and inerts the whole group; also pass `disabled` to the field. |

#### `Label`

Also accepts everything from `ComponentPropsWithoutRef<typeof Root>`, `VariantProps<typeof labelVariants>`.

#### `MultiSelect`

| Prop | Type | Description |
|---|---|---|
| `options` | `MultiSelectOption[]` | — |
| `value?` | `string[]` | Controlled selection. |
| `defaultValue?` | `string[]` | Initial selection for uncontrolled use. |
| `onChange?` | `(value: string[]) => void` | — |
| `placeholder?` | `string` | — |
| `emptyText?` | `string` | — |
| `searchVariant?` | `MenuSearchVariant` | Search row in the popup: "bare" (default) or "boxed" (a bordered input inset in the row). |
| `popupWidth?` | `MenuPopupWidth` | Popup width: "trigger" (default) or any CSS length (`"18rem"`), capped at `100vw - 2rem`. |
| `listHeight?` | `string` | List max-height as any CSS length or expression (`"min(26rem, 55dvh)"`). |
| `density?` | `MenuPopupDensity` | "compact": 4px popup padding and gap, a 4px search row with no divider. |
| `searchFocus?` | `SearchFocus` | What takes the focus on opening: "always" (default) the search field; "fine-pointer" the search field, except on a touch screen (`hover: none`), where the list takes it so no on-screen keyboard covers it (a tap on the field still types). |
| `align?` | `"start" \| "center" \| "end"` | Which edge of the trigger the popup lines up with. |
| `minRows?` | `number` | The list opens below and shrinks to the room; it opens above only when fewer than this many rows fit below and more room is above. |
| `closeOnScroll?` | `boolean` | Close when an ancestor of the trigger (the page included) scrolls; never for a scroll inside the list. |
| `updatePositionStrategy?` | `"optimized" \| "always"` | "optimized" (default) follows the trigger on scroll and resize; "always" re-places every frame, for a trigger moved by a transform alone. |
| `className?` | `string` | — |
| `disabled?` | `boolean` | — |

#### `NumberStepper`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange" \| "defaultValue" \| "children">`, `VariantProps<typeof numberStepperVariants>`.

| Prop | Type | Description |
|---|---|---|
| `value?` | `number` | Controlled number. |
| `defaultValue?` | `number` | Initial number for uncontrolled use. |
| `onValueChange?` | `(value: number) => void` | Called with the next number after a button, a held button or a key. |
| `min?` | `number` | Lowest number; the minus button is disabled there. |
| `max?` | `number` | Highest number; the plus button is disabled there. |
| `step?` | `number` | One press or arrow key, counted from the current value. |
| `largeStep?` | `number` | PageUp / PageDown. |
| `format?` | `(value: number) => string` | The shown text, also read out (`aria-valuetext`). |
| `label` | `string` | Accessible name of the number. |
| `size?` | `"sm" \| "md" \| null` | "sm" (default): 24px buttons. "md": 32px buttons. |
| `disabled?` | `boolean` | — |
| `decrementLabel?` | `string` | Accessible name of the minus button. |
| `incrementLabel?` | `string` | Accessible name of the plus button. |

#### `RadioGroup`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`.

#### `RangeSlider`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange" \| "defaultValue" \| "children">`, `Omit<VariantProps<typeof rangeSliderVariants>, "disabled">`.

| Prop | Type | Description |
|---|---|---|
| `min` | `number` | — |
| `max` | `number` | — |
| `step?` | `number` | Default 1. |
| `value` | `[number, number]` | — |
| `onValueChange` | `(value: [number, number]) => void` | — |
| `minGap?` | `number` | Minimum distance kept between the two thumbs. |
| `disabled?` | `boolean` | — |
| `overlays?` | `RangeSliderOverlay[]` | Shaded spans drawn behind the thumbs (e.g. silent regions). |
| `marker?` | `number \| null` | Position marker (e.g. playhead). null/undefined hides it. |
| `onSeek?` | `(value: number) => void` | Called with the value under the pointer when the bare track is clicked. |
| `onValueCommit?` | `(value: [number, number], thumb: 0 \| 1) => void` | Called once a thumb is released (pointer up/cancel) or 300 ms after its last keyboard change. |
| `progress?` | `number \| null` | Progress mode: solid "played" layer, in slider units. null = none. |
| `buffered?` | `number \| null` | Progress mode: tinted "loaded/rendered" layer, in slider units. null = none. |
| `hoverValue?` | `boolean \| ((value: number) => string \| null)` | Mouse/pen hover label above a guide line. |
| `markerDraggable?` | `boolean` | The `marker` becomes a draggable, keyboard-operable handle (press-and-drag works from anywhere on the track); release/Enter/idle calls `onMarkerCommit`, once per gesture. |
| `markerStep?` | `number` | Step of the draggable marker (snapping, keys, its label). |
| `onMarkerCommit?` | `(value: number) => void` | — |
| `markerLabel?` | `string` | Accessible name of the draggable marker. |
| `formatValue?` | `(value: number) => string` | Used for aria-valuetext. |
| `thumbLabels?` | `[string, string]` | Accessible names of the two thumbs. |

#### `SeekBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange" \| "defaultValue" \| "children">`, `Omit<VariantProps<typeof rangeSliderVariants>, "disabled">`.

| Prop | Type | Description |
|---|---|---|
| `value` | `number` | Current position (the played fill and the playhead). |
| `min?` | `number` | Default 0. |
| `max?` | `number` | Default 100. |
| `step?` | `number` | Default 1. |
| `keyStep?` | `number` | Arrow-key delta. |
| `pageStep?` | `number` | PageUp/PageDown delta. |
| `buffered?` | `number \| null` | Tinted "loaded" layer, in the same units. null = none. |
| `formatValue?` | `(value: number) => string` | Formats the hover label and aria-valuetext (e.g. m:ss). |
| `onValueChange?` | `(value: number) => void` | Called while scrubbing (snapped to `step`) and per key press, with the new value. |
| `onValueCommit?` | `(value: number) => void` | Called exactly once when a scrub is released (or a track is clicked), and once per key step. |
| `disabled?` | `boolean` | — |
| `aria-label?` | `string` | Accessible name of the playhead slider. |

#### `SegmentedControl`

Also accepts everything from `React.HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof segmentedControlVariants>`.

| Prop | Type | Description |
|---|---|---|
| `options` | `ReadonlyArray<SegmentedOption<T>>` | — |
| `value` | `T \| undefined` | — |
| `onValueChange?` | `(value: T) => void` | — |
| `iconOnly?` | `boolean` | Hide label text; each label moves into its segment's Tooltip instead. |
| `segmentMaxWidth?` | `string` | Optional cap on each segment's label width (any CSS length, e.g. "10rem"). |
| `scrollable?` | `boolean` | Overflow handling for many options: the group gets `max-w-full overflow-x-auto` with a hidden scrollbar, segments never shrink or wrap, and the checked segment is kept in view (only the group scrolls, never an ancestor). |
| `fullWidth?` | `boolean` | Fill the container (`flex w-full`) with equal-width, centred segments instead of hugging the content. |
| `fade?` | `boolean` | With `scrollable`: fade the edge(s) that have more segments past them (a CSS mask that tracks the scroll position, RTL-aware; none when everything fits). |

#### `Select`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`.

| Prop | Type | Description |
|---|---|---|
| `children?` | `ReactNode` | — |

#### `SettingsRow`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `label` | `ReactNode` | Setting name, left column. |
| `description?` | `ReactNode` | Longer explanation under the label, left column. |
| `htmlFor?` | `string` | Associates the left column's `<Label>` with the control (a Switch's `id`, say) so the whole label+description column becomes its click target. |
| `controlWidth?` | `SettingsControlWidth` | Overrides the width the row inherits from its `SettingsSection` (`"auto"` when there is no enclosing section and this is unset). |
| `stackAt?` | `"sm" \| "md"` | Container-query breakpoint (the row's own width, not the viewport) at which it switches from stacked (label above control) to a single row (label left, control right). `"sm"` (default) or `"md"`. |
| `align?` | `SettingsRowAlign` | Vertical alignment of the control against the label block in the one-line layout: `"start"` (default) pins it to the name's top, `"center"` centres it on the name + description pair. |
| `controlSize?` | `SettingsControlSize` | Phone layout hint. `"auto"` classifies the control by itself: a radio group, slider, textarea or text-like input is wide, anything else (switch, checkbox, number input, button, menu trigger) is short; `data-wide` / `data-short` on the control override, and a row's explicit `"short"` / `"wide"` wins… |
| `descriptionBeside?` | `boolean` | Phone layout, `controlSize="short"` only: the description stays in the name's column (under the name) and the control sits beside both lines at the end, instead of the description running full width below the control. |
| `phoneControlWidth?` | `Exclude<SettingsControlWidth, "auto" \| "full"> \| (string & {})` | Control width that applies ONLY in the phone layout (below 36rem, needs `controlSize`): `"xs" \| "sm" \| "md" \| "lg"` (the `controlWidth` steps) or any CSS length. |
| `children` | `ReactNode` | The control (Switch, Input, Select, ...). |

#### `SettingsSection`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

| Prop | Type | Description |
|---|---|---|
| `title` | `string` | Section heading; also labels the `<section>` landmark. |
| `description?` | `ReactNode` | Short blurb under the heading. |
| `actions?` | `ReactNode` | One action for the whole section ("Remove all", "Reset to defaults"), at the end of the title row, centred on the title's line. |
| `actionsInline?` | `boolean` | With `actions`: keep the action on the title's line at every width (the title wraps instead), rather than dropping below the description under `@md`. |
| `controlWidth?` | `SettingsControlWidth` | Shared default `controlWidth` for every `SettingsRow` inside, so their control columns line up. |
| `align?` | `SettingsRowAlign` | Shared default `align` for every row (a row's own prop wins). |
| `controlSize?` | `SettingsControlSize` | Shared default `controlSize` (phone layout hint: `"short"`, `"wide"` or `"auto"`, which classifies each control by itself) for every row; a row's own prop wins. |
| `children` | `ReactNode` | `SettingsRow`s, rendered with a rule between each. |

#### `Slider`

Also accepts everything from `Omit<InputHTMLAttributes<HTMLInputElement>, "type" \| "size">`, `VariantProps<typeof sliderTrackVariants>`.

| Prop | Type | Description |
|---|---|---|
| `label?` | `string` | — |
| `showValue?` | `boolean` | — |
| `snap?` | `SliderSnap` | `"step"` (default): the knob jumps between steps while dragging, as a native range does. `"release"`: the knob follows the pointer freely and settles on the nearest step when released; `onValueChange` still reports snapped values. |
| `onValueChange?` | `(value: number) => void` | Called with the (snapped) value on every user change. |
| `onValueCommit?` | `(value: number) => void` | Called once per drag release and once per keyboard step. |
| `formatValue?` | `(value: number) => string` | Formats the number for the shown value (`showValue`) and for `aria-valuetext`, e.g. `(v) => `${v > 0 ? "+" : ""}${v} dB``. |
| `resetValue?` | `number` | The value the reset button restores. |
| `onReset?` | `() => void` | — |
| `reserveResetSpace?` | `boolean` | Keep the reset button's column even when `resetValue` is not set, so the value readouts and labels of a stack of sliders line up when only some of them are resettable. |
| `readout?` | `"stacked" \| "inline" \| "bubble"` | `"stacked"` (default): label and value sit in a header row above the track. `"inline"`: one row, `track \| value \| reset`, as a control cell of a label \| control form grid. |
| `readoutWidth?` | `string` | Inline mode only: CSS length of the value column (default `--spacing-slider-readout`, 4.5rem). |
| `bubblePadding?` | `"default" \| "compact"` | `readout="bubble"` only. |
| `bubbleOffset?` | `string` | `readout="bubble"` only. |
| `resetPlacement?` | `"header" \| "end"` | Where the reset button sits (`resetValue` / `reserveResetSpace`), for the stacked and bubble readouts. "header" (default): end of the label/value row above the track. "end": in a slot after the track, vertically centred on it, so a header-less slider can still be resettable. |
| `resetSlot?` | `string` | `resetPlacement="end"` only. |
| `resetSize?` | `"sm" \| "md"` | Reset button size: "sm" (20px, default) or "md" (24px, the `icon-sm` Button). |
| `bubbleFade?` | `boolean` | `readout="bubble"` only. `false`: the bubble appears and disappears at once. |

#### `Switch`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`, `VariantProps<typeof switchVariants>`, `ControlLabelProps`.

#### `TagInput`

| Prop | Type | Description |
|---|---|---|
| `value` | `string[]` | — |
| `onChange` | `(next: string[]) => void` | — |
| `suggest?` | `(query: string) => Promise<string[]>` | Async suggestions for the current draft text (called with "" on focus). |
| `suggestOnEmpty?` | `boolean` | Ask `suggest` for "" when the field is focused or emptied. |
| `separators?` | `string[]` | Extra text that commits the draft when typed or pasted. |
| `normalize?` | `(value: string) => string` | Transform a value before it is added (for example Title Case). |
| `creatable?` | `boolean` | When false, only suggestions can be added. |
| `commitOnBlur?` | `boolean` | Commit pending text on blur. |
| `tone?` | `BadgeProps["variant"]` | — |
| `size?` | `"sm" \| "md"` | — |
| `placeholder?` | `string` | — |
| `disabled?` | `boolean` | — |
| `debounceMs?` | `number` | — |
| `maxSuggestions?` | `number` | — |
| `max?` | `number` | Cap on the number of chips. |
| `onCreate?` | `(value: string) => void` | Called for each value typed or pasted into existence (not for picked suggestions). |
| `className?` | `string` | — |
| `id?` | `string` | — |
| `label?` | `string` | Inset label (#96): the box becomes two lines, this small muted label above the chips + text input. |
| `labelPlacement?` | `LabelPlacement` | Only "inset" exists; `label` alone implies it. |
| `trailing?` | `ReactNode` | Slot at the field's trailing edge (a button, unit, status). |
| `enterHint?` | `boolean` | Shows a small Enter key cap only while the draft text is non-empty and Enter would add it (hidden for a duplicate, at `max`, and for a non-creatable field); adding the chip hides it (#153). |
| `aria-label?` | `string` | — |
| `aria-labelledby?` | `string` | — |
| `aria-describedby?` | `string` | — |
| `aria-invalid?` | `boolean` | — |

#### `Textarea`

Also accepts everything from `Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size">`, `VariantProps<typeof textareaVariants>`.

| Prop | Type | Description |
|---|---|---|
| `autoResize?` | `boolean` | — |

## motion

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `Beat` | `my-you-eye/motion` | — | Hold between reveals |
| `Camera` | `my-you-eye/motion` | — | Pan and fit zoom, spring="bouncy" |
| `Caption` | `my-you-eye/motion` | — | Positions, Bottom center |
| `CountUp` | `my-you-eye/motion` | — | Formats, Signed & duration |
| `Cursor` | `my-you-eye/motion` | — | Move, click, type, Shapes, Custom cursor node, Click effect variants |
| `Draw` | `my-you-eye/motion` | — | Basic path, Colors & stroke widths |
| `Highlight` | `my-you-eye/motion` | — | Modes, Overlay radius |
| `Morph` | `my-you-eye/motion` | — | Between layout slots, Cross-fade two elements, Row expanding into a panel |
| `Motion Core` | `my-you-eye/motion` | — | useTimeline / useProgress, Beat values, Easing vs spring, Seek & scrub |
| `Pulse` | `my-you-eye/motion` | — | Infinite, Loop=3, then settles, Pulse a non-text sibling |
| `Reveal` | `my-you-eye/motion` | — | from variants, asChild (no layout box) |
| `Ripple` | `my-you-eye/motion` | — | Click — ring, Click — solid vs double |
| `Shake` | `my-you-eye/motion` | — | Axis variants |
| `Slide` | `my-you-eye/motion` | — | mode="in" — 4 directions, mode="out" |
| `Spotlight` | `my-you-eye/motion` | — | One line of code, One node in a diagram, One card in a dashboard |
| `Stagger` | `my-you-eye/motion` | — | Reveal vs Stagger, from="first", from="center" |
| `TextSwap` | `my-you-eye/motion` | — | Fade, Roll |
| `Trace` | `my-you-eye/motion` | — | Single token, looping, Multiple tokens, spaced |
| `TypeText` | `my-you-eye/motion` | — | Char mode, Word mode, Caret variants, preserveLayout (no reflow) |
| `Unmask` | `my-you-eye/motion` | — | Directions & softness |
| `Wipe` | `my-you-eye/motion` | — | Linear — 4 directions, Radial |

### motion — props

#### `Beat`

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `hold?` | `BeatUnit` | Purely descriptive — documents how long this hold lasts in a step sequence. |
| `className?` | `string` | — |

#### `Camera`

Also accepts everything from `MovementTiming`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `keyframes` | `CameraKeyframe[]` | Camera moves, in frame order. `focus` is an explicit rect or the `id` of a descendant element to measure. |
| `fit?` | `boolean` | Compute zoom automatically to fit the focused rect when a keyframe doesn't specify one. |
| `className?` | `string` | — |

#### `Caption`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `text` | `string` | — |
| `subtitle?` | `string` | — |
| `position?` | `CaptionPosition` | Default "bottom-left". |
| `className?` | `string` | — |

#### `CountUp`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `from?` | `number` | Starting value. |
| `to` | `number` | Ending value. |
| `format?` | `CountUpFormat` | Default "number". |
| `formatOptions?` | `CountUpFormatOptions` | — |
| `className?` | `string` | — |

#### `Cursor`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `events` | `CursorEvent[]` | Timed positions/actions, in frame order. |
| `color?` | `MotionColor` | — |
| `shape?` | `CursorShape` | Pointer appearance. |
| `clickEffect?` | `RippleVariant` | Ripple treatment rendered on click/dblclick — forwarded straight to `Ripple`'s `variant`, never a second, hand-rolled click effect. |
| `children?` | `ReactNode` | Escape hatch: a custom cursor node (an icon, an avatar, anything) replacing the built-in `shape` glyph entirely — `shape`/`color` are then ignored for the glyph itself (though `color` still tints the click `Ripple`). |
| `className?` | `string` | — |

#### `Draw`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `d` | `string` | SVG path data to draw. |
| `viewBox?` | `string` | viewBox for the wrapping <svg>. |
| `color?` | `MotionColor` | — |
| `strokeWidth?` | `DrawStrokeWidth` | — |
| `className?` | `string` | — |

#### `Highlight`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `mode?` | `HighlightMode` | Default "fill". |
| `color?` | `HighlightColor` | Token color only — no arbitrary values. |
| `as?` | `"span" \| "div"` | Host element. |
| `className?` | `string` | — |

#### `Morph`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `from` | `MorphSnapshot` | — |
| `to` | `MorphSnapshot` | — |
| `toChildren?` | `ReactNode` | A second node cross-faded in as `children` cross-fades out, both sharing the same interpolated position/size (e.g. a list row's summary cross-fading into its own detail panel while the box resizes). |
| `className?` | `string` | — |

#### `Pulse`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `loop?` | `number` | Finite number of breaths. |
| `asChild?` | `boolean` | — |
| `as?` | `"div" \| "span"` | — |
| `className?` | `string` | — |

#### `Reveal`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `from?` | `RevealFrom` | What the entrance animates from. |
| `distance?` | `DistanceToken` | Travel distance for the directional variants, as a grid-unit multiple. |
| `asChild?` | `boolean` | Render the animated style onto the single child element instead of wrapping it in a `<div>` — so Reveal never injects a layout box that could break a flex/grid parent. |
| `as?` | `"div" \| "span"` | Host element when not using `asChild`. |
| `className?` | `string` | — |

#### `Ripple`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `x` | `number` | Position within a `position: relative` ancestor — Ripple renders `position: absolute; left: x; top: y`. |
| `y` | `number` | — |
| `color?` | `MotionColor` | — |
| `size?` | `DistanceToken` | Ring size at full expansion, as a grid-unit multiple. |
| `variant?` | `RippleVariant` | Visual treatment (TODO.md C2 / Cursor's click feedback, extended rather than duplicated — Cursor forwards its own `clickEffect` prop straight through to this). "ring" (default, unchanged) is a single expanding, fading outline. "solid" is a filled disc fading out — reads as a firmer tap than an outl… |
| `className?` | `string` | — |

#### `Shake`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `axis?` | `ShakeAxis` | Default "x". |
| `cycles?` | `number` | Oscillations across the full `duration`. |
| `seed?` | `string \| number` | Deterministic jitter seed — same seed always produces the same shake. |
| `asChild?` | `boolean` | — |
| `as?` | `"div" \| "span"` | — |
| `className?` | `string` | — |

#### `Slide`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `direction?` | `SlideDirection` | Default "left". |
| `mode?` | `SlideMode` | "in" slides content from offscreen to its resting place; "out" slides it from resting place offscreen. |
| `className?` | `string` | — |

#### `Spotlight`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `focus` | `SpotlightRect` | Focused rect, in the wrapping container's own layout coordinates — Spotlight doesn't measure the DOM itself (same "caller supplies the rect" convention as Camera/Morph). |
| `feather?` | `BlurToken` | Softness of the cut-out edge. |
| `dim?` | `number` | Maximum dim strength, 0-1. |
| `className?` | `string` | — |

#### `Stagger`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `each?` | `Beat` | Offset between successive children's reveals. |
| `from?` | `StaggerOrigin` | Which child reveals first: index 0, index N-1, or the middle child outward. |
| `revealFrom?` | `RevealFrom` | Forwarded to each child's Reveal. |
| `distance?` | `DistanceToken` | — |

#### `TextSwap`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `from` | `string` | — |
| `to` | `string` | — |
| `mode?` | `TextSwapMode` | "fade" cross-fades; "roll" translates old text out / new text in (an odometer look). |
| `className?` | `string` | — |

#### `Trace`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `d` | `string` | SVG path data the tokens travel along. |
| `viewBox?` | `string` | viewBox for the wrapping <svg>. |
| `count?` | `number` | How many tokens travel at once, evenly spaced. |
| `spacing?` | `number` | Spacing between tokens, as a 0-1 fraction of the path. |
| `loop?` | `boolean` | Loop continuously (each token cycles start-to-end every `duration`) instead of running once and stopping. |
| `shape?` | `TraceShape` | — |
| `color?` | `MotionColor` | — |
| `size?` | `number` | Token size, in the path's own SVG user-space units. |
| `className?` | `string` | — |

#### `TypeText`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `text` | `string` | — |
| `mode?` | `TypeTextMode` | Reveal unit. |
| `cursor?` | `boolean` | Show a caret while (and briefly after) typing. |
| `caret?` | `TypeTextCaret` | Caret shape. "bar" (default, unchanged) is the classic "\|". "block" is a filled character cell, "underline" a low bar, "none" renders nothing regardless of `cursor`. |
| `blinkRate?` | `Beat` | Caret blink half-period, once typing has finished (the caret is solid while actively typing). |
| `preserveLayout?` | `boolean` | Reserve the fully-typed box size up front so surrounding content never reflows while typing — critical for video, where a reflowing neighbour is a visible pop. |
| `className?` | `string` | — |

#### `Unmask`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `direction?` | `UnmaskDirection` | Sweep direction. |
| `softness?` | `number` | Softness of the leading edge, as a 0-1 fraction of the sweep. |
| `className?` | `string` | — |

#### `Wipe`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | — |
| `direction?` | `WipeDirection` | Which edge the reveal grows from. |
| `variant?` | `WipeVariant` | "linear" is a hard-edged sweep; "radial" grows a circle from the direction's edge. |
| `className?` | `string` | — |

## navigation

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `ActivityBar` | `my-you-eye` | — | Rail with footer item |
| `Breadcrumbs` | `my-you-eye` | — | Default, Custom separator, Stress |
| `EditorTabBar` | `my-you-eye` | — | Open documents |
| `Link` | `my-you-eye` | variant: muted / **primary**<br>underline: false / **true**<br>size: **inline** / target | Variants, underline={false}, In a sentence, Sizes, Stress |
| `NavList` | `my-you-eye` | — | Settings rail, Horizontal, Sliding indicator, Sliding indicator, vertical, indicatorRounded, indicatorThickness (vertical, rounded), With groups, Links, Disabled & states, Stress |
| `Pagination` | `my-you-eye` | — | Default (10 pages), Few pages |
| `StatusBar` | `my-you-eye` | tone: danger / **default** / primary / success / warning | Left and right slots, Stress |
| `Stepper` | `my-you-eye` | — | Horizontal, Vertical, Error & optional, Terminal step, Segmented, Stress |
| `TableOfContents` | `my-you-eye` | — | Scroll spy, Stress |
| `Tabs` | `my-you-eye` | variant: filing / pills / **underline** | Underline, Sliding underline, Pills, Filing, Panel join, Trailing slot, Full width, Scrollable, Icon tab, Abbreviated labels, Stress |
| `TitleBar` | `my-you-eye` | — | Identity, breadcrumb, actions |

### navigation — props

#### `ActivityBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLElement>, "onSelect">`.

| Prop | Type | Description |
|---|---|---|
| `items` | `ActivityBarItem[]` | — |
| `onSelect?` | `(id: string) => void` | — |
| `footer?` | `ActivityBarItem` | Bottom-pinned item (Settings-class), same shape, its own handler. |
| `onFooterSelect?` | `(id: string) => void` | — |

#### `Breadcrumbs`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

| Prop | Type | Description |
|---|---|---|
| `items` | `BreadcrumbItem[]` | — |
| `separator?` | `ReactNode` | — |
| `itemMaxWidth?` | `string` | Optional cap on each crumb's label width (any CSS length, e.g. "10rem"). |

#### `EditorTabBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onSelect">`.

| Prop | Type | Description |
|---|---|---|
| `tabs` | `EditorTab[]` | — |
| `activeId?` | `string` | — |
| `onSelect?` | `(id: string) => void` | — |
| `onClose?` | `(id: string) => void` | — |
| `onMove?` | `(draggedId: string, targetId: string) => void` | Within-bar drag reorder: dragged tab dropped onto targetId. |
| `dragPayload?` | `(tab: EditorTab) => Record<string, unknown>` | Given a tab, returns the JSON-ready payload written to dataTransfer under "application/x-tab" on dragstart, so pane-edge drop zones can dock the dragged document (e.g. { path, paneId, name }). |
| `actions?` | `ReactNode` | Trailing slot after the tabs (the home for a "…" overflow trigger). |

#### `Link`

Also accepts everything from `AnchorHTMLAttributes<HTMLAnchorElement>`, `VariantProps<typeof linkVariants>`.

| Prop | Type | Description |
|---|---|---|
| `underline?` | `boolean` | Underline the label on hover. |
| `size?` | `"inline" \| "target"` | `inline` (default): sized by its text, for use in prose. `target`: a standalone link with a 44px minimum height (touch-target token). |

#### `NavList`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

| Prop | Type | Description |
|---|---|---|
| `orientation?` | `NavListOrientation` | Vertical (default) or horizontal row of items. |
| `itemMaxWidth?` | `string` | Optional cap on every item's label width (any CSS length, e.g. "10rem"). |
| `indicator?` | `NavListIndicator` | Where the current item's accent bar lives. `"item"` (default): inside each item, so it jumps. `"slide"`: the list owns one bar, measured from the current item and moved with a transform (compositor-only; honours `prefers-reduced-motion` by moving without animation). |
| `indicatorThickness?` | `SlidingIndicatorThickness` | `indicator="slide"` only. |
| `indicatorRounded?` | `boolean` | `indicator="slide"` only. |
| `aria-label?` | `string` | Encouraged: identifies the landmark, e.g. "Settings" or "Table of contents", since a bare `<nav>` is otherwise indistinguishable to assistive tech from any other nav region on the page. |

#### `Pagination`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

| Prop | Type | Description |
|---|---|---|
| `currentPage` | `number` | — |
| `totalPages` | `number` | — |
| `onPageChange` | `(page: number) => void` | — |

#### `StatusBar`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

| Prop | Type | Description |
|---|---|---|
| `left?` | `ReactNode` | — |
| `right?` | `ReactNode` | — |
| `itemMaxWidth?` | `string` | Optional cap on every item's label width (any CSS length, e.g. "12rem"). |

#### `Stepper`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `steps` | `readonly StepperStep[]` | Ordered steps. |
| `current` | `string` | `id` of the current step (controlled). |
| `onCurrentChange` | `(id: string) => void` | Called with the target step's `id` when the user activates a reachable step in `StepperList` or presses Back. |
| `completed?` | `ReadonlySet<string>` | `id`s of completed steps. |
| `orientation?` | `"horizontal" \| "vertical"` | Horizontal (default): markers in a row with labels underneath, panel below. |
| `stablePanels?` | `boolean` | Keep every `StepperPanel` mounted in one shared grid cell so the panel region is as tall as the tallest panel and the controls below (`StepperActions`) never move between steps. |
| `children` | `ReactNode` | `StepperList`, `StepperPanel`s and `StepperActions`, in any layout. |

#### `TableOfContents`

Also accepts everything from `Omit<NavListProps, "children" \| "orientation">`, `ScrollSpyOptions`.

| Prop | Type | Description |
|---|---|---|
| `headings` | `readonly { id: string; text: string; level?: number }[]` | The sections, in document order, e.g. from `markdownHeadings(content)`. |

#### `Tabs`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`, `VariantProps<typeof tabsListVariants>`.

#### `TitleBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLElement>, "title">`.

| Prop | Type | Description |
|---|---|---|
| `title` | `ReactNode` | — |
| `subtitle?` | `ReactNode` | — |
| `glyph?` | `ReactNode` | App glyph rendered before the title (logo mark). |
| `breadcrumb?` | `ReactNode` | Breadcrumb trail folded INLINE into the left identity cluster — the bar's fixed height never grows to fit it (#12). |
| `actions?` | `ReactNode` | Right-aligned action cluster. |

## overlay

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `CommandPalette` | `my-you-eye` | — | Basic, With groups, Descriptions and links, Stress |
| `ContextMenu` | `my-you-eye` | — | Row menu, Icon sizing, Close on scroll, Stress |
| `Dialog` | `my-you-eye` | size: lg / **md** / sm | Sizes, Form example, Scrolling body, Without DialogBody, Without close button, Starts with a picked segment, Stress |
| `Drawer` | `my-you-eye` | — | Left & Right, Sizes, Bottom sheet, Full-height sheet, Full-bleed player, Drag from buttons, Close label, Whole window, Without outline, Full width, Stress |
| `DropdownMenu` | `my-you-eye` | — | Default, With submenu, Submenu with icons, Icon sizing, Checkbox items, Radio items, Trailing slot, Media and description, Close on scroll, Stress |
| `FindWidget` | `my-you-eye` | — | Live demo over sample text, Stress |
| `Popover` | `my-you-eye` | — | Anchored to a field, Default, Hint, Positioning, Close on scroll, Second window, With close button |
| `Tooltip` | `my-you-eye` | — | Directions, Alignment, On a menu trigger, Inside a dialog, Long help text, Line breaks, Stress |

### overlay — props

#### `CommandPalette`

| Prop | Type | Description |
|---|---|---|
| `open` | `boolean` | — |
| `onOpenChange` | `(open: boolean) => void` | — |
| `actions` | `CommandAction[]` | — |
| `onSelect` | `(action: CommandAction, event?: React.MouseEvent \| React.KeyboardEvent) => void` | `event` is the click or key press; on a row with `href`, `event.preventDefault()` stops the navigation. |
| `onQueryChange?` | `(query: string) => void` | Called as the search text changes, also with "" when reopening clears it. |
| `filter?` | `boolean` | Default true. `false` shows `actions` as given, unfiltered and in order: for results searched elsewhere. |
| `placeholder?` | `string` | — |
| `emptyText?` | `string` | — |
| `groups?` | `{ label: string; actionIds: string[] }[]` | — |

#### `FindWidget`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onClose">`.

| Prop | Type | Description |
|---|---|---|
| `query` | `string` | — |
| `onQueryChange` | `(query: string) => void` | — |
| `matchCount?` | `number` | Total matches for the current query; omit renders no counter. |
| `activeMatch?` | `number` | Zero-based active match; rendered as "activeMatch + 1 of matchCount". |
| `replaceable?` | `boolean` | Render the replace row (gate it off yourself for read-only surfaces). |
| `replaceValue?` | `string` | — |
| `onReplaceValueChange?` | `(value: string) => void` | — |
| `options` | `FindOptions` | — |
| `onOptionsChange?` | `(options: FindOptions) => void` | — |
| `onNext?` | `() => void` | — |
| `onPrevious?` | `() => void` | — |
| `onReplace?` | `() => void` | — |
| `onReplaceAll?` | `() => void` | — |
| `onClose` | `() => void` | — |

#### `Tooltip`

| Prop | Type | Description |
|---|---|---|
| `content` | `string` | — |
| `side?` | `"top" \| "right" \| "bottom" \| "left"` | — |
| `align?` | `ContentProps["align"]` | Where along `side` the bubble sits. |
| `collisionPadding?` | `ContentProps["collisionPadding"]` | Room kept between the bubble and the window's edges, in px. |
| `sideOffset?` | `ContentProps["sideOffset"]` | Distance from the trigger, in px. |
| `alignOffset?` | `ContentProps["alignOffset"]` | Shift along `side` away from the `align` edge, in px (not with "center"). |
| `children` | `React.ReactNode` | — |

## patterns

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `ChoiceCard` | `my-you-eye` | — | Basic, With leading action, Toggle, Media, radius, padding and hover, Padding step, mediaGap and aria-label, Badge after the title, As links, Disabled, layout="tile", Stress |
| `Comparison` | `my-you-eye` | — | Side-by-side, Wipe (draggable), Wipe — progress-driven, Stress |
| `ConfirmDialog` | `my-you-eye` | — | Variants, Custom labels, Body slot, Without close button, Stress |
| `FileTree` | `my-you-eye` | — | Project tree with git status, Compact density |
| `FormField` | `my-you-eye` | — | Default, With hint, Required with error, Warning and rich hints, Inline layout, Inset layout, Stress |
| `FormGrid` | `my-you-eye` | — | Label widths, Stress |
| `KeyValueEditor` | `my-you-eye` | — | Headers with presets, Environment variables, Container width, Empty and disabled, Stress |
| `PageShell` | `my-you-eye` | — | Default, With actions |
| `SelectionBar` | `my-you-eye` | variant: **bar** / plain<br>size: **md** / sm | Top bar, Inline above a list, With a table, Overflow, Custom label, Menu action, Select all icon, semibold count, gap="responsive" and countMaxWidth="none", Stress |
| `SequenceDiagram` | `my-you-eye` | — | Request flow, Self-messages, spanning note, error path, Progress reveal |
| `SidebarContainer` | `my-you-eye` | — | Width + collapse are the region's |
| `SplitPane` | `my-you-eye` | — | Nested grid, Stress |
| `StatCard` | `my-you-eye` | — | Default, Size, Numeric delta, Detail line, Footer, Icon size sm, Detail truncate, Delta truncate and muted, Flat delta, Label and value truncate, Footer gap, Prefer, Phone grid, Stress, Icon + sparkline |
| `StatGrid` | `my-you-eye` | — | 4-column KPI row, Detail and footer, 3-column with sparklines, Size, positiveIsGood, Compact, Container responsive, Alignment, Dashboard tiles, Dashboard override, Columns map and gap, Stress |
| `Toolbar` | `my-you-eye` | — | All slots filled, With leading label, Result count + removable filter chips, Narrow / responsive collapse, Grow + end-aligned meta, Stress |

### patterns — props

#### `ChoiceCard`

Also accepts everything from `Omit<ComponentPropsWithoutRef<typeof Item>, "title" \| "children" \| "asChild" \| "value">`.

| Prop | Type | Description |
|---|---|---|
| `value?` | `string` | Identifies the card inside its `ChoiceCardGroup` (radio mode). |
| `selected?` | `boolean` | Toggle mode: when set the card is a standalone `aria-pressed` button (no group, no radio), and clicking the selected card un-selects it. |
| `onSelectedChange?` | `(selected: boolean) => void` | — |
| `href?` | `string` | Link mode: the card is an `<a href>` (wins over `selected` and a group): no radio or pressed state, same look, hover and focus ring. |
| `target?` | `HTMLAttributeAnchorTarget` | Link mode: where the link opens; `_blank` adds `rel="noopener"`. |
| `rel?` | `string` | Link mode: the link's `rel`. |
| `download?` | `AnchorHTMLAttributes<HTMLAnchorElement>["download"]` | Link mode: download the target instead of opening it, optionally under this file name. |
| `media?` | `ReactNode` | Picture bleeding edge to edge above the title; the card's radius clips it and `<img>` fills it (object-cover). |
| `mediaAspect?` | `"auto" \| "video" \| "square" \| "wide"` | Shape of the media box. |
| `layout?` | `"row" \| "tile"` | "row" (default): `leading` beside the title. "tile": `leading` over the title, both centred 6px apart, 12px title, padding 10px above and below and 0 at the sides unless `padding` is given; for a row of three to five short choices. |
| `radius?` | `"ui" \| "lg" \| "sm"` | Card corner radius token. |
| `padding?` | `"sm" \| "md" \| "lg" \| number \| `${number}`` | Card padding: a token ("sm" 12px, "md" 16px default, "lg" 24px) or a step of the spacing scale (`3.5` or `"3.5"` = 14px, any number x `--spacing`). |
| `mediaGap?` | `"sm" \| "md"` | Space under the media: "sm" (default, the card's gap) or "md" (4px more, the title starts lower). |
| `hover?` | `"secondary" \| "surface"` | Hover fill: "secondary" (default, `secondary/50`) or "surface" (`surface-hover`). |
| `titleWeight?` | `"medium" \| "semibold"` | Title weight. |
| `leading?` | `ReactNode` | Mark at the start; may hold its own interactive control (it sits above the overlay). |
| `title` | `ReactNode` | Radio's accessible name. |
| `badge?` | `ReactNode` | — |
| `badgePlacement?` | `"end" \| "title"` | "end" (default): the badge sits at the row's end. "title": right after the title, 8px away. |
| `description?` | `ReactNode` | Wraps anywhere; becomes the radio's accessible description. |
| `footer?` | `ReactNode` | Pinned to the card's bottom (`mt-auto`) so footers align across a grid row. |
| `className?` | `string` | Class for the card (outer element); the radio overlay is internal. |

#### `Comparison`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange">`.

| Prop | Type | Description |
|---|---|---|
| `before` | `ReactNode` | — |
| `after` | `ReactNode` | — |
| `beforeLabel?` | `string` | — |
| `afterLabel?` | `string` | — |
| `mode?` | `"side-by-side" \| "wipe"` | "side-by-side" (default): two columns. "wipe": both stacked in one box with a draggable divider, `before` shown left of it and `after` right of it (physical sides, also under `dir="rtl"`), each under its own label. |
| `value?` | `number` | Controlled divider position, 0-100 percent from the left, i.e. how much of `before` shows (wipe mode only). |
| `defaultValue?` | `number` | Uncontrolled initial divider position, 0-100 percent from the left. |
| `onValueChange?` | `(value: number) => void` | — |
| `progress?` | `number` | 0→1 animation-in progress (TODO.md D4's progress-in convention) — lets a video/live scene animate the reveal without ever importing src/motion/. 0 shows only `before`, 1 only `after`. |

#### `ConfirmDialog`

| Prop | Type | Description |
|---|---|---|
| `title?` | `string` | Dialog heading and accessible name. |
| `description?` | `string` | Supporting text under the title. |
| `confirmLabel?` | `string` | Label of the confirm button. |
| `cancelLabel?` | `string` | Label of the cancel button. |
| `cancelVariant?` | `ButtonProps["variant"]` | Visual variant of the cancel button. |
| `destructive?` | `boolean` | Styles the confirm button as `danger` instead of `primary`. |
| `onConfirm` | `() => void` | Called when the confirm button is clicked. |
| `onCancel?` | `() => void` | Called when the cancel button is clicked. |
| `children?` | `ReactNode` | Extra content rendered between the header and the action buttons. |
| `trigger?` | `ReactNode` | Element that opens the dialog (rendered via `asChild`). |
| `showClose?` | `boolean` | Render the corner close (×) button. |
| `open?` | `boolean` | Controlled open state. |
| `onOpenChange?` | `(open: boolean) => void` | Called whenever the open state changes (confirm, cancel, Escape, overlay). |

#### `FileTree`

Also accepts everything from `Pick<TreeViewProps, "defaultExpandedDepth" \| "expandedKeys" \| "onToggle" \| "density" \| "indent">`.

| Prop | Type | Description |
|---|---|---|
| `data` | `FileTreeNode[]` | — |
| `className?` | `string` | — |

#### `FormField`

| Prop | Type | Description |
|---|---|---|
| `label` | `string` | — |
| `error?` | `string` | — |
| `hint?` | `ReactNode` | Help under the control, linked through `aria-describedby`; may hold a link or other markup. |
| `hintTone?` | `"muted" \| "warning"` | "muted" (default) or "warning": warning-coloured text with an icon. |
| `hintIcon?` | `ReactNode` | Icon before the hint. `hintTone="warning"` shows a warning triangle when unset. |
| `required?` | `boolean` | — |
| `layout?` | `"stacked" \| "inline" \| "inset"` | "stacked" (default): label above control. "inline": from the `sm` breakpoint the field becomes a two-column subgrid row (label \| control, hint/error under the control) and must sit inside a `FormGrid` (or any grid defining two columns). |
| `className?` | `string` | — |
| `children` | `ReactNode` | — |

#### `FormGrid`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `labelWidth?` | `"sm" \| "md" \| "lg"` | Label column width from the `sm` breakpoint up. |

#### `KeyValueEditor`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange" \| "children">`.

| Prop | Type | Description |
|---|---|---|
| `rows` | `KeyValueRow[]` | — |
| `onChange` | `(rows: KeyValueRow[]) => void` | — |
| `presets?` | `KeyValuePreset[]` | Chips that add several well-known names at once. |
| `isSecret?` | `(name: string) => boolean` | Whether the value of a row with this name is masked (and handled as a stored secret). |
| `addLabel?` | `string` | Text of the add chip (write it as an action, "Add header", for screen readers). |
| `nameLabel?` | `string` | Accessible name and placeholder of every name field. |
| `valueLabel?` | `string` | Accessible name and placeholder of every value field. |
| `removeLabel?` | `string` | Prefix of each remove button's accessible name; the row's name (or number) follows. |
| `savedLabel?` | `string` | Placeholder of a saved secret's empty value field. |
| `duplicates?` | `"allow" \| "flag"` | "allow" (default): the same name may appear on several rows (HTTP headers can repeat). "flag": rows that repeat a name (case-insensitive) get an invalid name field. |
| `emptyState?` | `ReactNode` | Shown in place of the rows when there are none. |
| `disabled?` | `boolean` | — |

#### `PageShell`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `title` | `string` | — |
| `description?` | `string` | — |
| `actions?` | `ReactNode` | — |

#### `SelectionBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `VariantProps<typeof selectionBarVariants>`.

| Prop | Type | Description |
|---|---|---|
| `count` | `number` | How many items are picked. 0 is a real state: "Nothing selected", actions disabled. |
| `total?` | `number` | How many could be picked; with `onSelectAll`, "Select all" shows while `count < total`. |
| `onClear` | `() => void` | The × button, and Esc while focus is inside the bar (or anywhere, with `escToClear`). |
| `actions?` | `SelectionBarAction[]` | — |
| `menu?` | `ReactNode` | Extra `DropdownMenuItem`s, below the folded actions and "Select all" in the overflow menu. |
| `onSelectAll?` | `() => void` | Adds "Select all" to the overflow menu while `count < total`. |
| `label?` | `(count: number, total?: number) => string` | Text of the count. |
| `clearLabel?` | `string` | — |
| `selectAllLabel?` | `string` | — |
| `moreLabel?` | `string` | — |
| `escToClear?` | `boolean` | Also clear on Esc from anywhere in the document (not only with focus in the bar). |
| `selectAllIcon?` | `ReactNode` | Shows "Select all" as a visible icon action (this icon, tooltip `selectAllLabel`) while `count < total`, instead of folding it into the overflow menu. |
| `gap?` | `"inline" \| "responsive"` | Gap between the bar's parts and between the action buttons. `inline` (default): 8px between the parts, 4px between actions. `responsive`: 4px while the bar itself is narrower than 24rem (a phone header), 8px from there up, everywhere; follows the bar's own width, not the viewport. |
| `countMaxWidth?` | `"60%" \| "none" \| (string & {})` | Cap of the close + count group. `"60%"` (default) leaves the actions room on a narrow bar; `"none"` lets the count take all the free width (it keeps a small minimum, truncates, and the actions fold into the menu before it shrinks further); any other CSS length or percentage is applied as `max-width… |
| `countWeight?` | `"medium" \| "semibold"` | Weight of the count text. |
| `closeIcon?` | `ReactNode` | Replaces the close (x) icon. |
| `moreIcon?` | `ReactNode` | Replaces the overflow (...) icon. |

#### `SequenceDiagram`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `participants` | `SequenceParticipant[]` | — |
| `items` | `SequenceItem[]` | Ordered messages and notes — order is both the vertical stacking order and the order `progress` reveals them in. |
| `activations?` | `SequenceActivation[]` | — |
| `laneWidth?` | `number` | Lane (participant column) width in px. |
| `progress?` | `number` | 0→1 reveal progress, default 1 (fully drawn). |

#### `SidebarContainer`

Also accepts everything from `Omit<HTMLAttributes<HTMLElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `label` | `string` | — |
| `headerActions?` | `ReactNode` | Trailing header icons (new-file, refresh…). |
| `width` | `number` | Controlled width in px — a property of the REGION, not of any one view, so views mounted into the shell share one width (#13). |
| `onWidthChange` | `(width: number) => void` | — |
| `collapsed` | `boolean` | — |
| `onCollapsedChange` | `(collapsed: boolean) => void` | — |
| `maxWidth?` | `number` | Resize ceiling. |
| `children` | `ReactNode` | — |

#### `SplitPane`

| Prop | Type | Description |
|---|---|---|
| `node` | `SplitNode` | — |
| `renderLeaf` | `(leaf: SplitLeaf) => ReactNode` | Draws one pane. |
| `onResize` | `(branchId: string, sizes: number[]) => void` | — |
| `onEqualize?` | `(branchId: string) => void` | — |
| `className?` | `string` | Applied to every BRANCH root (leaves are consumer-rendered). |

#### `StatCard`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `label` | `string` | — |
| `value` | `ReactNode` | Widened from `string` to `ReactNode` so a caller can drop in a live numeric tween (e.g. `my-you-eye/motion`'s `CountUp`) instead of a static string — a plain string still works exactly as before (TODO.md D4's progress-in convention: StatCard itself stays a pure presentational component, no motion i… |
| `delta?` | `StatCardDelta` | — |
| `icon?` | `ReactNode` | — |
| `detail?` | `ReactNode` | Neutral third line after the value (and after `delta` when both are given): a plain fact ("Best: <b>31 days</b>", "of 412 in the library"). `text-sm text-muted`; `<b>` inside it reads in the foreground colour. |
| `footer?` | `ReactNode` | Content pinned to the bottom of the card (a meter, a proportion bar). |
| `size?` | `"sm" \| "md" \| "lg"` | Padding density, forwarded to CardContent. |
| `sparkline?` | `StatCardSparklineProps` | Inline trend chart under the value/delta, composing Sparkline. |
| `align?` | `"start" \| "center" \| "end"` | Inline alignment of the content. `start` (default) = today's layout, icon at the end edge. `center` = icon stacked above a centred column. `end` = column aligned to the end edge, icon at the start edge. |
| `iconSize?` | `"default" \| "sm"` | `default` (24 px, the icon's own size) or `sm` (an `svg` child is sized to 16 px, the way Button sizes its icons). |
| `numerals?` | `"default" \| "tabular"` | `default` = the font's own digits. `tabular` = tabular-nums on the value, so figures line up down a column of tiles. |
| `detailWrap?` | `"wrap" \| "truncate"` | `wrap` (default) = `detail` wraps. `truncate` = one line with an ellipsis (full text in `title` when `detail` is a plain string); `<b>` inside then reads foreground + semibold. |
| `prefer?` | `"both" \| "delta" \| "detail"` | What to show when both `delta` and `detail` are given. `both` (default) = both lines. `delta` / `detail` = only that one. |
| `labelWrap?` | `"wrap" \| "truncate"` | `wrap` (default) = the label wraps anywhere. `truncate` = ONE line with an ellipsis (full text in `title`), so every tile in a grid row keeps the same height. |
| `valueWrap?` | `"wrap" \| "truncate"` | Same for the value. `truncate` also adds `whitespace-nowrap`; a non-string value gets no `title`. |
| `footerGap?` | `"md" \| "lg"` | Space above `footer`. `md` (default) = 12px (`pt-stack`). `lg` = 14px, i.e. the 4px stack gap plus a 10px pad, the rhythm of a tile whose footer is another line of the column. |
| `iconPlacement?` | `"beside" \| "label"` | Where the icon sits for `align` start / end. `beside` (default) = beside the whole text column, so every line ends where the icon starts. `label` = in the label's row only, so the value, delta and detail use the full inner width. |

#### `StatGrid`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `items` | `StatGridItem[]` | — |
| `columns?` | `2 \| 3 \| 4 \| 5 \| 6 \| StatGridColumnMap` | A number = the count at the widest breakpoint, fewer at narrower widths (1 / 2 / n at `sm` and `lg`; default 4). |
| `gap?` | `StatGridGap` | Space between tiles: a spacing token (`tight` `inline` `stack` `panel`) or a step (`2.5` = 10px). |
| `tiles?` | `"default" \| "dashboard"` | `default` = every StatCard option keeps its own default. `dashboard` = one switch for a dense KPI board: 16px icon in the label's row, tabular numerals, label / value / detail / delta each on ONE line (ellipsis + title), a muted down / flat delta, delta preferred over detail, and a 14px footer gap. |
| `labelWrap?` | `StatCardProps["labelWrap"]` | — |
| `valueWrap?` | `StatCardProps["valueWrap"]` | — |
| `footerGap?` | `StatCardProps["footerGap"]` | — |
| `iconPlacement?` | `StatCardProps["iconPlacement"]` | — |
| `size?` | `"sm" \| "md" \| "lg"` | Forwarded to every StatCard. |
| `density?` | `"default" \| "compact"` | `default` = a bordered StatCard per item. `compact` = borderless inline figures (value `text-base font-semibold` over a muted `text-xs` label, tighter gap) for narrow settings rows; `size`, `delta`, `detail`, `footer`, `icon` and `sparkline` are not rendered in compact mode. |
| `responsive?` | `"viewport" \| "container"` | What `columns` responds to. `viewport` (default) = today's `sm:`/`lg:` breakpoints. `container` = the same steps driven by the grid's own width via container queries (`@sm` and `@2xl` of an `@container` wrapper), so a 3-column grid in a 400px sidebar on a wide screen does not claim three wide cards. |
| `align?` | `"start" \| "center" \| "end"` | Inline alignment of every tile's content (default, compact and StatCard). `start` (default), `center` or `end`; logical, so RTL-aware. |
| `iconSize?` | `StatCardProps["iconSize"]` | Forwarded to every StatCard (default density only). |
| `numerals?` | `StatCardProps["numerals"]` | — |
| `detailWrap?` | `StatCardProps["detailWrap"]` | — |
| `prefer?` | `StatCardProps["prefer"]` | — |

#### `Toolbar`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `leading?` | `ReactNode` | — |
| `search?` | `ReactNode` | — |
| `filters?` | `ReactNode` | — |
| `actions?` | `ReactNode` | — |
| `resultCount?` | `ReactNode` | — |
| `chips?` | `ToolbarFilterChip[]` | — |
| `onClearAll?` | `() => void` | — |
| `searchGrow?` | `boolean` | Search slot grows (`flex-1 min-w-56`) from the container breakpoint to fill spare row width. |
| `metaAlign?` | `"start" \| "end"` | Meta row layout. `start` (default) = count, chips, Clear all flowing left. `end` = chips on the left (wrapping on their own) and a trailing group (Clear all, then count) pushed to the right edge. |
| `renderChip?` | `(chip: ToolbarFilterChip) => ReactNode` | Custom chip rendering, e.g. a truncating `field: value` chip. |

## scenes

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `Presenter` | `my-you-eye/present` | — | Click-through presenter |
| `SpeakerView` | `my-you-eye/present` | — | Now / next / notes / elapsed timer |
| `useSteps` | `my-you-eye/present` | — | Custom controls built from useSteps |
| `BulletScene` | `my-you-eye/scenes` | — | Playing, Pinned mid-sequence (frame 179/280), Pinned at rest (frame 280/280) |
| `ChartScene` | `my-you-eye/scenes` | — | Bar — playing, Gauge — no steps (single-beat draw-on) |
| `CodeDiff` | `my-you-eye/scenes` | — | Playing, Pinned mid-transition (frame 70/150), Pinned at rest (frame 150/150) |
| `CodeScene` | `my-you-eye/scenes` | — | Playing |
| `CompareScene` | `my-you-eye/scenes` | — | Columns (code panes) — playing, Wipe (image panes) — playing |
| `DiagramScene` | `my-you-eye/scenes` | — | Architecture — playing, State machine ("state" preset), Dataflow ("dataflow" preset) |
| `OutroScene` | `my-you-eye/scenes` | — | Playing, Pinned mid-stagger (frame 10/90), Pinned at rest (frame 90/90) |
| `SceneRenderer` | `my-you-eye/scenes` | — | Title, Bullets, Diagram, chart, stat |
| `SequenceScene` | `my-you-eye/scenes` | — | Playing |
| `StatScene` | `my-you-eye/scenes` | — | Playing |
| `TerminalScene` | `my-you-eye/scenes` | — | Playing, Pinned mid-typing, entry 1 (frame 12/160), Pinned on entry 2's spinner (frame 72/160), Spinner, animating, Pinned at rest (frame 160/160), Prompt change (rows + scheme) |
| `TitleScene` | `my-you-eye/scenes` | — | Centered, playing, Left-aligned, no chapter/subtitle, Pinned mid-stagger (frame 12/90), Pinned at rest (frame 90/90) |
| `Validation` | `my-you-eye/scenes` | — | Deliberately broken video, Valid, minimal video |
| `WalkthroughScene` | `my-you-eye/scenes` | — | Playing |

### scenes — props

#### `Presenter`

| Prop | Type | Description |
|---|---|---|
| `video` | `Video` | — |
| `className?` | `string` | — |
| `onStepChange?` | `(info: PresenterStepInfo) => void` | Called whenever the active step changes — for a consumer syncing their own chrome (e.g. a `SpeakerView` they've opened some other way) to Presenter's position. |

#### `SpeakerView`

| Prop | Type | Description |
|---|---|---|
| `video` | `Video` | — |
| `sceneIndex` | `number` | Currently-showing scene, as an index into `video.scenes` — the same position `Presenter` (or a consumer's own `useSteps`-driven UI) is at. |
| `stepIndex` | `number` | Currently-showing step, as an index into that scene's own step list. |
| `className?` | `string` | — |

#### `BulletScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `BulletSceneData` | — |

#### `ChartScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `ChartSceneData` | — |

#### `CodeDiff`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `from` | `string` | Source as it was before this diff. |
| `to` | `string` | Source after this diff. |
| `language?` | `string` | — |
| `header?` | `string` | Filename shown in the header tab, matching CodeBlock's header. |
| `className?` | `string` | — |

#### `CodeScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `CodeSceneData` | — |

#### `CompareScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `CompareSceneData` | — |

#### `DiagramScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `DiagramSceneData` | — |

#### `OutroScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `OutroSceneData` | — |

#### `SceneRenderer`

| Prop | Type | Description |
|---|---|---|
| `scene` | `Scene` | — |

#### `SequenceScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `SequenceSceneData` | — |

#### `StatScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `StatSceneData` | — |

#### `TerminalScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `TerminalSceneData` | — |

#### `TitleScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `TitleSceneData` | — |

#### `WalkthroughScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `WalkthroughSceneData` | — |

## typography

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `Typography & Tokens` | `my-you-eye` | — | Prose block, Font families, Text sizes, Colors, Radius & spacing |

### typography — props

#### `Typography & Tokens`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

