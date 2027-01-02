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

**163 components** across 13 groups and 4 tiers (`ui` / `motion` / `scenes` / `present`).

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
| `ConnectionLine` | `my-you-eye` | variant: **bezier** / orthogonal / stepped / straight<br>state: **connected** / default / highlighted / pending | Path variants, Edge states, Decorations (arrowheads + labels), Label positions, Label on a genuinely curved path, ConnectionLayer (one svg, many edges), Shape anchoring (from/to as a rect, not a point), Arrowhead shapes, Orthogonal routing avoids obstacles, Waypoints, Edge kind (semantic styling), Draw-on progress |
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
| `label` | `ReactNode` | Content of the callout box. |
| `side?` | `"left" \| "right" \| "top" \| "bottom"` | Preferred side the label sits on. "left"/"right" (default "right") are auto-flipped near a container edge when `containerWidth` is given; "top"/"bottom" anchor the label directly above/below `target` instead (no auto-flip — there's no `containerHeight` prop to flip against, so a vertical leader alw… |
| `distance?` | `number` | Distance (px) from `target` to the label's near edge, before flip. |
| `marker?` | `"none" \| "arrow" \| "pin" \| ArrowheadShape` | Pointer-end decoration at `target`. |
| `leaderVariant?` | `Extract<ConnectionVariant, "straight" \| "stepped">` | Leader-line shape — reuses `connection-line/geometry.ts`'s own variant names (a subset: a callout leader is either direct or right-angled, never a curve). |
| `containerWidth?` | `number` | Width (px) of the space Annotation overlays — used only to flip the label to the opposite side of `target` before it would run past this edge. |
| `progress?` | `number` | 0→1 reveal progress, default 1. |
| `accentColor?` | `"primary" \| "success" \| "warning" \| "danger" \| "muted"` | Token colour of the leader line, marker and label; default "primary". |

#### `Canvas`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `gridSize?` | `number` | Spacing of the background grid in px; default 16. |
| `initialZoom?` | `number` | Zoom factor on mount when `zoom` is not controlled; default 1. |
| `minZoom?` | `number` | Lowest zoom the buttons and Ctrl/Cmd+wheel reach; default 0.25. |
| `maxZoom?` | `number` | Highest zoom the buttons and Ctrl/Cmd+wheel reach; default 3. |
| `zoomStep?` | `number` | Zoom change per button press or wheel notch; default 0.1. |
| `controls?` | `ReactNode` | Extra buttons added after the built-in zoom controls. |
| `onBackgroundClick?` | `() => void` | Called on primary-button mouse down that starts a pan, even if the pointer then drags. |
| `offset?` | `{ x: number; y: number }` | Controlled pan in screen px; update it from `onOffsetChange` or the view will not stay panned. |
| `zoom?` | `number` | Controlled zoom factor (1 = 100%); update it from `onZoomChange`. |
| `onOffsetChange?` | `(o: { x: number; y: number }) => void` | Called with the new pan offset while dragging, wheel zooming or resetting. |
| `onZoomChange?` | `(z: number) => void` | Called with the new zoom factor from the buttons or Ctrl/Cmd+wheel. |
| `zoomOutLabel?` | `string` | Tooltip of the zoom-out button; default "Zoom out". |
| `resetViewLabel?` | `string` | Tooltip of the button showing the zoom percentage; default "Reset view". |
| `zoomInLabel?` | `string` | Tooltip of the zoom-in button; default "Zoom in". |

##### `Edge`

Variants (**default**): state: connected / **default** / highlighted / pending

Also accepts everything from `VariantProps<typeof edgeVariants>`, `Omit<SVGAttributes<SVGPathElement>, "d" \| "stroke" \| "fill" \| "from" \| "to">`.

| Prop | Type | Description |
|---|---|---|
| `from` | `{ x: number; y: number }` | Start point in the parent SVG's coordinates. |
| `to` | `{ x: number; y: number }` | End point in the parent SVG's coordinates. |
| `hitStrokeWidth?` | `number` | Width of the invisible stroke that catches pointer events. |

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
| `to` | `EdgeEnd` | End of the route: a point, or a shape `{ rect, anchor?, inset? }` to attach to. |
| `arrowhead?` | `ArrowheadProp` | `true` draws the default solid triangle; a shape name selects another terminator (`"open"`, `"circle"`, `"diamond"`, `"bar"`, `"crow"`, …). |
| `label?` | `string` | Text badge drawn on the line. |
| `labelPosition?` | `number` | Position along the actual rendered path (0–100), default 50 (midpoint). |
| `labelElevated?` | `boolean` | Toggles a subtle drop shadow on the label badge (default true). |
| `waypoints?` | `Point[]` | Points the route must pass through, in order, between `from` and `to`. |
| `obstacles?` | `ObstacleRect[]` | Rects an `orthogonal` route detours around. |
| `kind?` | `ConnectionKind` | Semantic edge type — see `KIND_STYLES`. |
| `offset?` | `number` | Perpendicular offset (px) applied to the whole route. |
| `progress?` | `number` | 0→1 draw-on progress (TODO.md D4's progress-in convention). |
| `className?` | `string` | Extra classes for the stroke. |

##### `ConnectionPath`

Renders one edge's path, arrowhead and label — everything a `<svg>` needs as children, but not the `<svg>` itself. `ConnectionLine` wraps this in its own full-size svg for standalone use; `ConnectionLayer` (a sibling component in `src/ui/connection-layer/`) renders many of these inside a single sha…

Variants (**default**): variant: **bezier** / orthogonal / stepped / straight; state: **connected** / default / highlighted / pending

Also accepts everything from `VariantProps<typeof connectionLineVariants>`.

| Prop | Type | Description |
|---|---|---|
| `from` | `EdgeEnd` | A bare `{x, y}` (the route starts exactly there), or an `AnchoredEnd` `{ rect, anchor?, inset? }` — a shape the edge attaches to. |
| `to` | `EdgeEnd` | End of the route: a point, or a shape `{ rect, anchor?, inset? }` to attach to. |
| `arrowhead?` | `ArrowheadProp` | `true` draws the default solid triangle; a shape name selects another terminator (`"open"`, `"circle"`, `"diamond"`, `"bar"`, `"crow"`, …). |
| `label?` | `string` | Text badge drawn on the line. |
| `labelPosition?` | `number` | Position along the actual rendered path (0–100), default 50 (midpoint). |
| `labelElevated?` | `boolean` | Toggles a subtle drop shadow on the label badge (default true). |
| `waypoints?` | `Point[]` | Points the route must pass through, in order, between `from` and `to`. |
| `obstacles?` | `ObstacleRect[]` | Rects an `orthogonal` route detours around. |
| `kind?` | `"async" \| "data" \| "error" \| "sync"` | Semantic edge type — see `KIND_STYLES`. |
| `offset?` | `number` | Perpendicular offset (px) applied to the whole route. |
| `progress?` | `number` | 0→1 draw-on progress (TODO.md D4's progress-in convention). |
| `className?` | `string` | Extra classes for the stroke. |

#### `Graph`

| Prop | Type | Description |
|---|---|---|
| `initialNodes` | `EditorNode[]` | Nodes on first render; later changes to this prop are ignored. |
| `initialEdges?` | `EditorEdge[]` | Edges on first render, default none; later changes are ignored. |
| `snapToGrid?` | `boolean` | Snap a dragged node to the grid when it is released; default false. |
| `className?` | `string` | Extra classes for the canvas. |
| `controls?` | `ReactNode` | Extra buttons added to the canvas zoom controls. |
| `zoomOutLabel?` | `string` | Tooltip of the zoom-out button; default "Zoom out". |
| `resetViewLabel?` | `string` | Tooltip of the button showing the zoom percentage; default "Reset view". |
| `zoomInLabel?` | `string` | Tooltip of the zoom-in button; default "Zoom in". |
| `onChange?` | `(state: { nodes: EditorNode[]; edges: EditorEdge[] }) => void` | Called with all nodes and edges on mount and after every change to them, drags included. |

#### `GraphGroup`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `VariantProps<typeof graphGroupVariants>`.

| Prop | Type | Description |
|---|---|---|
| `x` | `number` | Canvas-space position/size, same coordinate space as `GraphNode`'s `x`/`y`. |
| `y` | `number` | Top edge in canvas px, snapped to the 16px grid. |
| `width` | `number` | Width in px, snapped to the 16px grid. |
| `height` | `number` | Height in px, snapped to the 16px grid. |
| `label?` | `ReactNode` | Title chip of the region; no chip when omitted. |
| `icon?` | `ReactNode` | Icon shown before the label text. |
| `labelPlacement?` | `"top-left" \| "top-center" \| "top-right" \| "outside-top"` | Where the label chip sits relative to the region. "top-left" (default) is the usual choice for architecture diagrams ("VPC", "Cluster", …). "outside-top" floats the chip entirely above the box instead of inset, for when the group's own top-left corner needs to stay clear (e.g. a node is positioned … |
| `accentColor?` | `"primary" \| "success" \| "warning" \| "danger" \| "muted"` | Token colour of fill, border and label; default "muted". |

#### `GraphNode`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof graphNodeVariants>`.

| Prop | Type | Description |
|---|---|---|
| `x` | `number` | Left position in canvas px; not snapped to the grid. |
| `y` | `number` | Top position in canvas px; not snapped to the grid. |
| `header?` | `ReactNode` | Title content; without it no header bar is drawn. |
| `accent?` | `boolean` | Coloured bar on top of the header, in `accentColor`; default false, ignored on simple shapes. |
| `ports?` | `PortDef[]` | Free-floating connection dots, ignored when `rows` is given or on simple shapes. |
| `footer?` | `ReactNode` | Footer text; ignored on simple shapes. |
| `rows?` | `GraphNodeRow[]` | Body rows with optional side ports; they fix the node height to whole grid cells. |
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
| `label?` | `string` | Small muted text beside the port. |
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
| `series` | `BarChartSeries[]` | Data sets; each `data[i]` belongs to `categories[i]`. |
| `orientation?` | `"vertical" \| "horizontal"` | Bar direction, default "vertical"; ignored with `bare`. |
| `mode?` | `"grouped" \| "stacked"` | Only meaningful with 2+ series. |
| `title?` | `string` | Heading above the chart. |
| `subtitle?` | `string` | Muted line under the title. |
| `height?` | `number` | Chart height in px, axis labels included; with `bare` it defaults to filling the container. |
| `valueFormat?` | `(value: number) => string` | Formats axis ticks and shown values; default the locale number format. |
| `progress?` | `number` | 0→1 draw-on progress. |
| `focus?` | `string` | Category label to spotlight — every other category's bars dim to `opacity-muted`. |
| `bare?` | `boolean` | Only the bars and their category labels, for a small card: full-width columns that fill the container's height (at least 7rem, or `height`), a stub for zero, a tooltip per column. |
| `current?` | `string \| number` | The category to mark as the current one (semibold label): its index, or its label (the first match, so use the index when labels repeat). |
| `categoryLabels?` | `string[]` | `bare` only: a full name per category ("Tuesday" for "T"), for screen readers and the tooltip. |
| `emptyTitle?` | `string` | Heading shown when there is no data; default "No data". |
| `emptyDescription?` | `string` | Line under that heading; default "This chart has no series to display". |
| `className?` | `string` | Extra classes for the chart's root. |

#### `CalendarHeatmap`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `values` | `CalendarHeatmapEntries` | Value per day, keyed "YYYY-MM-DD" — a record or `[date, value][]` (repeated dates add up). |
| `end?` | `string \| Date` | Last day shown: "YYYY-MM-DD" or a `Date` (read in the viewer's local calendar). |
| `weeks?` | `number` | Columns (Monday/Sunday-based weeks), the last one containing `end`. |
| `weekStart?` | `WeekStart` | First day of each column: "monday" (default) or "sunday". |
| `levels?` | `number \| ReadonlyArray<number>` | Colour steps INCLUDING the empty one (so 5 = empty + 4 steps of the primary colour at rising opacity). |
| `fluid?` | `boolean` | Square cells that fill the container's width instead of fixed cells that scroll. `weeks` becomes the MAXIMUM: as many of the most recent weeks as fit at `minCell` are shown (53 on a wide column, ~26 on a phone). |
| `minCell?` | `number` | Fluid mode only: the smallest cell edge, in rem, before older weeks are dropped. |
| `maxCell?` | `number` | Fluid mode only: the largest cell edge, in rem, so few weeks do not blow up into giant squares. |
| `weekdays?` | `WeekdayLabels` | Weekday names at the start of each row: "alternate" (default), "all", "none", or the weekdays to name (0 = Sunday). |
| `max?` | `number` | Value that maps to the strongest step. |
| `valueFormat?` | `(value: number) => string` | Formats the tooltip / accessible value. |
| `legend?` | `boolean` | Show the "Less ■■■■■ More" key. |
| `locale?` | `string` | BCP 47 tag for month / weekday / date names. |
| `lessLabel?` | `string` | Word at the low end of the legend; default "Less". |
| `moreLabel?` | `string` | Word at the high end of the legend; default "More". |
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
| `title?` | `string` | Heading above the chart, also its accessible name. |
| `subtitle?` | `string` | Muted line under the title. |
| `height?` | `number` | Total SVG height in px, INCLUDING the x-axis band (dataviz rule: a fixed height must include the axis band, never just the plot). |
| `xLabels?` | `string[]` | Category labels for the x-axis. |
| `currentX?` | `number` | Index of the x label to mark as the current one (semibold, `fg`). |
| `yTicks?` | `number[]` | Clean, already-rounded tick values for the y-axis (0 / 1,000 / 2,000…). |
| `yDomain?` | `[number, number]` | [min, max] the y-axis spans. |
| `formatYTick?` | `(value: number) => string` | Formats y-axis tick labels; default `String(value)`. |
| `yAxisWidth?` | `number` | Explicit left-band width (px), reserved regardless of `yTicks`. |
| `legend?` | `ChartFrameLegendItem[]` | Legend entries drawn under the chart; none when empty. |
| `loading?` | `boolean` | Show a pulsing placeholder instead of the plot; default false. |
| `empty?` | `boolean` | Show the empty state instead of the plot; default false. |
| `emptyTitle?` | `string` | Heading of the empty state; default "No data". |
| `emptyDescription?` | `string` | Supporting line of the empty state. |
| `children?` | `(ctx: ChartFrameRenderCtx) => ReactNode` | Optional because `loading` and `empty` short-circuit before the plot is ever rendered — a caller in either of those states has no marks to draw and was previously forced to pass a dummy render function to satisfy the type. |
| `tooltip?` | `ReactNode` | Tooltip content for the current hover target; ChartFrame owns positioning, the chart owns content and calls `onHover` from its marks. |
| `className?` | `string` | Extra classes for the chart's root. |

##### `ChartGhost`

Chart-shaped skeleton chrome for ChartFrame's `empty`/`loading` states and for the charts that don't route through ChartFrame (ScatterPlot).

| Prop | Type | Description |
|---|---|---|
| `plot` | `{ x: number; y: number; width: number; height: number }` | Same plot rect ChartFrame/each chart already computes for its real marks — the ghost draws inside it so empty/loading reads as "this chart, with no data" rather than a stray centered sentence. |
| `variant?` | `"bars" \| "dots"` | "bars" for column/row charts, "dots" for scatter — same gridline chrome, a mark shape that actually hints at the chart type. |
| `animate?` | `boolean` | Pulses via the same `animate-pulse` Skeleton already uses — true for a loading state, omitted/false for a static empty state. |
| `className?` | `string` | Extra classes for the placeholder's SVG group. |

#### `Funnel`

| Prop | Type | Description |
|---|---|---|
| `stages` | `FunnelStage[]` | Stages in order, first = the widest / entry stage. |
| `title?` | `string` | Heading above the chart, also its accessible name. |
| `subtitle?` | `string` | Muted line under the title. |
| `valueFormat?` | `(value: number) => string` | Formats stage values; default the locale number format. |
| `progress?` | `number` | 0→1 draw-on progress. |
| `emptyTitle?` | `string` | Heading shown when there is no data; default "No data". |
| `emptyDescription?` | `string` | Line under that heading; default "This funnel has no stages to display". |
| `className?` | `string` | Extra classes for the chart's root. |

#### `Gauge`

| Prop | Type | Description |
|---|---|---|
| `value` | `number` | Reading to show; clamped to `min`..`max`, also in the printed number. |
| `min?` | `number` | Start of the scale; default 0. |
| `max?` | `number` | End of the scale; default 100. |
| `bands?` | `GaugeThresholdBand[]` | Threshold bands, ascending by `upTo`. |
| `label?` | `string` | Caption under the value, also the gauge's accessible name. |
| `valueFormat?` | `(value: number) => string` | Formats the printed value; default the locale number format. |
| `size?` | `number` | Width of the gauge in px; the height is 0.7 of it. |
| `progress?` | `number` | 0→1 draw-on progress. |
| `className?` | `string` | Extra classes for the gauge's root. |

#### `Heatmap`

| Prop | Type | Description |
|---|---|---|
| `xLabels` | `string[]` | Column labels (e.g. hours, days). |
| `yLabels` | `string[]` | Row labels (e.g. days, services). |
| `values` | `number[][]` | Row-major values: `values[row][col]`. |
| `title?` | `string` | Heading above the grid. |
| `subtitle?` | `string` | Muted line under the title. |
| `valueFormat?` | `(value: number) => string` | Formats the hovered cell's value; default the locale number format. |
| `progress?` | `number` | 0→1 draw-on progress. |
| `emptyTitle?` | `string` | Heading shown when there is no data; default "No data". |
| `emptyDescription?` | `string` | Line under that heading; default "This heatmap has no cells to display". |
| `className?` | `string` | Extra classes for the chart's root. |

#### `Legend`

Also accepts everything from `Omit<HTMLAttributes<HTMLUListElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `items` | `LegendItem[]` | Legend entries; their labels must be unique. |
| `swatch?` | `"rect" \| "line" \| "dot"` | Swatch shape — "rect" for bar/area fills, "line" for line series, "dot" for point/scatter series. |
| `orientation?` | `"horizontal" \| "vertical"` | Direction of the entries; default "horizontal", overridden by `columns`. |
| `itemMaxWidth?` | `string` | Optional cap on each entry's label width (any CSS length, e.g. "8rem"). |
| `size?` | `"default" \| "compact"` | `default` = today's roomy legend. `compact` = a dense key for a small card: 8px swatch, 6px swatch-to-text gap, 16px between keys and 2px between wrapped lines. |
| `tone?` | `"default" \| "muted"` | Ink of the label. `default` = secondary-fg; `muted` = the muted token. |
| `valueTone?` | `"default" \| "muted"` | Ink of `item.value`. `default` = fg, medium, tabular; `muted` = muted, regular weight (reads as one run with the label). |
| `columns?` | `number` | Lay the entries out in this many equal columns (24px apart, rows 6px apart) instead of wrapping where the text ends: the label is cut with an ellipsis, the value sits at the column's end and never wraps, so nothing moves when a number gets longer. |

#### `LineChart`

| Prop | Type | Description |
|---|---|---|
| `categories` | `string[]` | X axis labels, one per data point. |
| `series` | `LineChartSeries[]` | Lines to draw; each `data[i]` belongs to `categories[i]`. |
| `area?` | `boolean` | Fill the area under each line at a light wash. |
| `showPoints?` | `boolean` | Show a marker dot at every data point. |
| `title?` | `string` | Heading above the chart. |
| `subtitle?` | `string` | Muted line under the title. |
| `height?` | `number` | Chart height in px, axis labels included. |
| `valueFormat?` | `(value: number) => string` | Formats axis ticks and tooltip values; default the locale number format. |
| `progress?` | `number` | 0→1 draw-on progress. |
| `focus?` | `string` | Category label to spotlight — every series' point marker at every other category dims to `opacity-muted` (the lines themselves, which span every category, stay at full opacity). |
| `emptyTitle?` | `string` | Heading shown when there is no data; default "No data". |
| `emptyDescription?` | `string` | Line under that heading; default "This chart has no series to display". |
| `className?` | `string` | Extra classes for the chart's root. |

#### `PieChart`

| Prop | Type | Description |
|---|---|---|
| `slices` | `PieChartSlice[]` | Parts of the whole, clockwise from 12 o'clock; a total of 0 shows the empty state. |
| `innerRadius?` | `number` | Donut hole radius as a fraction of the outer radius (0 = pie, default 0). |
| `centerLabel?` | `string` | Text shown at the center — only meaningful with `innerRadius > 0`. |
| `centerValue?` | `string` | Large text in the donut hole, shown only when `innerRadius` > 0. |
| `title?` | `string` | Heading above the chart, also its accessible name. |
| `size?` | `number` | Diameter of the chart box in px. |
| `progress?` | `number` | 0→1 draw-on progress. |
| `emptyTitle?` | `string` | Heading shown when there is no data; default "No data". |
| `emptyDescription?` | `string` | Line under that heading; default "This chart has no slices to display". |
| `className?` | `string` | Extra classes for the chart's root. |

#### `RangePlot`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `rows` | `RangePlotRow[]` | One labelled range per row; an empty list shows a "no ranges" message. |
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
| `valueWidth?` | `RangeWidth` | With `columns="fixed"`: width of the value column, a CSS length or `{ base, sm }`. |
| `columnGap?` | `"default" \| "sm"` | Gap between the label, plot and value columns: `default` 12px, `sm` 10px. |
| `labelSize?` | `"xs" \| "sm" \| "md"` | Text size of the label / value column: `xs` 12px, `sm` 13px, `md` 14px (default). |
| `valueSize?` | `"xs" \| "sm" \| "md"` | Text size of the value column: "xs", "sm" or "md"; default follows `labelSize`. |
| `labelTone?` | `"secondary" \| "fg" \| "muted"` | Label ink: `secondary` (default), `fg` or `muted`. |
| `fromLabel?` | `string` | Names of the two dots, shown as a key and used in the accessible text ("Median", "p95"). |
| `toLabel?` | `string` | Name of the range's end dot, shown in the key and read out. |
| `emptyTitle?` | `string` | Text shown without rows; default "No ranges to show.". |
| `label?` | `string` | Accessible name of the whole plot. |

#### `ScatterPlot`

| Prop | Type | Description |
|---|---|---|
| `series` | `ScatterSeries[]` | Point sets; each point has `x`, `y` and an optional `label`. |
| `trendLine?` | `boolean` | Draw a linear least-squares trend line through every point (all series pooled). |
| `title?` | `string` | Heading above the plot, also its accessible name. |
| `subtitle?` | `string` | Muted line under the title. |
| `height?` | `number` | Plot height in px; default 280. |
| `width?` | `number` | Plot width in px, default 480; it does not shrink with its container. |
| `xFormat?` | `(value: number) => string` | Formats x ticks and hovered x; default the locale number format. |
| `yFormat?` | `(value: number) => string` | Formats y ticks and hovered y; default the locale number format. |
| `loading?` | `boolean` | Show a pulsing placeholder instead of the points; default false. |
| `progress?` | `number` | 0→1 draw-on progress. |
| `emptyTitle?` | `string` | Heading shown when there is no data; default "No data". |
| `emptyDescription?` | `string` | Line under that heading; default "This chart has no points to display". |
| `className?` | `string` | Extra classes for the chart's root. |

#### `Sparkline`

| Prop | Type | Description |
|---|---|---|
| `data` | `number[]` | Plain numeric series — no axes, no categories (feeds StatCard's inline trend slot). |
| `token?` | `ChartColorToken` | Chart colour token of the line; default "chart-1". |
| `area?` | `boolean` | Fill under the line with a light wash; default false. |
| `width?` | `number` | SVG pixel width. |
| `height?` | `number` | SVG pixel height. |
| `progress?` | `number` | 0→1 draw-on progress. |
| `className?` | `string` | Extra classes for the `<svg>`. |

## data

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `CellType` | `my-you-eye` | — | Data Types, New data types, Numeric types, Column alignment, Translated words, Refused link |
| `CheckboxTree` | `my-you-eye` | — | Publish-style picker, Translated |
| `DataList` | `my-you-eye` | striped: **false** / true<br>justify: between / **start** | Density (normal vs compact), Striped, Label width, Alignment, Between, Stress, Scrolling |
| `DataTable` | `my-you-eye` | variant: **default** / striped<br>density: compact / **normal** | Default, Striped, Scrolling + sticky header, Alignment, Truncation, Row click & actions, Empty state, Sorting, Stress |
| `SortableList` | `my-you-eye` | — | Playlists, Whole-row drag, Clickable media rows, Rows move aside, Async save, Custom indicator, Disabled, Empty, Stress |
| `Table` | `my-you-eye` | variant: **default** / striped | Composition, Right to left, Variants, Density, Truncation & expand, Sticky header, Header attributes |
| `Timeline` | `my-you-eye` | — | Horizontal — single lane, Horizontal — lanes, Spans — events with a duration, Shared scale across lanes, Label placement, Density, Progress (playhead reveal), Vertical — single lane, Vertical — lanes |
| `TreeList` | `my-you-eye` | density: compact / **normal** | Vault browser, Translated headers |
| `TreeView` | `my-you-eye` | — | Density (normal vs compact), Tall values (elbow/chevron alignment), Depth-based expand, Controlled expand state, Leading icons (click a row, then use arrow keys), Messy nested payload (hover to trace depth guides), Controlled selection & tones, Inline rename, Drag to move, Long leaf value |

### data — props

#### `CellType`

| Prop | Type | Description |
|---|---|---|
| `type?` | `CellValueType` | How `value` is read and drawn; default "text". |
| `value?` | `unknown` | Raw value; `null` or `undefined` shows a dash whatever the type. |
| `badgeVariant?` | `BadgeProps["variant"]` | Colour of a "badge" cell; default "neutral". |
| `badgeStyle?` | `BadgeProps["tone"]` | Fill style of a "badge" cell; default "solid". |
| `statusVariant?` | `StatusDotProps["variant"]` | Dot colour of a "status" cell; default "neutral". |
| `statusPulse?` | `boolean` | Pulse the dot of a "status" cell. |
| `replacements?` | `UrlReplacement[]` | Patterns that change how "url" and "tree" values are displayed, not where links go. |
| `dateFormat?` | `Intl.DateTimeFormatOptions` | `Intl` options for "date-system" cells; default year, short month, day. |
| `compact?` | `boolean` | Denser form of "number", "currency" and "bytes" values, and a smaller "image" thumbnail. |
| `fractionDigits?` | `number` | Fraction digits (0-20). |
| `currency?` | `string` | ISO 4217 currency code for "currency" type (default "USD"). |
| `displayUnit?` | `string` | Force a byte unit (e.g. "GB"). |
| `codeLanguage?` | `string` | Highlight language for "code" type (e.g. "ts", "sql"). |
| `avatarSrc?` | `string` | Optional photo URL for "user" type — falls back to initials (Avatar's own fallback behavior) when omitted. |
| `labels?` | `CellTypeLabels` | Words to show and read in place of the English ones. |

#### `CheckboxTree`

Also accepts everything from `Omit<HTMLAttributes<HTMLUListElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `data` | `CheckboxTreeNode[]` | Root folders and files. |
| `checked` | `ReadonlySet<string>` | Ids of every currently-included FILE. |
| `onNodeToggle` | `(node: CheckboxTreeNode, nextChecked: boolean) => void` | Called with the toggled file or folder and its new state; add or remove the affected file ids in `checked`. |
| `expandLabel?` | `(name: string) => string` | Name of a closed folder's arrow button, given the folder name. |
| `collapseLabel?` | `(name: string) => string` | Name of an open folder's arrow button. |

#### `DataList`

Also accepts everything from `HTMLAttributes<HTMLDListElement>`, `VariantProps<typeof dataListVariants>`.

| Prop | Type | Description |
|---|---|---|
| `items` | `DataListItem[]` | Label and value pairs, one row each. |
| `replacements?` | `UrlReplacement[]` | Patterns that change how "url" and "tree" values are displayed, not where links go. |
| `cellLabels?` | `CellTypeLabels` | Words of the typed values, in place of the English ones (see CellType `labels`). |
| `variant?` | `"default" \| "compact"` | Deprecated row spacing alias; use `density`. |
| `density?` | `"normal" \| "compact"` | Row spacing; default "normal", wins over `variant`. |
| `justify?` | `"start" \| "between"` | "start" (default): a label column, values after it. "between": label at the start, value at the end in semibold tabular figures, lighter lines and no side padding; long text wraps. |
| `labelWidth?` | `"sm" \| "md" \| "lg"` | Label ("dt") column width. |

#### `DataTable`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof dataTableVariants>`.

| Prop | Type | Description |
|---|---|---|
| `columns` | `DataTableColumn[]` | Column definitions in display order. |
| `rows` | `Record<string, unknown>[]` | Row objects, each cell read by its column's `key`. |
| `stickyHeader?` | `boolean` | Keep the header at the top while the scroll container scrolls; default false. |
| `replacements?` | `UrlReplacement[]` | Patterns that change how "url" and "tree" cells are displayed, not where links go. |
| `layout?` | `"fixed" \| "auto"` | "fixed" locks columns to width hints/equal share (default). "auto" sizes columns to content and enables horizontal scroll — use for rows with divergent content widths (e.g. a type smoke test) where fixed columns would clip legitimate content. |
| `rowKey?` | `(row: Record<string, unknown>, index: number) => string \| number` | Stable React key for a row. |
| `onRowClick?` | `(row: Record<string, unknown>, e: React.MouseEvent<HTMLTableRowElement>) => void` | Row-level click (open-detail pattern). |
| `renderActions?` | `(row: Record<string, unknown>) => React.ReactNode` | Per-row action controls rendered in a trailing cell (#25) — icon buttons, menus. |
| `actionsHeader?` | `string` | Column header for the actions cell. |
| `actionsWidth?` | `string` | Width of the trailing actions column under layout="fixed" (any CSS width: "10%", "8rem"). |
| `emptyState?` | `ReactNode` | Rendered in place of rows when `rows` is empty. |
| `sort?` | `DataTableSort \| null` | The column and direction `rows` are sorted by. |
| `onSortChange?` | `(sort: DataTableSort) => void` | A sortable header was pressed: sort `rows` yourself and pass the new `sort` back. |
| `cellLabels?` | `CellTypeLabels` | Words of the typed cells, in place of the English ones (see CellType `labels`). |

#### `SortableList`

Also accepts everything from `Omit<HTMLAttributes<HTMLUListElement>, "children" \| "aria-label">`.

| Prop | Type | Description |
|---|---|---|
| `items` | `T[]` | Rows in their current order; controlled. |
| `getKey` | `(item: T) => string` | Returns a stable unique key for an item. |
| `renderItem` | `(item: T, state: SortableItemState) => ReactNode` | Draws one row. |
| `onReorder` | `(from: number, to: number) => unknown` | Called once per move: final indices for a pointer drag, intermediate ones for the keyboard. |
| `onSortStart?` | `(key: string, index: number) => void` | A drag (a handle press, or a row drag passing its threshold or hold) or a keyboard pick-up starts. |
| `getLabel?` | `(item: T) => string` | Handle names and announcements. |
| `label` | `string` | Accessible name of the list. |
| `disabled?` | `boolean` | Turn off pointer and keyboard reordering; default false. |
| `dragFrom?` | `"handle" \| "row"` | Where a pointer drag starts. "handle" (default): the `handleProps` element only. "row": anywhere on the row (mouse after a ~5px move, touch after a ~400ms hold; a quick swipe still scrolls). |
| `dropIndicator?` | `boolean` | Show where a pointer drag will land: an accent-colour insertion line at the drop point (updating as the pointer moves). |
| `empty?` | `ReactNode` | Rendered instead of the list when `items` is empty. |

##### `SortableHandle`

Ghost icon-sm Button with a grip icon; the drag/keyboard handle of a SortableList row.

Variants (**default**): shape: **default** / round

Also accepts everything from `Omit<ButtonProps, keyof SortableHandleProps \| "variant" \| "size" \| "children">`.

| Prop | Type | Description |
|---|---|---|
| `handleProps` | `SortableHandleProps` | The `handleProps` that `renderItem` receives for this row. |
| `style?` | `CSSProperties` | Merged over the handle's own style. |
| `icon?` | `ReactNode` | Leading icon. |
| `touch?` | `boolean` | 44px press area on touch for the small icon sizes (`icon-sm`, `icon-xs`), which have none; the look stays. |
| `loading?` | `boolean` | Show a spinner over the hidden content and disable the button; default false. |
| `pressed?` | `boolean` | Makes the button an independent on/off toggle. |
| `onPressedChange?` | `(pressed: boolean) => void` | Called after `onClick` (unless it called `preventDefault`) with the next pressed value. |
| `pressedVariant?` | `"primary" \| "secondary" \| "ghost" \| "ghost-soft" \| "ghost-danger" \| "dashed" \| "dashed-row" \| "danger"` | Variant used while pressed. |
| `iconPlacement?` | `"inline" \| "edge"` | Where the leading `icon` goes. "inline" (default): icon and label are centred together. "edge": the icon is pinned to the start padding edge and the label is centred on the whole button, so equal-width buttons share one label centre line. |
| `blur?` | `boolean` | Set `false` to drop the backdrop blur primary, secondary and danger draw at rest, for use on glass or tinted surfaces where the blur shows as a dark square. |
| `indicator?` | `boolean \| NonNullable<StatusDotProps["variant"]> \| ReactNode` | A corner mark for icon buttons ("something is here": unread items, an update): `true` is an `xs` `info` (primary) StatusDot, a StatusDot variant name picks its tone, any other node is placed as given. |
| `progress?` | `number` | How far an action is, 0 to 100 (clamped), drawn in the button's own ground from the start edge: on `primary` and `danger` the part not done is shaded away from the label colour, so it stays readable (`--button-progress-rest`, `--button-progress-cover`); on `secondary` and the quiet variants the don… |
| `reserveLabels?` | `readonly ReactNode[]` | The other labels this button will show ("Saving 100%", "Saved"): its width is the widest one's from the start. |

#### `Table`

Also accepts everything from `HTMLAttributes<HTMLTableElement>`, `VariantProps<typeof tableVariants>`.

##### `TableBody`

Also accepts everything from `HTMLAttributes<HTMLTableSectionElement>`.

##### `TableCell`

Variants (**default**): density: compact / **normal**; align: center / end / left / right / **start**

Also accepts everything from `Omit<TdHTMLAttributes<HTMLTableCellElement>, "align">`, `VariantProps<typeof cellVariants>`.

##### `TableHead`

Variants (**default**): density: compact / **normal**; align: center / end / left / right / **start**

Also accepts everything from `Omit<ThHTMLAttributes<HTMLTableCellElement>, "align">`, `VariantProps<typeof headVariants>`.

##### `TableHeader`

Also accepts everything from `HTMLAttributes<HTMLTableSectionElement>`.

| Prop | Type | Description |
|---|---|---|
| `sticky?` | `boolean` | Keep the header at the top of the scroll container; default false. |

##### `TableRow`

Also accepts everything from `HTMLAttributes<HTMLTableRowElement>`.

#### `Timeline`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `events` | `TimelineEvent[]` | Events placed by `at`, optionally spanning to `until`, grouped by `lane`. |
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
| `columns` | `TreeListColumn[]` | Value columns after the name column. |
| `nodes` | `TreeListNode[]` | Root rows; each may have `children`. |
| `defaultExpandedDepth?` | `number` | Levels open on first render when uncontrolled; default 1. |
| `expandedIds?` | `Set<string>` | Controlled set of open rows; update it from `onExpandedChange`. |
| `onExpandedChange?` | `(id: string) => void` | Called with the id of the row whose arrow was toggled, not the new set. |
| `selectedId?` | `string` | Id of the highlighted row; controlled only. |
| `onSelect?` | `(node: TreeListNode) => void` | Called with the node of the row the user picks. |
| `stickyHeader?` | `boolean` | Keep the header at the top while the scroll container scrolls; default false. |
| `replacements?` | `UrlReplacement[]` | Patterns that change how "url" and "tree" cells are displayed, not where links go. |
| `nameHeader?` | `string` | Header of the first (tree) column. |
| `cellLabels?` | `CellTypeLabels` | Words of the typed cells, in place of the English ones (see CellType `labels`). |

#### `TreeView`

| Prop | Type | Description |
|---|---|---|
| `data` | `TreeNode[]` | Root nodes; each may have `children`. |
| `indent?` | `IndentSize \| number` | "sm" \| "md" \| "lg", mapped to --grid-unit multiples (12 / 16 / 24px). |
| `variant?` | `"default" \| "condensed"` | Deprecated row spacing alias; use `density`. |
| `density?` | `"normal" \| "compact"` | Row spacing; default "normal", wins over `variant`. |
| `defaultExpandedDepth?` | `number` | Levels open on first render when uncontrolled; default 1. |
| `expandedKeys?` | `Set<string>` | Controlled set of open node ids; update it from `onToggle`. |
| `onToggle?` | `(id: string) => void` | Called with the id of the folder being opened or closed. |
| `replacements?` | `UrlReplacement[]` | Patterns that change how "url" and "tree" values are displayed, not where links go. |
| `cellLabels?` | `CellTypeLabels` | Words of the typed row values, in place of the English ones (see CellType `labels`). |
| `renameLabel?` | `(label: string) => string` | Accessible name of the rename input, given the current label; default "Rename {label}". |
| `className?` | `string` | Merged onto the root `<ul>`. |
| `selectedId?` | `string` | Controlled selection, decoupled from internal keyboard-focus state. aria-selected reports this; focus stays internal. |
| `onSelect?` | `(node: TreeNode) => void` | Called with the node the user clicks or activates by keyboard. |
| `renamingId?` | `string \| null` | Render this row's label as an inline Input; commit on Enter/blur, cancel on Escape. |
| `onRenameCommit?` | `(node: TreeNode, newName: string) => void` | On Enter or blur with a new non-empty name, trimmed; otherwise `onRenameCancel` runs instead. |
| `onRenameCancel?` | `() => void` | Called on Escape, or a commit with an empty or unchanged name; clear `renamingId` yourself. |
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
| `color?` | `string` | Name of the CSS variable painted as ground, e.g. "--color-surface" (the default), not a colour value. |
| `texture?` | `TextureName` | "theme" (default) follows the active theme; a named texture is drawn regardless of theme. |
| `strength?` | `TextureStrength` | Texture preset, default "medium"; with `texture="theme"` it changes the grain, not the opacity. |
| `layer?` | `TextureLayer` | Depth tier: "page" (default) is coarsest, "surface" medium, "foreground" finest and faintest. |

##### `TexturedSurface.ParamTable`

| Prop | Type | Description |
|---|---|---|
| `texture?` | `TextureName` | Texture whose 3×3 layer by strength swatches are shown; default "paper-grain". |

## display

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `ActionBar` | `my-you-eye` | position: static / **sticky**<br>variant: **elevated** / flat | In a scrolling container, With progress, With offset, In flow, Flat, Stress |
| `Avatar` | `my-you-eye` | size: lg / **md** / sm | Sizes, Fallback variants, With image, With ring, With status dot, Stress |
| `Badge` | `my-you-eye` | variant: danger / **neutral** / primary / success / warning<br>tone: soft / **solid**<br>size: control / count / **md** / sm | Variants (solid), Variants (soft), Sizes, Control height, Counts, Corner count, Long label, Removable, removeIcon and removeHover, removeHover strength, ringTone, Stress |
| `Card` | `my-you-eye` | variant: **default** / elevated / outlined | Variants, Content only, With footer actions, Size |
| `CodeBlock` | `my-you-eye` | variant: **default** / elevated<br>size: inherit / sm / **xs** | Bare (no header, no language), Language-only (badge overlay, no header bar), With header + language, Elevated, Line numbers, No wrap (horizontal scroll), Syntax highlighting (TS), Line highlights, Line highlights (implicit gutter), Multi-color highlights, Substring highlights, Substring highlights on a long line (wrap forced off), Merged highlights, Focus range (dims everything outside it), Bare (embedded in another surface), Syntax highlighting (CSS / HTML / SQL / YAML / Python), Syntax highlighting (TOML / INI / env / Bash), Sizes, Stress, Pre-tokenised lines, Extending the built-in tokenizer |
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
| `MediaRow` | `my-you-eye` | size: **md** / sm<br>active: **false** / true<br>interactive: **false** / true<br>selected: **false** / true | Track list, Active & playing, Title only, Subtitle leading, Static rows, Circle covers, Title suffix, Title lead, Disabled, Selection mode, Selection states, Selection: border and large tick, tickAlign="end" and tickRestTone="border", Muted, Stress |
| `ScrollArea` | `my-you-eye` | orientation: **both** / horizontal / vertical | Vertical scroll, Horizontal scroll, Both axes, Rounded corners (radius on ScrollArea itself, not a wrapper), Edge fade, Card row |
| `Separator` | `my-you-eye` | orientation: **horizontal** / vertical | Horizontal, Vertical, Border tiers |
| `StatusButton` | `my-you-eye` | shape: **default** / round | Details, Extra content, State only, Stress |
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
| `src?` | `string` | Image URL; the fallback shows while it loads or if it fails. |
| `alt?` | `string` | Alt text of the image. |
| `fallback` | `string` | Shown without an image; only its first two characters, upper-cased. |
| `asChild?` | `boolean \| undefined` | — |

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

##### `CardContent`

Variants (**default**): size: lg / **md** / sm

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof cardContentVariants>`.

##### `CardFooter`

Variants (**default**): size: lg / **md** / sm

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof cardFooterVariants>`.

##### `CardHeader`

Variants (**default**): size: lg / **md** / sm

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof cardHeaderVariants>`.

##### `CardTitle`

Also accepts everything from `HTMLAttributes<HTMLHeadingElement>`.

#### `CodeBlock`

Also accepts everything from `HTMLAttributes<HTMLPreElement>`, `VariantProps<typeof codeBlockVariants>`.

| Prop | Type | Description |
|---|---|---|
| `code` | `string` | Source text shown and copied by the copy button. |
| `language?` | `string` | Language badge text and highlighter choice (with `highlight`). |
| `header?` | `string` | Title in the header bar, typically a file name; the bar also appears when only `language` is set. |
| `wrap?` | `boolean` | Wrap long lines (default true); forced off when `highlightRanges` is used. |
| `showLineNumbers?` | `boolean` | Show the line-number gutter; default false, implied by `highlightLines`. |
| `highlight?` | `boolean` | Enable syntax highlighting via the built-in tokenizer — see `tokenizeCode` for the full built-in language set (JS/TS, JSON, shell, CSS, HTML, Python, YAML, SQL, TOML, ini and env files, with aliases). |
| `highlightLines?` | `number[]` | 1-indexed line numbers to highlight. |
| `highlightColor?` | `CodeBlockHighlightGroup["color"]` | Color for highlightLines (default "primary"). |
| `highlightGroups?` | `CodeBlockHighlightGroup[]` | Multi-color highlight groups. |
| `highlightRanges?` | `HighlightRangeDef[]` | Substring-level highlight ranges (0-indexed char positions within each line). |
| `focusRange?` | `[number, number]` | 1-based line numbers outside this `[start, end]` range get a reduced opacity (the `opacity-focus-dim` token) instead of full contrast — the "focus on this range, dim the rest" treatment a code walkthrough needs. |
| `lineId?` | `(lineNumber: number) => string` | Assigns an `id` to each rendered line's row element, keyed by its 1-based line number. |
| `bare?` | `boolean` | Strips the persistent header bar (filename/language badge) and the block's own opaque background/border, leaving only a hover-revealed copy button in the corner. |
| `tokens?` | `readonly HighlightedLine[]` | Pre-tokenised lines, bypassing the built-in tokenizer entirely — the escape hatch for a language outside `tokenizeCode`'s built-in set (an external Lezer/CM6 parser, for example). |
| `labels?` | `CodeBlockLabels` | Words of the copy button, in place of the English ones. |

##### `CodeHeaderBar`

| Prop | Type | Description |
|---|---|---|
| `header?` | `string` | Filename or caption at the start of the bar. |
| `language?` | `string` | Language id, rendered as a badge after the caption. |
| `trailing?` | `ReactNode` | Trailing slot at the end of the bar (CodeBlock puts its copy button here). |

##### `LanguageBadge`

The uppercase language pill. `floating` is the no-header placement, where it sits over the code rather than in a bar.

| Prop | Type | Description |
|---|---|---|
| `language` | `string` | Language name shown in the badge. |
| `floating?` | `boolean` | Position the badge absolutely in the corner, ignoring pointer events; default in-flow. |

#### `Collapsible`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "title" \| "children">`.

| Prop | Type | Description |
|---|---|---|
| `title` | `ReactNode` | Header content (the whole header is the toggle button). |
| `children` | `ReactNode` | Always mounted; inert while closed, so typed state survives a close/reopen. |
| `open?` | `boolean` | Controlled open state. |
| `defaultOpen?` | `boolean` | Initial open state when uncontrolled; default false. |
| `onOpenChange?` | `(open: boolean) => void` | Called with the requested state when the header is pressed. |
| `disabled?` | `boolean` | Disable the header button so it cannot be toggled; default false. |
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
| `children` | `ReactNode` | Content shown inside the frame. |

#### `DiffBlock`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof diffBlockVariants>`.

| Prop | Type | Description |
|---|---|---|
| `lines` | `DiffLine[]` | Diff lines in order, each typed as added, removed or context. |
| `language?` | `string` | Badge in the header bar and highlighter choice (with `highlight`); the badge needs `header`. |
| `header?` | `string` | Title bar text, typically a file name; no bar without it. |
| `mode?` | `"unified" \| "split"` | "unified" (default): single column with +/- markers. "split": two-column side-by-side. |
| `highlight?` | `boolean` | Syntax-highlight line content via CodeBlock's built-in tokenizer — see `tokenizeCode` for the built-in language set (JS/TS, JSON, shell, CSS, HTML, Python, YAML, SQL, TOML, ini and env files, with aliases). |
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
| `icon?` | `ReactNode` | Muted icon above the title. |
| `title` | `string` | Heading of the empty state; this replaces the native hover `title` attribute. |
| `description?` | `string` | Supporting text under the title. |
| `action?` | `ReactNode` | Button or link placed under the text. |

#### `FileIcon`

Also accepts everything from `Omit<HTMLAttributes<HTMLSpanElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `name?` | `string` | Basename handed to the resolver (e.g. "notes.md", "guides"). |
| `folder?` | `boolean` | True renders as a folder (open/closed states); false as a file. |
| `open?` | `boolean` | Folder expanded state; meaningful when `folder` is true. |
| `size?` | `number` | Square icon size in px (default 16). |
| `resolve?` | `FileIconResolver` | Returns your own icon for a name; return nothing to keep the built-in one. |

#### `Image`

Also accepts everything from `ImgHTMLAttributes<HTMLImageElement>`, `VariantProps<typeof imageVariants>`.

| Prop | Type | Description |
|---|---|---|
| `caption?` | `string` | Text under the picture; wraps the image in a `<figure>`. |
| `fallback?` | `ReactNode` | Shown in place of the image when `src` is empty or the image fails to load. |
| `onFallback?` | `() => void` | Called when the fallback is shown because the image failed to load (not for an empty `src`). |
| `previewSrc?` | `string` | A smaller version of the same picture (usually already cached, e.g. a list thumbnail). |

#### `Kbd`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

#### `Markdown`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `content` | `string` | Markdown source text to render. |
| `size?` | `"sm" \| "md" \| "inherit"` | Text size. `"sm"` (default) is the compact panel size; `"md"` is for reading a page (`text-base` body, headings stepping above it); `"inherit"` follows the container's font size. |
| `images?` | `boolean` | Load pictures (`![alt](src)`; http, https and relative sources only). |
| `headingIds?` | `boolean \| string` | Give every heading an `id` from its text (`#install`), repeats numbered. |
| `codeLabels?` | `CodeBlockLabels` | Words of the copy button on code fences, in place of the English ones. |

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
| `title` | `string` | Name under the cover, truncated to one line. |
| `titleSuffix?` | `string` | Secondary part of the title, drawn after it in the subtitle style; one shared truncation. |
| `titleLead?` | `ReactNode` | A small decorative mark before the title; same slot as `MediaRow.titleLead` (1cap tall, on the baseline, 0.3em before the name, never cut). |
| `titleLeadLabel?` | `string` | What `titleLead` means, in words: screen-reader text read after the title and suffix. |
| `subtitle?` | `string` | Muted second line, truncated. |
| `cover?` | `string \| null` | Cover image URL; `fallbackIcon` shows when empty or failing. |
| `fallbackIcon?` | `ReactNode` | Shown when there is no cover or it fails to load. |
| `shape?` | `"square" \| "circle"` | Cover shape; default "square". |
| `overlayAction?` | `ReactNode` | Action over the cover (e.g. |
| `coverBadge?` | `ReactNode` | Always-visible marker on the cover (a count, "New", a duration). |
| `coverBadgePlacement?` | `"inset" \| "edge" \| "tab" \| "scrim"` | Where `coverBadge` sits. |
| `reserveBadge?` | `boolean` | Keeps the room a hanging `coverBadge` takes on a card that has none, so names line up in a row that mixes both. |
| `align?` | `"start" \| "center"` | Alignment of title and subtitle under the cover. |
| `disabled?` | `boolean` | Unavailable item: cover and text are dimmed (the library's disabled opacity), no hover fill, `aria-disabled="true"` on the select button; `overlayAction` and `coverBadge` stay at full strength. `onSelect` STILL fires so the app can say why. |
| `selectable?` | `boolean` | Selection mode, part 1: a checkbox on the cover (top-start) on hover / focus starts selecting; not drawn on touch (long-press via `useRowSelection`). |
| `selecting?` | `boolean` | Selection mode, part 2: the grid is selecting. |
| `selected?` | `boolean` | Picked: tinted (distinct from `active`), filled tick, `aria-checked`. |
| `onSelectedChange?` | `(selected: boolean, event: MouseEvent<HTMLElement>) => void` | Called with the new state from the cover checkbox, or a card click while `selecting`. |
| `selectLabel?` | `string` | Accessible name of the cover checkbox. |
| `onSelect?` | `() => void` | Without it the card is static (no button). |
| `selectedBorder?` | `boolean` | A picked item keeps the primary border as well as the tint. |
| `tickSize?` | `"md" \| "lg"` | Size of the selecting tick: `md` 20px with a 1px border (default), `lg` 24px with a 2px border. |
| `tickShape?` | `"square" \| "round"` | Shape of both marks: the cover checkbox that starts selecting and the tick while selecting. |
| `tickRestTone?` | `"muted" \| "border"` | Border of an unpicked tick: `muted` (default) or `border` (the divider / input border token). |

#### `MediaGrid`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `children?` | `ReactNode` | The cards; with none, `empty` is shown instead. |
| `empty?` | `ReactNode` | Shown instead of the grid when there are no children. |
| `minCardWidth?` | `string` | Minimum card width (CSS length). |

#### `MediaRow`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "title" \| "onSelect">`, `Pick<VariantProps<typeof mediaRowVariants>, "size">`, `SelectionLook`, `RowSelectionLook`.

| Prop | Type | Description |
|---|---|---|
| `title` | `string` | Main line of the row, truncated. |
| `titleSuffix?` | `string` | A part that belongs to the title but reads secondary (movement, version, featured artist), drawn after it on the same line in the subtitle style. |
| `titleLead?` | `ReactNode` | A small decorative mark before the title (pinned, favourite, new, live): 1cap tall, standing on the baseline, 0.3em before the name. |
| `titleLeadLabel?` | `string` | What `titleLead` means, in words ("Pinned"): screen-reader text read after the title and suffix. |
| `subtitle?` | `string` | Muted second line, truncated. |
| `subtitleLeading?` | `ReactNode` | Inline mark before the subtitle text (a status ring, an "explicit" glyph, a verified badge), vertically centred on it. |
| `cover?` | `string \| null` | Cover image URL; `fallbackIcon` shows when empty or failing. |
| `fallbackIcon?` | `ReactNode` | Shown when there is no cover or it fails to load. |
| `coverShape?` | `"square" \| "circle"` | Cover shape; default "square". |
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
| `selectedBorder?` | `boolean` | A picked item keeps the primary border as well as the tint. |
| `tickSize?` | `"md" \| "lg"` | Size of the selecting tick: `md` 20px with a 1px border (default), `lg` 24px with a 2px border. |
| `tickShape?` | `"square" \| "round"` | Shape of both marks: the cover checkbox that starts selecting and the tick while selecting. |
| `tickRestTone?` | `"muted" \| "border"` | Border of an unpicked tick: `muted` (default) or `border` (the divider / input border token). |
| `tickAlign?` | `"content" \| "end"` | Where the selecting tick sits. `content` (default): centred in a box as wide as the end content it replaced. `end`: the row's last item, flush with the end padding plus an 8px margin, so it is at the same edge on every row whatever it replaced (MediaRow; a MediaCard's tick is always at its corner). |

#### `ScrollArea`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof scrollAreaVariants>`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Scrollable content. |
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
| `defaultOpen?` | `boolean` | Initial popover state when uncontrolled; default false. |
| `onOpenChange?` | `(open: boolean) => void` | Called when the popover asks to open or close. |
| `align?` | `PopoverContentProps["align"]` | Popover alignment against the button. |
| `side?` | `PopoverContentProps["side"]` | Side of the button the popover opens on. |
| `popupClassName?` | `string` | Classes for the popover panel (18rem wide by default). |
| `size?` | `"sm" \| "md" \| "compact" \| "row" \| "lg" \| "icon-sm" \| "icon-xs" \| "xs" \| "icon" \| "icon-lg"` | Text sizes are `compact`, `sm`, `row`, `md` (default) and `lg`; icon-only sizes are `icon-xs` (20px; `xs` is a deprecated alias of `icon-xs`, for a text use `compact`), `icon-sm`, `icon` and `icon-lg`. |
| `icon?` | `ReactNode` | Leading icon. |
| `touch?` | `boolean` | 44px press area on touch for the small icon sizes (`icon-sm`, `icon-xs`), which have none; the look stays. |
| `loading?` | `boolean` | Show a spinner over the hidden content and disable the button; default false. |
| `blur?` | `boolean` | Set `false` to drop the backdrop blur primary, secondary and danger draw at rest, for use on glass or tinted surfaces where the blur shows as a dark square. |
| `indicator?` | `boolean \| NonNullable<StatusDotProps["variant"]> \| ReactNode` | A corner mark for icon buttons ("something is here": unread items, an update): `true` is an `xs` `info` (primary) StatusDot, a StatusDot variant name picks its tone, any other node is placed as given. |
| `progress?` | `number` | How far an action is, 0 to 100 (clamped), drawn in the button's own ground from the start edge: on `primary` and `danger` the part not done is shaded away from the label colour, so it stays readable (`--button-progress-rest`, `--button-progress-cover`); on `secondary` and the quiet variants the don… |

#### `StatusDot`

Also accepts everything from `HTMLAttributes<HTMLSpanElement>`, `VariantProps<typeof statusDotVariants>`.

| Prop | Type | Description |
|---|---|---|
| `pulse?` | `boolean` | Animate the dot with a pulse; default false. |

#### `Steps`

Also accepts everything from `Omit<OlHTMLAttributes<HTMLOListElement>, "reversed" \| "type">`.

| Prop | Type | Description |
|---|---|---|
| `start?` | `number` | Number of the first step. |
| `children?` | `ReactNode` | The `Step`s. |

##### `Step`

Also accepts everything from `Omit<LiHTMLAttributes<HTMLLIElement>, "title">`.

| Prop | Type | Description |
|---|---|---|
| `title` | `ReactNode` | What to do. |
| `titleAs?` | `"div" \| "h2" \| "h3" \| "h4"` | Element of the title, so it can join the page's heading outline. |
| `children?` | `ReactNode` | Anything that belongs to the step: text, code, pictures. |

#### `Terminal`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof terminalVariants>`.

| Prop | Type | Description |
|---|---|---|
| `entries` | `TerminalEntry[]` | Commands and their output, in order. |
| `prompt?` | `TerminalPromptGlyph` | Prompt glyph before each command. |
| `cwd?` | `string` | Working directory shown in the prompt chrome (and the title bar, if no `title` is given). |
| `user?` | `string` | Username shown before an "@host" segment in the prompt chrome. |
| `host?` | `string` | Hostname shown after "user@" in the prompt chrome. |
| `title?` | `string` | Caption for an optional window-style title bar above the entries. |
| `rows?` | `number` | Fixed visible height, expressed as a whole number of text lines (owner feedback: "I want to see a constant height terminal that does not change or move, and the content gets added within it ... like a scrolling action"). |

#### `Thread`

Also accepts everything from `OlHTMLAttributes<HTMLOListElement>`, `VariantProps<typeof threadVariants>`.

##### `ThreadStop`

One stop of a `Thread`.

Also accepts everything from `Omit<LiHTMLAttributes<HTMLLIElement>, "title">`.

| Prop | Type | Description |
|---|---|---|
| `label` | `ReactNode` | The stop's title, rendered next to the marker. |
| `meta?` | `ReactNode` | Secondary text (e.g. a date range) after the label; wraps under it when narrow. |
| `headingLevel?` | `2 \| 3 \| 4 \| 5 \| 6` | Renders the label as this heading level instead of plain text. |
| `current?` | `boolean` | Fills the marker and sets `aria-current="step"`. |
| `children?` | `ReactNode` | Body shown below the label. |

#### `VirtualList`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `items` | `readonly T[]` | The whole list; only the visible slice is rendered. |
| `rowHeight` | `number` | Required, never inferred: fixed-height virtualization needs no measurement pass, and the caller reads the value off its own layout tokens so it cannot drift from the real row height. |
| `overscan?` | `number` | Extra rows rendered above and below the visible ones; default 8. |
| `renderRow` | `(item: T, index: number) => ReactNode` | Draws one row, given the item and its index in `items`. |
| `getKey` | `(item: T, index: number) => string` | Returns a stable unique key for an item. |
| `className?` | `string` | Extra classes for the scroll container. |
| `style?` | `CSSProperties` | Style of the scroll container; give it a height here or by class. |

## feedback

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `Alert` | `my-you-eye` | variant: danger / **info** / note / success / tip / warning<br>size: lg / **md** / sm / xl | Variants, With title, With icon, Size, Note & tip, Accent, Presentation size (xl), Stress |
| `LevelMeter` | `my-you-eye` | size: **md** / sm | Live, Sizes and tones, Faint rest, soft live, Rest and heights, Linear bins, Linear response, 4px bars, Analyser arrives late, Bar radius and gap, At rest, Stress |
| `Meter` | `my-you-eye` | size: **md** / sm / xs<br>shape: **round** / square | With remainder, Whole = sum of parts, Round segments, Square segments in a pill track, Single pill fill, Sizes, Custom heights, Square segments, Primary and muted tones, Status tones, Legend columns, Tones and value format, Empty, Stress |
| `Progress` | `my-you-eye` | variant: danger / **default** / success / warning<br>rounded: false / **true**<br>size: **md** / sm / xs | Variants, No label, Sizes, Segments, Flush on a card edge, Stress |
| `ProgressRing` | `my-you-eye` | thickness: **regular** / thin<br>size: lg / md / sm / **xs**<br>variant: danger / **default** / muted / success / warning | Values, Sizes, Large with text, Variants, Halo around a control, Thin vs regular, In a list row, Stress |
| `Skeleton` | `my-you-eye` | shape: circle / rect / **text** | Shapes |
| `Spinner` | `my-you-eye` | size: lg / **md** / sm | Sizes, Translated |
| `Toast` | `my-you-eye` | — | Placement, Limit and duration, Offset, Pill, Stress, Trigger toasts |

### feedback — props

#### `Alert`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof alertVariants>`.

| Prop | Type | Description |
|---|---|---|
| `title?` | `string` | Bold heading above the body; this replaces the native hover `title` attribute. |
| `icon?` | `ReactNode` | Leading icon before the text; none by default. |
| `accent?` | `AlertAccent` | The look, for any variant. "stripe": a card with a 4px line in the variant's colour. "icon": an even border, only the icon coloured. "tint": a light ground and border in the variant's colour. "none": no box or padding, icon and text only, for a note in running text (pass `role="note"` if it should … |

#### `LevelMeter`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `VariantProps<typeof levelMeterVariants>`.

| Prop | Type | Description |
|---|---|---|
| `tone?` | `LevelMeterTone` | Token colour of the bars; default "primary". |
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
| `items` | `MeterItem[]` | Segments of the bar, drawn in order. |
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
| `emptyTitle?` | `string` | Read out when every part is zero; default "No data". |
| `label?` | `string` | Accessible name of the meter (what is being measured). |

#### `Progress`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `Pick<VariantProps<typeof barVariants>, "variant">`, `VariantProps<typeof trackVariants>`.

| Prop | Type | Description |
|---|---|---|
| `value?` | `number` | Fill percentage 0-100. |
| `segments?` | `ProgressSegment[]` | Equal-share cells in one track, each filled to its own percentage. `aria-valuenow` is the rounded mean. |
| `label?` | `string` | Text above the bar; when the label row is hidden it is the bar's accessible name. |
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
| `width?` | `string` | CSS width, such as "8rem" or "100%". |
| `height?` | `string` | CSS height, such as "1rem". |

#### `Spinner`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof spinnerVariants>`.

| Prop | Type | Description |
|---|---|---|
| `label?` | `string` | What is read aloud. |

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
| `children?` | `ReactNode` | Content the Toaster wraps; toasts can be raised from inside it with `useToast`. |

##### `Toaster`

| Prop | Type | Description |
|---|---|---|
| `placement?` | `"bottom-center" \| "bottom-left" \| "bottom-right" \| "top-center" \| "top-left" \| "top-right"` | Where the toast stack sits from `sm` up. |
| `mobilePlacement?` | `"bottom-center" \| "bottom-left" \| "bottom-right" \| "top-center" \| "top-left" \| "top-right"` | Where the stack sits below the `sm` breakpoint. |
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
| `children?` | `ReactNode` | Content the Toaster wraps; toasts can be raised from inside it with `useToast`. |

## inputs

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `AutocompleteInput` | `my-you-eye` | variant: bare / **default** / filled<br>invalid: true | Basic, Dense row, Inset label, In a Dialog, In a Popover, Stress |
| `Button` | `my-you-eye` | variant: danger / dashed / dashed-row / ghost / ghost-danger / ghost-soft / **primary** / secondary<br>size: compact / icon / icon-lg / icon-sm / icon-xs / lg / **md** / row / sm / xs<br>shape: **default** / round | Variants, Ghost danger, Dashed, Add row, Sizes, Icon at edge, Edge icon, tight widths, Stress, Icon-only tiers, Round transport, indicator, Icon-only (compact), Icon sizing, Touch target, touch, Outline focus, On a tinted surface, blur={false}, Toggle (pressed), progress, reserveLabels, Disabled & loading |
| `ButtonGroup` | `my-you-eye` | size: 36 / **md** / sm<br>variant: **default** / tint<br>outline: group / **items** | Icon actions, Text items, On a tinted surface, size="36", variant="tint" with corner count, outline="group", Stable width, Stress |
| `Checkbox` | `my-you-eye` | size: **md** / sm<br>shape: round / **square** | Sizes, Shape round, Some selected, With label, Stress, States |
| `ColorField` | `my-you-eye` | — | Accent color, Translated names |
| `Combobox` | `my-you-eye` | — | Basic, Sizes and invalid, Groups, Groups with actions, Boxed search, plain selection, trigger width, Compact picker, List height available, In a Dialog, Fit to longest option, Little room and scrolling, Stress, Uncontrolled, Touch focus and align, Disabled |
| `FieldTrigger` | `my-you-eye` | size: **md** / sm<br>invalid: true | Next to a Select, Sizes and states, Fit to longest value, Stress |
| `FileDrop` | `my-you-eye` | state: **default** / dragging / error / success<br>size: lg / **md** / sm | Default, Sizes, States, Disabled, Single image only, Custom strings, Translated errors, Audio by extension, Busy, Controlled state, Stress |
| `Input` | `my-you-eye` | variant: bare / **default** / filled<br>size: **md** / sm<br>invalid: true | Variants, Sizes, Leading & trailing, Trailing menu trigger, Conditional trailing, Overflow, Stress, States, Inset label, Inset label states |
| `InputGroup` | `my-you-eye` | variant: **default** / filled<br>size: **md** / sm<br>invalid: true | Text addons, Menu and button addons, Both sides, Sizes, Filled, States, Stress |
| `Label` | `my-you-eye` | — | Default |
| `MultiSelect` | `my-you-eye` | — | Basic, Sizes and invalid, Boxed search, Compact, fixed width, Uncontrolled, Empty, Touch focus and align, Disabled, Close on scroll, Stress |
| `NumberStepper` | `my-you-eye` | size: md / **sm** | In settings rows, Sizes, Format & decimal steps, Limits & disabled, Stress |
| `RadioGroup` | `my-you-eye` | — | With label, Default, Stress |
| `RangeSlider` | `my-you-eye` | size: **md** / sm<br>disabled: **false** / true | Basic, Min gap, Overlays & marker, Progress layers, Categorical overlays, Commit event, Seek bar, Live marker, Disabled, Stress |
| `SeekBar` | `my-you-eye` | size: **md** / sm | Player, Media keys, Sizes, Playhead width, Disabled, Stress |
| `SegmentedControl` | `my-you-eye` | size: lg / md / **sm** / xs | Sizes, Disabled segment, Icon only, Icon option, Full width, Narrow container, Full width, tight, Stress, Controlled, Scrollable |
| `Select` | `my-you-eye` | size: **md** / sm<br>invalid: true | Groups, Empty value (Off), Aligned with trigger, List width, Icon + label, Sizes, States, No indicator, Fit to longest option, Stress |
| `SettingsRow` | `my-you-eye` | stackAt: md / **sm** | Control widths, Stacked (narrow container), Label as click target, Wide control, Align, Phone layout (controlSize), Phone layout (section default), Phone layout (sliders), descriptionBeside, phoneControlWidth, Stress |
| `SettingsSection` | `my-you-eye` | — | Appearance, Shared control width, Actions, actionsInline, controlSize auto, Stress |
| `Slider` | `my-you-eye` | size: **md** / sm | Basic slider, Sizes, Snap on release, Value bubble, bubblePadding and bubbleOffset, resetPlacement="end", resetSlot, resetSize and bubbleFade, Formatted value, Reset, Form rows, Track colour, Under a label with a button, Stress |
| `Switch` | `my-you-eye` | size: **md** / sm | Sizes, States, With label, Stress, On a surface |
| `TagInput` | `my-you-eye` | — | Basic, Separators & paste, Not creatable, Sizes & tones, Disabled, Inset label, Inset label states, Enter hint, Duplicate values, Larger remove area on touch, Trailing slot, suggestOnEmpty={false}, Beside other fields, Stress |
| `Textarea` | `my-you-eye` | variant: **default** / filled<br>invalid: true | Variants, States |

### inputs — props

#### `AutocompleteInput`

Also accepts everything from `Omit<InputProps, "value" \| "defaultValue" \| "onChange" \| "role">`.

| Prop | Type | Description |
|---|---|---|
| `value` | `string` | The input's text; the component is controlled only. |
| `onValueChange` | `(value: string) => void` | Called with the new text when the user types or picks a suggestion. |
| `suggest?` | `(query: string) => Promise<string[]>` | Async suggestions for the current text (also called with "" on focus). |
| `suggestOnEmpty?` | `boolean` | Ask `suggest` for "" when the field is focused or emptied. |
| `onPick?` | `(value: string) => void` | Fired when a suggestion is chosen (after onValueChange). |
| `debounceMs?` | `number` | Delay before `suggest` runs after typing. |
| `maxSuggestions?` | `number` | Cap on listed suggestions. |
| `size?` | `"sm" \| "md" \| null` | "md" (default, 40px) or "sm" (32px). "md" is the size for touch: "sm" keeps its 32px there. |
| `leading?` | `ReactNode` | Slot rendered inside the field's left edge (icon, unit prefix). |
| `trailing?` | `ReactNode` | Slot rendered inside the field's right edge (same null-vs-undefined rule as `leading`, #161) — shortcut hints via Kbd, unit suffixes. |
| `label?` | `string` | Inset label (#96): the field becomes a two-line box with this text as a small muted line above the value. |
| `labelPlacement?` | `LabelPlacement` | Only "inset" exists; `label` alone implies it. |
| `overflow?` | `"clip" \| "fade" \| "glide"` | What a value longer than the field looks like while it is not focused (#232). `"clip"` (default): cut at the edge. `"fade"`: fades out at the end. `"glide"`: fades, and glides once to its end and back when the value changes or the pointer enters (not with reduced motion). |

#### `Button`

Also accepts everything from `ButtonHTMLAttributes<HTMLButtonElement>`, `VariantProps<typeof buttonVariants>`.

| Prop | Type | Description |
|---|---|---|
| `touch?` | `boolean` | 44px press area on touch for the small icon sizes (`icon-sm`, `icon-xs`), which have none; the look stays. |
| `size?` | `VariantProps<typeof buttonVariants>["size"]` | Text sizes are `compact`, `sm`, `row`, `md` (default) and `lg`; icon-only sizes are `icon-xs` (20px; `xs` is a deprecated alias of `icon-xs`, for a text use `compact`), `icon-sm`, `icon` and `icon-lg`. |
| `loading?` | `boolean` | Show a spinner over the hidden content and disable the button; default false. |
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

| Prop | Type | Description |
|---|---|---|
| `checked?` | `CheckedState \| undefined` | — |
| `required?` | `boolean \| undefined` | — |
| `defaultChecked?` | `CheckedState \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `onCheckedChange?` | `{ bivarianceHack(checked: CheckedState): void; }['bivarianceHack'] \| undefined` | — |
| `label?` | `ReactNode` | Visible name of the control; also its accessible name. |
| `labelPosition?` | `"start" \| "end"` | Side of the control the name stands on. |

#### `ColorField`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange" \| "defaultValue">`.

| Prop | Type | Description |
|---|---|---|
| `value` | `string` | Hex color, e.g. "#7c3aed". |
| `onChange` | `(hex: string) => void` | Called on swatch, preset or valid hex input; partly typed hex is not reported. |
| `presets?` | `string[]` | Quick-pick swatches rendered beside the trigger. |
| `label?` | `string` | Accessible name for the swatch trigger. |
| `hexLabel?` | `string` | Accessible name of the hex text field. |
| `presetLabel?` | `(preset: string) => string` | Accessible name of a preset swatch. |

#### `Combobox`

| Prop | Type | Description |
|---|---|---|
| `options?` | `ComboboxOption[]` | Flat option list. |
| `groups?` | `ComboboxGroup[]` | Grouped options: optional labels, and groups that collapse to one row until opened (or until a search matches inside them). |
| `value?` | `string` | Controlled selection. |
| `defaultValue?` | `string` | Initial selection for uncontrolled use. |
| `onChange?` | `(value: string) => void` | Called with the value of the option the user picks. |
| `placeholder?` | `string` | Shown on the built-in trigger when nothing is selected. |
| `searchPlaceholder?` | `string` | Placeholder of the search field inside the popup. |
| `emptyText?` | `string` | Zero state when nothing matches. |
| `className?` | `string` | Extra classes for the built-in trigger. |
| `disabled?` | `boolean` | Disable the trigger so the popup cannot open; default false. |
| `size?` | `"sm" \| "md"` | Built-in trigger only: "md" (default, 40px) or "sm" (32px), as `SelectTrigger`'s. "md" is the size for touch. |
| `invalid?` | `boolean` | Red edge and `aria-invalid`, as `SelectTrigger`'s `invalid`. |
| `id?` | `string` | Set on the trigger (a custom `trigger` too, unless it has its own). |
| `aria-label?` | `string` | Accessible name of the trigger. |
| `aria-labelledby?` | `string` | Ids that name the trigger; include the trigger's own `id` to have the chosen value read as well. |
| `aria-describedby?` | `string` | Ids of help or error text, set on the trigger. |
| `aria-invalid?` | `boolean` | Set on the trigger; draws the `invalid` edge on the built-in one. |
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
| `moreLabel?` | `string` | Label of a collapsible group that has none; default "More". |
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
| `placeholder?` | `string` | Muted text shown while `value` is empty. |
| `fitOptions?` | `string[]` | Labels of every value this field can show; the trigger keeps the width of the widest (same recipe as `SelectTrigger`'s `fitOptions`, invisible `aria-hidden` copies in one grid cell). |

#### `FileDrop`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onDrop">`.

| Prop | Type | Description |
|---|---|---|
| `onDrop?` | `(files: File[]) => void` | Receives the files that passed validation (per file: valid files are still delivered when others are rejected). |
| `onReject?` | `(rejected: FileDropRejection[]) => void` | Rejected files with the reason. `count` rejects the whole batch when `multiple={false}` and more than one file arrives. |
| `accept?` | `string` | HTML `accept` format: comma list of `.ext`, `type/*` or `type/subtype`. |
| `multiple?` | `boolean` | Accept several files (default true); false rejects a batch of more than one entirely. |
| `maxSize?` | `number` | Largest file size in bytes; bigger files are rejected. |
| `size?` | `"sm" \| "md" \| "lg"` | Drop zone size step; default "md". |
| `disabled?` | `boolean` | Ignore drops and clicks and dim the zone; default false. |
| `label?` | `ReactNode` | Main line. |
| `hint?` | `ReactNode` | Secondary line. |
| `dragLabel?` | `ReactNode` | Main line while dragging over. |
| `icon?` | `ReactNode` | Replaces the upload glyph. |
| `typeErrorLabel?` | `(file: File) => string` | Error line for a file `accept` refuses. |
| `sizeErrorLabel?` | `(file: File, maxSize: number) => string` | Error line for a file over `maxSize` (bytes). |
| `countErrorLabel?` | `string` | Error line when `multiple={false}` gets several files. |
| `successLabel?` | `ReactNode` | Success line. |
| `busyLabel?` | `ReactNode` | Main line while busy. |
| `busy?` | `boolean` | Disabled + spinner + aria-busy; drops and clicks are ignored. |
| `state?` | `FileDropState` | Controlled override of the visual state. |
| `successDuration?` | `number` | ms before the success state clears on its own. |

#### `Input`

Also accepts everything from `Omit<InputHTMLAttributes<HTMLInputElement>, "size">`, `VariantProps<typeof inputVariants>`.

| Prop | Type | Description |
|---|---|---|
| `size?` | `"sm" \| "md" \| null` | "md" (default, 40px) or "sm" (32px). "md" is the size for touch: "sm" keeps its 32px there. |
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

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

#### `MultiSelect`

| Prop | Type | Description |
|---|---|---|
| `options` | `MultiSelectOption[]` | Choices listed in the popup. |
| `value?` | `string[]` | Controlled selection. |
| `defaultValue?` | `string[]` | Initial selection for uncontrolled use. |
| `onChange?` | `(value: string[]) => void` | Called with all selected values after each pick or removal. |
| `placeholder?` | `string` | Shown when nothing is selected and in the search field; default "Select...". |
| `emptyText?` | `string` | Shown when the search matches nothing; default "No results found". |
| `searchVariant?` | `MenuSearchVariant` | Search row in the popup: "bare" (default) or "boxed" (a bordered input inset in the row). |
| `popupWidth?` | `MenuPopupWidth` | Popup width: "trigger" (default) or any CSS length (`"18rem"`), capped at `100vw - 2rem`. |
| `listHeight?` | `string` | List max-height as any CSS length or expression (`"min(26rem, 55dvh)"`). |
| `density?` | `MenuPopupDensity` | "compact": 4px popup padding and gap, a 4px search row with no divider. |
| `searchFocus?` | `SearchFocus` | What takes the focus on opening: "always" (default) the search field; "fine-pointer" the search field, except on a touch screen (`hover: none`), where the list takes it so no on-screen keyboard covers it (a tap on the field still types). |
| `align?` | `"start" \| "center" \| "end"` | Which edge of the trigger the popup lines up with. |
| `minRows?` | `number` | The list opens below and shrinks to the room; it opens above only when fewer than this many rows fit below and more room is above. |
| `closeOnScroll?` | `boolean` | Close when an ancestor of the trigger (the page included) scrolls; never for a scroll inside the list. |
| `updatePositionStrategy?` | `"optimized" \| "always"` | "optimized" (default) follows the trigger on scroll and resize; "always" re-places every frame, for a trigger moved by a transform alone. |
| `className?` | `string` | Extra classes for the trigger. |
| `disabled?` | `boolean` | Disable the trigger so the popup cannot open; default false. |
| `size?` | `"sm" \| "md"` | "md" (default): at least 40px high. "sm": at least 32px, with `text-xs`. "md" is the size for touch. |
| `invalid?` | `boolean` | Red edge and `aria-invalid`, as `SelectTrigger`'s `invalid`. |
| `id?` | `string` | Set on the trigger. |
| `aria-label?` | `string` | Accessible name of the trigger. |
| `aria-labelledby?` | `string` | Ids that name the trigger; include the trigger's own `id` to have the chosen values read as well. |
| `aria-describedby?` | `string` | Ids of help or error text, set on the trigger. |
| `aria-invalid?` | `boolean` | Set on the trigger; draws the `invalid` edge. |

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
| `disabled?` | `boolean` | Disable both buttons and keyboard stepping; default false. |
| `decrementLabel?` | `string` | Accessible name of the minus button. |
| `incrementLabel?` | `string` | Accessible name of the plus button. |

#### `RadioGroup`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`.

| Prop | Type | Description |
|---|---|---|
| `value?` | `string \| null \| undefined` | — |
| `defaultValue?` | `string \| undefined` | — |
| `disabled?` | `React.ComponentPropsWithoutRef<typeof Radio>['disabled'] \| undefined` | — |
| `form?` | `React.ComponentPropsWithoutRef<typeof Radio>['form'] \| undefined` | — |
| `name?` | `RadioGroupContextValue['name'] \| undefined` | — |
| `required?` | `React.ComponentPropsWithoutRef<typeof Radio>['required'] \| undefined` | — |
| `dir?` | `RovingFocusGroupProps['dir'] \| undefined` | — |
| `onValueChange?` | `RadioGroupContextValue['onValueChange'] \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `loop?` | `RovingFocusGroupProps['loop'] \| undefined` | — |
| `orientation?` | `RovingFocusGroupProps['orientation'] \| undefined` | — |

##### `RadioGroupItem`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Item>`, `VariantProps<typeof radioGroupItemVariants>`.

| Prop | Type | Description |
|---|---|---|
| `value` | `string` | — |
| `checked?` | `boolean \| undefined` | — |
| `required?` | `boolean \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `label?` | `ReactNode` | Visible name of the control; also its accessible name. |
| `labelPosition?` | `"start" \| "end"` | Side of the control the name stands on. |

#### `RangeSlider`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange" \| "defaultValue" \| "children">`, `Omit<VariantProps<typeof rangeSliderVariants>, "disabled">`.

| Prop | Type | Description |
|---|---|---|
| `min` | `number` | Lowest value of the track. |
| `max` | `number` | Highest value of the track. |
| `step?` | `number` | Default 1. |
| `value` | `[number, number]` | The two thumb positions `[start, end]`; controlled only. |
| `onValueChange` | `(value: [number, number]) => void` | Called with the new pair while a thumb moves. |
| `minGap?` | `number` | Minimum distance kept between the two thumbs. |
| `disabled?` | `boolean` | Ignore pointer and keyboard input and dim the slider; default false. |
| `overlays?` | `RangeSliderOverlay[]` | Shaded spans drawn behind the thumbs (e.g. silent regions). |
| `marker?` | `number \| null` | Position marker (e.g. playhead). null/undefined hides it. |
| `onSeek?` | `(value: number) => void` | Called with the value under the pointer when the bare track is clicked. |
| `onValueCommit?` | `(value: [number, number], thumb: 0 \| 1) => void` | Called once a thumb is released (pointer up/cancel) or 300 ms after its last keyboard change. |
| `progress?` | `number \| null` | Progress mode: solid "played" layer, in slider units. null = none. |
| `buffered?` | `number \| null` | Progress mode: tinted "loaded/rendered" layer, in slider units. null = none. |
| `hoverValue?` | `boolean \| ((value: number) => string \| null)` | Mouse/pen hover label above a guide line. |
| `markerDraggable?` | `boolean` | The `marker` becomes a draggable, keyboard-operable handle (press-and-drag works from anywhere on the track); release/Enter/idle calls `onMarkerCommit`, once per gesture. |
| `markerStep?` | `number` | Step of the draggable marker (snapping, keys, its label). |
| `onMarkerCommit?` | `(value: number) => void` | Called once with the value where a draggable marker was released. |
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
| `disabled?` | `boolean` | Ignore pointer and keyboard seeking and dim the bar; default false. |
| `aria-label?` | `string` | Accessible name of the playhead slider. |

#### `SegmentedControl`

Also accepts everything from `React.HTMLAttributes<HTMLDivElement>`, `VariantProps<typeof segmentedControlVariants>`.

| Prop | Type | Description |
|---|---|---|
| `options` | `ReadonlyArray<SegmentedOption<T>>` | The segments, in order. |
| `value` | `T \| undefined` | Value of the checked segment; controlled only, `undefined` checks none. |
| `onValueChange?` | `(value: T) => void` | Called with the value of the segment the user picks. |
| `iconOnly?` | `boolean` | Hide label text; each label moves into its segment's Tooltip instead. |
| `segmentMaxWidth?` | `string` | Optional cap on each segment's label width (any CSS length, e.g. "10rem"). |
| `scrollable?` | `boolean` | Overflow handling for many options: the group gets `max-w-full overflow-x-auto` with a hidden scrollbar, segments never shrink or wrap, and the checked segment is kept in view (only the group scrolls, never an ancestor). |
| `fullWidth?` | `boolean` | Fill the container (`flex w-full`) with equal-width, centred segments instead of hugging the content. |
| `fade?` | `boolean` | With `scrollable`: fade the edge(s) that have more segments past them (a CSS mask that tracks the scroll position, RTL-aware; none when everything fits). |

#### `Select`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`.

| Prop | Type | Description |
|---|---|---|
| `children?` | `ReactNode` | The `SelectTrigger` and `SelectContent`. |
| `id?` | `string` | Field wiring (`FormField` sets these): the root has no element, so they go to its `SelectTrigger`, where a prop of the trigger's own wins. |
| `aria-label?` | `string` | Goes to the trigger, like `id`. |
| `aria-labelledby?` | `string` | Goes to the trigger, like `id`. |
| `aria-describedby?` | `string` | Goes to the trigger, like `id`. |
| `aria-invalid?` | `React.AriaAttributes["aria-invalid"]` | Goes to the trigger, like `id`, with its `invalid` edge. |
| `open?` | `boolean \| undefined` | — |
| `defaultOpen?` | `boolean \| undefined` | — |
| `onOpenChange?` | `{ bivarianceHack(open: boolean): void; }['bivarianceHack'] \| undefined` | — |
| `dir?` | `Direction \| undefined` | — |
| `name?` | `string \| undefined` | — |
| `autoComplete?` | `string \| undefined` | — |
| `disabled?` | `boolean \| undefined` | — |
| `required?` | `boolean \| undefined` | — |
| `form?` | `string \| undefined` | — |
| `value?` | `string \| undefined` | — |
| `defaultValue?` | `string \| undefined` | — |
| `onValueChange?` | `{ bivarianceHack(value: string): void; }['bivarianceHack'] \| undefined` | — |

##### `SelectContent`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Content>`.

| Prop | Type | Description |
|---|---|---|
| `width?` | `"trigger" \| "content" \| (string & {})` | List width. `"trigger"` (default): exactly the trigger's width (at least 8rem), so item text and the check line up with the trigger's text and chevron; long options truncate (full text on hover). `"content"`: at least the trigger's width, growing with the longest option up to the space on screen. |
| `asChild?` | `boolean \| undefined` | — |
| `align?` | `Align \| undefined` | — |
| `updatePositionStrategy?` | `UpdatePositionStrategy \| undefined` | — |
| `side?` | `Side \| undefined` | — |
| `sideOffset?` | `number \| undefined` | — |
| `alignOffset?` | `number \| undefined` | — |
| `arrowPadding?` | `number \| undefined` | — |
| `avoidCollisions?` | `boolean \| undefined` | — |
| `collisionBoundary?` | `Boundary \| Boundary[] \| undefined` | — |
| `collisionPadding?` | `number \| Partial<Record<Side, number>> \| undefined` | — |
| `collisionStrategy?` | `CollisionStrategy \| undefined` | — |
| `sticky?` | `Sticky \| undefined` | — |
| `hideWhenDetached?` | `boolean \| undefined` | — |
| `onCloseAutoFocus?` | `FocusScopeProps['onUnmountAutoFocus'] \| undefined` | Event handler called when auto-focusing on close. |
| `onEscapeKeyDown?` | `DismissableLayerProps['onEscapeKeyDown'] \| undefined` | Event handler called when the escape key is down. |
| `onPointerDownOutside?` | `DismissableLayerProps['onPointerDownOutside'] \| undefined` | Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. |
| `forceMount?` | `true \| undefined` | Used to force mounting when more control is needed. |
| `position?` | `Position \| undefined` | — |

##### `SelectGroup`

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `SelectItem`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Item>`.

| Prop | Type | Description |
|---|---|---|
| `showIndicator?` | `boolean` | Keep the check mark slot that marks the selected item; default true. |
| `value` | `string` | — |
| `disabled?` | `boolean \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `textValue?` | `string \| undefined` | — |

##### `SelectLabel`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Label>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `SelectSeparator`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Separator>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `SelectTrigger`

Variants (**default**): invalid: true

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Trigger>`, `VariantProps<typeof triggerVariants>`.

| Prop | Type | Description |
|---|---|---|
| `size?` | `"sm" \| "md" \| null` | "md" (default, 40px) or "sm" (32px). "md" is the size for touch: "sm" keeps its 32px there. |
| `fitOptions?` | `string[]` | Labels of every option. |
| `asChild?` | `boolean \| undefined` | — |

##### `SelectValue`

| Prop | Type | Description |
|---|---|---|
| `placeholder?` | `React.ReactNode \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |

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
| `label?` | `string` | Text above the track and the input's accessible name. |
| `showValue?` | `boolean` | Show the current value beside the label; default false. |
| `snap?` | `SliderSnap` | `"step"` (default): the knob jumps between steps while dragging, as a native range does. `"release"`: the knob follows the pointer freely and settles on the nearest step when released; `onValueChange` still reports snapped values. |
| `onValueChange?` | `(value: number) => void` | Called with the (snapped) value on every user change. |
| `onValueCommit?` | `(value: number) => void` | Called once per drag release and once per keyboard step. |
| `formatValue?` | `(value: number) => string` | Formats the number for the shown value (`showValue`) and for `aria-valuetext`, e.g. `(v) => `${v > 0 ? "+" : ""}${v} dB``. |
| `resetValue?` | `number` | The value the reset button restores. |
| `onReset?` | `() => void` | Called after the reset button restored `resetValue`. |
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

| Prop | Type | Description |
|---|---|---|
| `checked?` | `boolean \| undefined` | — |
| `required?` | `boolean \| undefined` | — |
| `defaultChecked?` | `boolean \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `onCheckedChange?` | `{ bivarianceHack(checked: boolean): void; }['bivarianceHack'] \| undefined` | — |
| `label?` | `ReactNode` | Visible name of the control; also its accessible name. |
| `labelPosition?` | `"start" \| "end"` | Side of the control the name stands on. |

#### `TagInput`

| Prop | Type | Description |
|---|---|---|
| `value` | `string[]` | The chips, in order; controlled only. |
| `onChange` | `(next: string[]) => void` | Called with the whole new list after a chip is added, removed or edited. |
| `suggest?` | `(query: string) => Promise<string[]>` | Async suggestions for the current draft text (called with "" on focus). |
| `suggestOnEmpty?` | `boolean` | Ask `suggest` for "" when the field is focused or emptied. |
| `separators?` | `string[]` | Extra text that commits the draft when typed or pasted. |
| `normalize?` | `(value: string) => string` | Transform a value before it is added (for example Title Case). |
| `creatable?` | `boolean` | When false, only suggestions can be added. |
| `commitOnBlur?` | `boolean` | Commit pending text on blur. |
| `tone?` | `BadgeProps["variant"]` | Badge variant of the chips. |
| `size?` | `"sm" \| "md"` | Field height: "md" (default, 40px) or "sm" (32px); more rows of chips grow it. |
| `placeholder?` | `string` | Shown only while there are no chips. |
| `disabled?` | `boolean` | Disable typing and chip removal; default false. |
| `debounceMs?` | `number` | Delay in ms before `suggest` runs after typing; default 150. |
| `maxSuggestions?` | `number` | Cap on listed suggestions; default 10. |
| `max?` | `number` | Cap on the number of chips. |
| `onCreate?` | `(value: string) => void` | Called for each value typed or pasted into existence (not for picked suggestions). |
| `className?` | `string` | Extra classes for the field's root. |
| `id?` | `string` | Id of the text input, for an external `<label htmlFor>`. |
| `label?` | `string` | Inset label (#96): the box becomes two lines, this small muted label above the chips + text input. |
| `labelPlacement?` | `LabelPlacement` | Only "inset" exists; `label` alone implies it. |
| `trailing?` | `ReactNode` | Slot at the field's trailing edge (a button, unit, status). |
| `enterHint?` | `boolean` | Shows a small Enter key cap only while the draft text is non-empty and Enter would add it (hidden for a duplicate, at `max`, and for a non-creatable field); adding the chip hides it (#153). |
| `aria-label?` | `string` | Accessible name of the text input. |
| `aria-labelledby?` | `string` | Ids of the elements naming the text input. |
| `aria-describedby?` | `string` | Ids of help or error text for the text input. |
| `aria-invalid?` | `boolean` | Marks the input invalid and draws the error edge. |
| `labels?` | `TagInputLabels` | Words shown or read aloud, in place of the English ones. |

#### `Textarea`

Also accepts everything from `Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size">`, `VariantProps<typeof textareaVariants>`.

| Prop | Type | Description |
|---|---|---|
| `autoResize?` | `boolean` | Grow the height with the content as the user types; default false. |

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
| `children` | `ReactNode` | Content held on screen, rendered unchanged. |
| `hold?` | `BeatUnit` | Purely descriptive — documents how long this hold lasts in a step sequence. |
| `className?` | `string` | Classes for the wrapping `<div>`. |

#### `Camera`

Also accepts everything from `MovementTiming`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content that is panned and zoomed; give a descendant an `id` to use it as a keyframe focus. |
| `keyframes` | `CameraKeyframe[]` | Camera moves, in frame order. `focus` is an explicit rect or the `id` of a descendant element to measure. |
| `fit?` | `boolean` | Compute zoom automatically to fit the focused rect when a keyframe doesn't specify one. |
| `className?` | `string` | Extra classes for the clipping viewport around the moving content. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve for the movement, default "standard"; cannot be combined with `spring`. |

#### `Caption`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `text` | `string` | Main caption line. |
| `subtitle?` | `string` | Smaller muted line under `text`; omit for a single line. |
| `position?` | `CaptionPosition` | Default "bottom-left". |
| `className?` | `string` | Extra classes for the absolutely positioned wrapper, which needs a `position: relative` ancestor. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `CountUp`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `from?` | `number` | Starting value. |
| `to` | `number` | Ending value. |
| `format?` | `CountUpFormat` | Default "number". |
| `formatOptions?` | `CountUpFormatOptions` | Currency, locale, unit and decimal settings used by the chosen `format`. |
| `className?` | `string` | Classes for the `<span>` holding the number. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Cursor`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `events` | `CursorEvent[]` | Timed positions/actions, in frame order. |
| `color?` | `MotionColor` | Token colour of the pointer and click ripple; default "primary". |
| `shape?` | `CursorShape` | Pointer appearance. |
| `clickEffect?` | `RippleVariant` | Ripple treatment rendered on click/dblclick — forwarded straight to `Ripple`'s `variant`, never a second, hand-rolled click effect. |
| `children?` | `ReactNode` | Escape hatch: a custom cursor node (an icon, an avatar, anything) replacing the built-in `shape` glyph entirely — `shape`/`color` are then ignored for the glyph itself (though `color` still tints the click `Ripple`). |
| `className?` | `string` | Extra classes for the cursor element. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Draw`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `d` | `string` | SVG path data to draw. |
| `viewBox?` | `string` | viewBox for the wrapping <svg>. |
| `color?` | `MotionColor` | Token colour of the stroke; default "primary". |
| `strokeWidth?` | `DrawStrokeWidth` | Stroke weight step in the `viewBox`'s own units; default "md". |
| `className?` | `string` | Extra classes for the wrapping `<svg>`. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Highlight`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content to highlight. |
| `mode?` | `HighlightMode` | Default "fill". |
| `color?` | `HighlightColor` | Token color only — no arbitrary values. |
| `as?` | `"span" \| "div"` | Host element. |
| `className?` | `string` | Extra classes for the host element. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Morph`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content that moves and resizes; the "from" content when `toChildren` is set. |
| `from` | `MorphSnapshot` | Position, and optional size and opacity, in px at the start. |
| `to` | `MorphSnapshot` | Position, and optional size and opacity, in px at the end. |
| `toChildren?` | `ReactNode` | A second node cross-faded in as `children` cross-fades out, both sharing the same interpolated position/size (e.g. a list row's summary cross-fading into its own detail panel while the box resizes). |
| `className?` | `string` | Extra classes for the morphing box. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Motion Core`

##### `DomDriver`

requestAnimationFrame clock driver for `mode="live"` (TODO.md B1/D2).

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Motion content that reads this live clock through `useTimeline`. |
| `fps?` | `number` | Frames per second the exposed `frame` value advances at. |
| `durationInFrames?` | `number` | Total length of the clock; playback and seeking clamp to [0, durationInFrames]. |
| `autoPlay?` | `boolean` | Autoplay on mount. |
| `loop?` | `boolean` | Loop back to the start (or end, if reversed) instead of stopping. |
| `rate?` | `number` | Playback rate multiplier. |
| `reverse?` | `boolean` | Start already reversed. |
| `onFrame?` | `(frame: number) => void` | Called on every frame update — lets a host (e.g. a showcase scrub bar) mirror playback position without polling. |

##### `MotionRoot`

The single public entry point (TODO.md B1/D2).

| Prop | Type | Description |
|---|---|---|
| `mode` | `"live"` | "live" runs a browser clock (DomDriver); "video" takes the Remotion driver passed as `driver`. |
| `children` | `ReactNode` | Motion content driven by this root. |
| `fps?` | `number` | Live mode frames per second; default 30. |
| `durationInFrames?` | `number` | Live mode clock length in frames; playback and seeking stop at it. |
| `autoPlay?` | `boolean` | Live mode: start playing on mount; default true. |
| `loop?` | `boolean` | Live mode: wrap around at the end (or start, when reversed) instead of stopping; default false. |
| `rate?` | `number` | Live mode playback speed multiplier; default 1. |
| `reverse?` | `boolean` | Live mode: start playing backwards; default false. |
| `onFrame?` | `(frame: number) => void` | Live mode: called with the frame number on every frame update. |
| `driver?` | `ComponentType<{ children: ReactNode }>` | The video driver component. |

##### `Slot`

Minimal Radix-Slot-style style/className merge, hand-rolled: src/motion/** may not import

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Exactly one element child, which receives `style` and `className`; anything else throws. |
| `style?` | `CSSProperties` | Merged over the child's own style; these keys win. |
| `className?` | `string` | Appended to the child's own class names. |

##### `TimelineProvider`

Internal — only drivers (DomDriver, RemotionDriver) call this directly.

| Prop | Type | Description |
|---|---|---|
| `value` | `TimelineValue` | Frame, fps and related clock values that `useTimeline` returns below this provider. |
| `children` | `ReactNode` | Subtree that reads the timeline. |

#### `Pulse`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content that scales and fades with each breath. |
| `loop?` | `number` | Finite number of breaths. |
| `asChild?` | `boolean` | Apply the animation to the single element child instead of adding a wrapper; default false. |
| `as?` | `"div" \| "span"` | Wrapper element when `asChild` is off; default "div". |
| `className?` | `string` | Extra classes for the wrapper, or the child with `asChild`. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Reveal`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content that enters. |
| `from?` | `RevealFrom` | What the entrance animates from. |
| `distance?` | `DistanceToken` | Travel distance for the directional variants, as a grid-unit multiple. |
| `asChild?` | `boolean` | Render the animated style onto the single child element instead of wrapping it in a `<div>` — so Reveal never injects a layout box that could break a flex/grid parent. |
| `as?` | `"div" \| "span"` | Host element when not using `asChild`. |
| `className?` | `string` | Extra classes for the host element, or the child with `asChild`. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Ripple`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `x` | `number` | Position within a `position: relative` ancestor — Ripple renders `position: absolute; left: x; top: y`. |
| `y` | `number` | Top position in px within the `position: relative` ancestor. |
| `color?` | `MotionColor` | Token colour of the ring or disc; default "primary". |
| `size?` | `DistanceToken` | Ring size at full expansion, as a grid-unit multiple. |
| `variant?` | `RippleVariant` | Visual treatment (TODO.md C2 / Cursor's click feedback, extended rather than duplicated — Cursor forwards its own `clickEffect` prop straight through to this). "ring" (default, unchanged) is a single expanding, fading outline. "solid" is a filled disc fading out — reads as a firmer tap than an outl… |
| `className?` | `string` | Extra classes for the ripple element. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Shake`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content that shakes. |
| `axis?` | `ShakeAxis` | Default "x". |
| `cycles?` | `number` | Oscillations across the full `duration`. |
| `seed?` | `string \| number` | Deterministic jitter seed — same seed always produces the same shake. |
| `asChild?` | `boolean` | Apply the motion to the single element child instead of adding a wrapper; default false. |
| `as?` | `"div" \| "span"` | Wrapper element when `asChild` is off; default "div". |
| `className?` | `string` | Extra classes for the wrapper, or the child with `asChild`. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Slide`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content that slides. |
| `direction?` | `SlideDirection` | Default "left". |
| `mode?` | `SlideMode` | "in" slides content from offscreen to its resting place; "out" slides it from resting place offscreen. |
| `className?` | `string` | Extra classes for the sliding element. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

##### `SlideTransition`

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content that slides in. |
| `direction?` | `"down" \| "left" \| "right" \| "up"` | Which offscreen side the content comes from; default "left". |
| `duration?` | `number` | Length in frames; default 15. |
| `delay?` | `number` | Frames to wait before starting; default 0. |
| `className?` | `string` | Extra classes for the sliding element. |

#### `Spotlight`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content that is dimmed everywhere except the `focus` rect. |
| `focus` | `SpotlightRect` | Focused rect, in the wrapping container's own layout coordinates — Spotlight doesn't measure the DOM itself (same "caller supplies the rect" convention as Camera/Morph). |
| `feather?` | `BlurToken` | Softness of the cut-out edge. |
| `dim?` | `number` | Maximum dim strength, 0-1. |
| `className?` | `string` | Extra classes for the wrapping container. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Stagger`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Items revealed one after another, one step per child. |
| `each?` | `Beat` | Offset between successive children's reveals. |
| `from?` | `StaggerOrigin` | Which child reveals first: index 0, index N-1, or the middle child outward. |
| `revealFrom?` | `RevealFrom` | Forwarded to each child's Reveal. |
| `distance?` | `DistanceToken` | Travel distance of each child's Reveal; default "md". |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `TextSwap`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `from` | `string` | Text shown at the start. |
| `to` | `string` | Text shown at the end. |
| `mode?` | `TextSwapMode` | "fade" cross-fades; "roll" translates old text out / new text in (an odometer look). |
| `className?` | `string` | Extra classes for the text wrapper. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Trace`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `d` | `string` | SVG path data the tokens travel along. |
| `viewBox?` | `string` | viewBox for the wrapping <svg>. |
| `count?` | `number` | How many tokens travel at once, evenly spaced. |
| `spacing?` | `number` | Spacing between tokens, as a 0-1 fraction of the path. |
| `loop?` | `boolean` | Loop continuously (each token cycles start-to-end every `duration`) instead of running once and stopping. |
| `shape?` | `TraceShape` | Token shape; default "dot". |
| `color?` | `MotionColor` | Token colour; default "primary". |
| `size?` | `number` | Token size, in the path's own SVG user-space units. |
| `className?` | `string` | Extra classes for the wrapping `<svg>`. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `TypeText`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `text` | `string` | Text typed out; "line" mode splits it at newlines. |
| `mode?` | `TypeTextMode` | Reveal unit. |
| `cursor?` | `boolean` | Show a caret while (and briefly after) typing. |
| `caret?` | `TypeTextCaret` | Caret shape. "bar" (default, unchanged) is the classic "\|". "block" is a filled character cell, "underline" a low bar, "none" renders nothing regardless of `cursor`. |
| `blinkRate?` | `Beat` | Caret blink half-period, once typing has finished (the caret is solid while actively typing). |
| `preserveLayout?` | `boolean` | Reserve the fully-typed box size up front so surrounding content never reflows while typing — critical for video, where a reflowing neighbour is a visible pop. |
| `className?` | `string` | Extra classes for the text element. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Unmask`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content uncovered by a soft-edged sweep. |
| `direction?` | `UnmaskDirection` | Sweep direction. |
| `softness?` | `number` | Softness of the leading edge, as a 0-1 fraction of the sweep. |
| `className?` | `string` | Extra classes for the masked wrapper. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `Wipe`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Content uncovered by the wipe. |
| `direction?` | `WipeDirection` | Which edge the reveal grows from. |
| `variant?` | `WipeVariant` | "linear" is a hard-edged sweep; "radial" grows a circle from the direction's edge. |
| `className?` | `string` | Extra classes for the clipped wrapper. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

## navigation

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `ActivityBar` | `my-you-eye` | — | Rail with footer item |
| `Breadcrumbs` | `my-you-eye` | — | Default, Custom separator, Stress |
| `EditorTabBar` | `my-you-eye` | — | Open documents, Translated |
| `Link` | `my-you-eye` | variant: muted / **primary**<br>underline: false / **true**<br>size: **inline** / target | Variants, underline={false}, In a sentence, Sizes, Stress |
| `NavList` | `my-you-eye` | — | Settings rail, Horizontal, Sliding indicator, Sliding indicator, vertical, indicatorRounded, indicatorThickness (vertical, rounded), With groups, Links, Disabled & states, Stress |
| `PageHeader` | `my-you-eye` | position: static / **sticky**<br>ground: **solid** / theme | Over scrolling content, Description and search, ground, position="static", Stress |
| `Pagination` | `my-you-eye` | — | Default (10 pages), Few pages, Translated |
| `StatusBar` | `my-you-eye` | tone: danger / **default** / primary / success / warning | Left and right slots, Stress |
| `Stepper` | `my-you-eye` | — | Horizontal, Vertical, Error & optional, Terminal step, Segmented, Stress |
| `TableOfContents` | `my-you-eye` | — | Scroll spy, Stress |
| `Tabs` | `my-you-eye` | variant: filing / pills / **underline** | Underline, Sliding underline, Pills, Filing, Panel join, Trailing slot, Full width, Scrollable, Icon tab, Abbreviated labels, Stress |
| `TitleBar` | `my-you-eye` | — | Identity, breadcrumb, actions, Over scrolling content |

### navigation — props

#### `ActivityBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLElement>, "onSelect">`.

| Prop | Type | Description |
|---|---|---|
| `items` | `ActivityBarItem[]` | Buttons from the top of the bar, in order. |
| `onSelect?` | `(id: string) => void` | Called with the id of a pressed `items` button; the active state stays yours. |
| `footer?` | `ActivityBarItem` | Bottom-pinned item (Settings-class), same shape, its own handler. |
| `onFooterSelect?` | `(id: string) => void` | Called with the id of the pressed `footer` button; `onSelect` is not called for it. |

#### `Breadcrumbs`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

| Prop | Type | Description |
|---|---|---|
| `items` | `BreadcrumbItem[]` | Crumbs from root to current page; the last one is marked as current. |
| `separator?` | `ReactNode` | Shown between crumbs; default "/". |
| `itemMaxWidth?` | `string` | Optional cap on each crumb's label width (any CSS length, e.g. "10rem"). |

#### `EditorTabBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onSelect">`.

| Prop | Type | Description |
|---|---|---|
| `tabs` | `EditorTab[]` | Open documents, in display order. |
| `activeId?` | `string` | Id of the selected tab; controlled only. |
| `onSelect?` | `(id: string) => void` | Called with the id of a tab chosen by click or arrow keys. |
| `onClose?` | `(id: string) => void` | Called with a tab's id from its close button or Delete; without it tabs cannot be closed. |
| `onMove?` | `(draggedId: string, targetId: string) => void` | Within-bar drag reorder: dragged tab dropped onto targetId. |
| `dragPayload?` | `(tab: EditorTab) => Record<string, unknown>` | Given a tab, returns the JSON-ready payload written to dataTransfer under "application/x-tab" on dragstart, so pane-edge drop zones can dock the dragged document (e.g. { path, paneId, name }). |
| `actions?` | `ReactNode` | Trailing slot after the tabs (the home for a "…" overflow trigger). |
| `unsavedLabel?` | `string` | Accessible name of the unsaved-changes dot. |
| `closeLabel?` | `(label: string) => string` | Accessible name of a tab's close button, given the tab's label. |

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

##### `NavListGroup`

A labeled cluster of `NavListItem`s inside a `NavList` (#41) — e.g. "Workspace" / "Account" sections in a settings rail.

Also accepts everything from `HTMLAttributes<HTMLLIElement>`.

| Prop | Type | Description |
|---|---|---|
| `label` | `string` | Heading text for this group of items. |
| `children?` | `ReactNode` | The group's `NavListItem`s. |

##### `NavListItem`

One row of `NavList` (#41).

Also accepts everything from `Omit<HTMLAttributes<HTMLElement>, "onSelect">`.

| Prop | Type | Description |
|---|---|---|
| `current?` | `boolean` | Marks this row as the active one — `aria-current` instead of `Tabs`' `aria-selected`, since selecting a nav-list row does not switch between mutually exclusive panels. |
| `currentType?` | `"page" \| "true"` | `aria-current` value when `current` is true. `"page"` (default) suits a settings rail / sidebar destination; `"true"` suits a scroll-spy table of contents where no full navigation occurs. |
| `icon?` | `ReactNode` | Leading icon, `size-4`, wrapped in an `aria-hidden` span. |
| `href?` | `string` | Renders a `Link` instead of a button, for a row that is a real navigable destination. |
| `onSelect?` | `() => void` | Fires on click when there is no `href`. |
| `disabled?` | `boolean` | Dims the row, removes it from the roving tab order and ignores activation. |
| `labelMaxWidth?` | `string` | Cap this item's label width (any CSS length). |
| `collapsed?` | `boolean` | Opt-in label collapse: `true` hides the label (icon-only), `false` shows it; changing it animates the item's width (a `grid-template-columns` 0fr/1fr transition on the label, no layout JS; instant under `prefers-reduced-motion`). |
| `children?` | `ReactNode` | The item's label. |

#### `PageHeader`

Also accepts everything from `Omit<HTMLAttributes<HTMLElement>, "title">`, `VariantProps<typeof pageHeaderVariants>`.

| Prop | Type | Description |
|---|---|---|
| `title?` | `ReactNode` | Name of the page; this replaces the native hover `title` attribute. |
| `titleAs?` | `"h1" \| "h2" \| "h3" \| "div"` | Element of the title. |
| `description?` | `ReactNode` | Muted line under the title. |
| `leading?` | `ReactNode` | Before the title: a back button, a logo. |
| `actions?` | `ReactNode` | At the end of the bar. |
| `children?` | `ReactNode` | Between title and actions: a search field, tabs. |
| `position?` | `"sticky" \| "static"` | `"sticky"` (default) keeps the bar at the top of its scroll container, `"static"` scrolls it away. |
| `ground?` | `"solid" \| "theme"` | `"solid"` (default) is the page's colour without blur, in every theme. `"theme"` is the theme's own surface, see-through and blurred under `glass` and `frosted`, which makes scrolling slower there. |
| `safeArea?` | `boolean` | Keeps clear of a phone's notch and status bar (`--spacing-safe-top`); default true. |

#### `Pagination`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

| Prop | Type | Description |
|---|---|---|
| `currentPage` | `number` | The active page, starting at 1; controlled only. |
| `totalPages` | `number` | Number of the last page. |
| `onPageChange` | `(page: number) => void` | Called with the page number to show next. |
| `prevLabel?` | `string` | Text of the previous-page button. |
| `nextLabel?` | `string` | Text of the next-page button. |
| `pageLabel?` | `(page: number) => string` | Accessible name of a page button. |

#### `StatusBar`

Also accepts everything from `HTMLAttributes<HTMLElement>`.

| Prop | Type | Description |
|---|---|---|
| `left?` | `ReactNode` | Items at the start of the bar. |
| `right?` | `ReactNode` | Items at the end of the bar. |
| `itemMaxWidth?` | `string` | Optional cap on every item's label width (any CSS length, e.g. "12rem"). |

##### `StatusBarItem`

Variants (**default**): tone: danger / **default** / primary / success / warning

Also accepts everything from `VariantProps<typeof statusBarItemVariants>`.

| Prop | Type | Description |
|---|---|---|
| `icon?` | `ReactNode` | Small decorative icon before the label. |
| `label` | `ReactNode` | Text of the segment. |
| `tooltip?` | `string` | Hover explanation — segments that have something to say carry one. |
| `onClick?` | `() => void` | Makes the segment a button; without it the segment is plain text. |
| `labelMaxWidth?` | `string` | Cap this item's label width (any CSS length). |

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

##### `StepperActions`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `onBack?` | `() => void` | Overrides the default Back behaviour (go to the previous step). |
| `onNext?` | `() => void` | Continue / Done handler. |
| `nextLabel?` | `string` | Overrides the Continue / Done label for the current step. |
| `nextDisabled?` | `boolean` | Disables Continue / Done (it is also disabled while the current step has an `error`). |
| `busy?` | `boolean` | Shows Continue / Done in its loading state and disables Back. |
| `backLabel?` | `string` | Back button label. |
| `doneLabel?` | `string` | Label of the primary button on the last or a terminal step. |

##### `StepperList`

The ordered `<ol>` of step buttons. `aria-current="step"` sits on the current step's button (the element that receives focus, so it is announced on focus), locked steps are real disabled buttons with sr-only "locked".

Also accepts everything from `OlHTMLAttributes<HTMLOListElement>`.

| Prop | Type | Description |
|---|---|---|
| `variant?` | `"markers" \| "segmented"` | `markers` (default): numbered circles with connectors and labels. `segmented`: compact progress bar, one segment per step, with a "Step n of N · label" line above — for narrow containers. |
| `stepMaxWidth?` | `string` | Optional cap on each step's label width (any CSS length, e.g. "8rem"), `markers` variant only. |
| `labels?` | `StepperListLabels` | Words added to the step names, in place of the English ones. |

##### `StepperPanel`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `step` | `string` | The step id this panel belongs to. |

##### `StepperPanelTitle`

Renders the current panel's heading and manages focus on step advance.

Also accepts everything from `HTMLAttributes<HTMLHeadingElement>`.

| Prop | Type | Description |
|---|---|---|
| `as?` | `"h2" \| "h3" \| "h4"` | Heading level to render. |

#### `TableOfContents`

Also accepts everything from `Omit<NavListProps, "children" \| "orientation">`, `ScrollSpyOptions`.

| Prop | Type | Description |
|---|---|---|
| `headings` | `readonly { id: string; text: string; level?: number }[]` | The sections, in document order, e.g. from `markdownHeadings(content)`. |
| `aria-label?` | `string` | Encouraged: identifies the landmark, e.g. "Settings" or "Table of contents", since a bare `<nav>` is otherwise indistinguishable to assistive tech from any other nav region on the page. |
| `indicator?` | `"item" \| "slide"` | Where the current item's accent bar lives. `"item"` (default): inside each item, so it jumps. `"slide"`: the list owns one bar, measured from the current item and moved with a transform (compositor-only; honours `prefers-reduced-motion` by moving without animation). |
| `itemMaxWidth?` | `string` | Optional cap on every item's label width (any CSS length, e.g. "10rem"). |
| `indicatorThickness?` | `"default" \| "thick" \| "thin"` | `indicator="slide"` only. |
| `indicatorRounded?` | `boolean` | `indicator="slide"` only. |
| `offset?` | `number` | A section counts as reached once its top is less than this many px below the top of the scroll container. |
| `root?` | `HTMLElement \| RefObject<HTMLElement \| null> \| null` | The scroll container (element or ref). |

#### `Tabs`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`, `VariantProps<typeof tabsListVariants>`.

| Prop | Type | Description |
|---|---|---|
| `value?` | `string \| undefined` | The value for the selected tab, if controlled |
| `defaultValue?` | `string \| undefined` | The value of the tab to select by default, if uncontrolled |
| `dir?` | `RovingFocusGroupProps['dir'] \| undefined` | The direction of navigation between toolbar items. |
| `onValueChange?` | `{ bivarianceHack(value: string): void; }['bivarianceHack'] \| undefined` | A function called when a new tab is selected |
| `asChild?` | `boolean \| undefined` | — |
| `orientation?` | `RovingFocusGroupProps['orientation'] \| undefined` | The orientation the tabs are layed out. |
| `activationMode?` | `ActivationMode \| undefined` | Whether a tab is activated automatically or manually. |

##### `TabsContent`

Variants (**default**): variant: filing / pills / **underline**

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Content>`, `VariantProps<typeof tabsContentVariants>`.

| Prop | Type | Description |
|---|---|---|
| `value` | `string` | — |
| `asChild?` | `boolean \| undefined` | — |
| `forceMount?` | `true \| undefined` | Used to force mounting when more control is needed. |

##### `TabsList`

Variants (**default**): variant: filing / pills / **underline**

Also accepts everything from `React.ComponentPropsWithoutRef<typeof List>`, `VariantProps<typeof tabsListVariants>`.

| Prop | Type | Description |
|---|---|---|
| `scrollable?` | `boolean` | Horizontal scroll for more tabs than fit; never scrolls vertically and keeps the active underline fully visible. |
| `fullWidth?` | `boolean` | Equal tabs that fill the list (`flex: 1 1 0`, like SegmentedControl's `fullWidth`); a tab with `trailing` is sized as a whole and its label and trailing mark are centred together. |
| `fade?` | `boolean` | With `scrollable`: fade the edge(s) that have more tabs past them (a CSS mask that tracks the scroll position, RTL-aware; none when everything fits). |
| `triggerMaxWidth?` | `string` | Optional cap on every trigger's label width (any CSS length, e.g. "8rem"). |
| `indicator?` | `"item" \| "slide"` | `underline` variant only. `"item"` (default): the active trigger draws its own bottom border, so it jumps. `"slide"`: the list owns ONE underline that glides to the active trigger (transform only; moves without animation under `prefers-reduced-motion`) and triggers draw no border of their own. |
| `indicatorThickness?` | `"default" \| "thick" \| "thin"` | `indicator="slide"` only. |
| `indicatorRounded?` | `boolean` | `indicator="slide"` only. |
| `asChild?` | `boolean \| undefined` | — |
| `loop?` | `RovingFocusGroupProps['loop'] \| undefined` | — |

##### `TabsTrigger`

Variants (**default**): variant: filing / pills / **underline**

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Trigger>`, `VariantProps<typeof tabsTriggerVariants>`.

| Prop | Type | Description |
|---|---|---|
| `trailing?` | `ReactNode` | Content after the label, inside the tab (an unsaved mark, a count, a toggle). |
| `icon?` | `ReactNode` | Icon before the label (16px). |
| `iconOnly?` | `boolean` | With `icon`: show only the icon, in a square tab. |
| `labelMaxWidth?` | `string` | Cap this trigger's label width (any CSS length). |
| `value` | `string` | — |
| `asChild?` | `boolean \| undefined` | — |

#### `TitleBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLElement>, "title">`.

| Prop | Type | Description |
|---|---|---|
| `title` | `ReactNode` | Window or document title; this replaces the native hover `title` attribute. |
| `subtitle?` | `ReactNode` | Muted text beside the title. |
| `glyph?` | `ReactNode` | App glyph rendered before the title (logo mark). |
| `breadcrumb?` | `ReactNode` | Breadcrumb trail folded INLINE into the left identity cluster — the bar's fixed height never grows to fit it (#12). |
| `actions?` | `ReactNode` | Right-aligned action cluster. |

## overlay

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `CommandPalette` | `my-you-eye` | — | Basic, With groups, Descriptions and links, Stress, Translated |
| `ContextMenu` | `my-you-eye` | — | Row menu, Icon sizing, Close on scroll, Stress |
| `Dialog` | `my-you-eye` | size: full / lg / **md** / sm / xl | Sizes, Edge to edge on a phone, Form example, Scrolling body, Without DialogBody, Without close button, Starts with a picked segment, Stress |
| `Drawer` | `my-you-eye` | — | Left & Right, Sizes, Bottom sheet, Full-height sheet, Full-bleed player, Drag from buttons, Close label, Whole window, Without outline, Full width, Stress |
| `DropdownMenu` | `my-you-eye` | — | Default, With submenu, Submenu with icons, Icon sizing, Checkbox items, Radio items, Trailing slot, Media and description, Close on scroll, Stress |
| `FindWidget` | `my-you-eye` | — | Live demo over sample text, Stress, Translated |
| `Popover` | `my-you-eye` | — | Anchored to a field, Default, Hint, Positioning, Close on scroll, Second window, With close button |
| `Tooltip` | `my-you-eye` | — | Directions, Alignment, On a menu trigger, Inside a dialog, Long help text, Line breaks, Stress |

### overlay — props

#### `CommandPalette`

| Prop | Type | Description |
|---|---|---|
| `open` | `boolean` | Whether the palette dialog is shown; controlled only. |
| `onOpenChange` | `(open: boolean) => void` | Called with false on Escape, outside click or after a selection. |
| `actions` | `CommandAction[]` | All commands that can be listed and selected. |
| `onSelect` | `(action: CommandAction, event?: React.MouseEvent \| React.KeyboardEvent) => void` | `event` is the click or key press; on a row with `href`, `event.preventDefault()` stops the navigation. |
| `onQueryChange?` | `(query: string) => void` | Called as the search text changes, also with "" when reopening clears it. |
| `filter?` | `boolean` | Default true. `false` shows `actions` as given, unfiltered and in order: for results searched elsewhere. |
| `placeholder?` | `string` | Hint in the search field; default "Search commands...". |
| `emptyText?` | `string` | Shown when no action matches; default "No results found". |
| `groups?` | `{ label: string; actionIds: string[] }[]` | Headed sections by action id; when given, actions in no group are not shown. |
| `label?` | `string` | Accessible name of the dialog, the search field and the list. |
| `resultsLabel?` | `(count: number) => string` | The result count read aloud as the search changes. |

#### `ContextMenu`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`.

| Prop | Type | Description |
|---|---|---|
| `children?` | `React.ReactNode \| undefined` | — |
| `open?` | `boolean \| undefined` | — |
| `onOpenChange?` | `{ bivarianceHack(open: boolean): void; }['bivarianceHack'] \| undefined` | — |
| `dir?` | `Direction \| undefined` | — |
| `modal?` | `boolean \| undefined` | — |

##### `ContextMenuContent`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Content>`.

| Prop | Type | Description |
|---|---|---|
| `closeOnScroll?` | `boolean` | Close when an ancestor of the trigger area (the page included) scrolls; never for a scroll inside the menu. |
| `asChild?` | `boolean \| undefined` | — |
| `align?` | `Align \| undefined` | — |
| `updatePositionStrategy?` | `UpdatePositionStrategy \| undefined` | — |
| `side?` | `Side \| undefined` | — |
| `sideOffset?` | `number \| undefined` | — |
| `alignOffset?` | `number \| undefined` | — |
| `arrowPadding?` | `number \| undefined` | — |
| `avoidCollisions?` | `boolean \| undefined` | — |
| `collisionBoundary?` | `Boundary \| Boundary[] \| undefined` | — |
| `collisionPadding?` | `number \| Partial<Record<Side, number>> \| undefined` | — |
| `collisionStrategy?` | `CollisionStrategy \| undefined` | — |
| `sticky?` | `Sticky \| undefined` | — |
| `hideWhenDetached?` | `boolean \| undefined` | — |
| `onCloseAutoFocus?` | `FocusScopeProps['onUnmountAutoFocus'] \| undefined` | Event handler called when auto-focusing on close. |
| `loop?` | `RovingFocusGroupProps['loop'] \| undefined` | Whether keyboard navigation should loop around |
| `onEscapeKeyDown?` | `DismissableLayerProps['onEscapeKeyDown'] \| undefined` | — |
| `onPointerDownOutside?` | `DismissableLayerProps['onPointerDownOutside'] \| undefined` | — |
| `onFocusOutside?` | `DismissableLayerProps['onFocusOutside'] \| undefined` | — |
| `onInteractOutside?` | `DismissableLayerProps['onInteractOutside'] \| undefined` | — |
| `forceMount?` | `true \| undefined` | Used to force mounting when more control is needed. |

##### `ContextMenuItem`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Item>`.

| Prop | Type | Description |
|---|---|---|
| `disabled?` | `boolean \| undefined` | — |
| `onSelect?` | `{ bivarianceHack(event: Event): void; }['bivarianceHack'] \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `textValue?` | `string \| undefined` | — |
| `destructive?` | `boolean` | Draw the item in the danger colour; default false. |
| `sizeIcons?` | `boolean` | Size bare svg icons to 16px, non-shrinking; an icon with its own size class keeps it. |

##### `ContextMenuSeparator`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Separator>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `ContextMenuTrigger`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Trigger>`.

| Prop | Type | Description |
|---|---|---|
| `disabled?` | `boolean \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |

#### `Dialog`

| Prop | Type | Description |
|---|---|---|
| `children?` | `React.ReactNode \| undefined` | — |
| `open?` | `boolean \| undefined` | — |
| `defaultOpen?` | `boolean \| undefined` | — |
| `onOpenChange?` | `{ bivarianceHack(open: boolean): void; }['bivarianceHack'] \| undefined` | — |
| `modal?` | `boolean \| undefined` | — |

##### `DialogBody`

The scrolling middle of a tall dialog (its presence switches DialogContent to a flex column via `:has()`; without it the content stays a block box and the whole dialog scrolls past the cap): sits between DialogHeader and DialogFooter, which stay fixed while this region scrolls once DialogContent re…

Also accepts everything from `React.HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `fade?` | `boolean` | Fade the top/bottom edges so the region reads as scrollable (same mask as ScrollArea `fade`). |

##### `DialogClose`

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `DialogContent`

Variants (**default**): size: full / lg / **md** / sm / xl

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Content>`, `VariantProps<typeof dialogContentVariants>`.

| Prop | Type | Description |
|---|---|---|
| `showClose?` | `boolean` | Render the top-right close button. |
| `closeLabel?` | `string` | Accessible name of the built-in close button. |
| `asChild?` | `boolean \| undefined` | — |
| `onOpenAutoFocus?` | `FocusScopeProps['onMountAutoFocus'] \| undefined` | Event handler called when auto-focusing on open. |
| `onCloseAutoFocus?` | `FocusScopeProps['onUnmountAutoFocus'] \| undefined` | Event handler called when auto-focusing on close. |
| `onEscapeKeyDown?` | `{ bivarianceHack(event: KeyboardEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when the escape key is down. |
| `onPointerDownOutside?` | `{ bivarianceHack(event: PointerDownOutsideEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. |
| `onFocusOutside?` | `{ bivarianceHack(event: FocusOutsideEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when the focus moves outside of the `DismissableLayer`. |
| `onInteractOutside?` | `{ bivarianceHack(event: PointerDownOutsideEvent \| FocusOutsideEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when an interaction happens outside the `DismissableLayer`. |
| `forceMount?` | `true \| undefined` | Used to force mounting when more control is needed. |
| `deferPointerDownOutside?` | `boolean \| undefined` | When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal. |

##### `DialogDescription`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Description>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `DialogFooter`

Also accepts everything from `React.HTMLAttributes<HTMLDivElement>`.

##### `DialogHeader`

Also accepts everything from `React.HTMLAttributes<HTMLDivElement>`.

##### `DialogTitle`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Title>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `DialogTrigger`

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

#### `Drawer`

| Prop | Type | Description |
|---|---|---|
| `children?` | `React.ReactNode \| undefined` | — |
| `open?` | `boolean \| undefined` | — |
| `defaultOpen?` | `boolean \| undefined` | — |
| `onOpenChange?` | `{ bivarianceHack(open: boolean): void; }['bivarianceHack'] \| undefined` | — |
| `modal?` | `boolean \| undefined` | — |

##### `DrawerBody`

Also accepts everything from `React.HTMLAttributes<HTMLDivElement>`.

##### `DrawerClose`

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `DrawerContent`

Variants (**default**): size: auto / full / lg / **md** / screen / sm

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Content>`, `VariantProps<typeof drawerContentVariants>`.

| Prop | Type | Description |
|---|---|---|
| `side?` | `"left" \| "right" \| "bottom"` | Edge the drawer slides from. |
| `width?` | `"default" \| "full"` | Bottom only: `"full"` removes the 42rem width cap and the centring, for every height (`size`). |
| `bordered?` | `boolean` | Bottom only: draw the sheet's outline (top, left, right). |
| `showClose?` | `boolean` | Render the top-right close button. |
| `closeLabel?` | `string` | Accessible name of the built-in close button. |
| `grabber?` | `boolean \| "overlay"` | Bottom only: show a grab handle. `true` (default) puts it in its own strip above the content; `"overlay"` draws it over the top of the content (a translucent dark pill with a light edge, legible on any image or theme) so a full-bleed cover can run to the sheet's top edge. |
| `swipeToDismiss?` | `boolean` | Bottom only: drag down to dismiss (>96px, or a flick: >24px and >0.6px/ms over the last 80ms). |
| `dragArea?` | `"header" \| "content"` | Bottom only: where the dismiss drag may start. `"header"` (default): the handle and `DrawerHeader`. `"content"`: anywhere in the sheet, for a mostly vertical downward drag, but only while the scroll container under the pointer is at its top (otherwise it scrolls). |
| `asChild?` | `boolean \| undefined` | — |
| `onOpenAutoFocus?` | `FocusScopeProps['onMountAutoFocus'] \| undefined` | Event handler called when auto-focusing on open. |
| `onCloseAutoFocus?` | `FocusScopeProps['onUnmountAutoFocus'] \| undefined` | Event handler called when auto-focusing on close. |
| `onEscapeKeyDown?` | `{ bivarianceHack(event: KeyboardEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when the escape key is down. |
| `onPointerDownOutside?` | `{ bivarianceHack(event: PointerDownOutsideEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. |
| `onFocusOutside?` | `{ bivarianceHack(event: FocusOutsideEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when the focus moves outside of the `DismissableLayer`. |
| `onInteractOutside?` | `{ bivarianceHack(event: PointerDownOutsideEvent \| FocusOutsideEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when an interaction happens outside the `DismissableLayer`. |
| `forceMount?` | `true \| undefined` | Used to force mounting when more control is needed. |
| `deferPointerDownOutside?` | `boolean \| undefined` | When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal. |

##### `DrawerDescription`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Description>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `DrawerFooter`

Also accepts everything from `React.HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `divider?` | `boolean` | Draw the line above the footer. |

##### `DrawerHeader`

Also accepts everything from `React.HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `divider?` | `boolean` | Draw the line under the header. |

##### `DrawerTitle`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Title>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `DrawerTrigger`

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

#### `DropdownMenu`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`.

| Prop | Type | Description |
|---|---|---|
| `children?` | `React.ReactNode \| undefined` | — |
| `dir?` | `Direction \| undefined` | — |
| `open?` | `boolean \| undefined` | — |
| `defaultOpen?` | `boolean \| undefined` | — |
| `onOpenChange?` | `{ bivarianceHack(open: boolean): void; }['bivarianceHack'] \| undefined` | — |
| `modal?` | `boolean \| undefined` | — |

##### `DropdownMenuCheckboxItem`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof CheckboxItem>`.

| Prop | Type | Description |
|---|---|---|
| `destructive?` | `boolean` | Draw the row in the danger colour; default false. |
| `sizeIcons?` | `boolean` | Size bare svg icons to 16px, non-shrinking (default true, see DropdownMenuItem). |
| `trailing?` | `ReactNode` | Content at the end of the row, such as a shortcut. |
| `closeOnSelect?` | `boolean` | Keep the menu open after toggling (default true = close, the Radix default). |
| `checked?` | `CheckedState \| undefined` | — |
| `disabled?` | `boolean \| undefined` | — |
| `onSelect?` | `{ bivarianceHack(event: Event): void; }['bivarianceHack'] \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `onCheckedChange?` | `{ bivarianceHack(checked: boolean): void; }['bivarianceHack'] \| undefined` | — |
| `textValue?` | `string \| undefined` | — |

##### `DropdownMenuContent`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Content>`.

| Prop | Type | Description |
|---|---|---|
| `closeOnScroll?` | `boolean` | Close when an ancestor of the trigger (the page included) scrolls; never for a scroll inside the menu. |
| `asChild?` | `boolean \| undefined` | — |
| `align?` | `Align \| undefined` | — |
| `updatePositionStrategy?` | `UpdatePositionStrategy \| undefined` | — |
| `side?` | `Side \| undefined` | — |
| `sideOffset?` | `number \| undefined` | — |
| `alignOffset?` | `number \| undefined` | — |
| `arrowPadding?` | `number \| undefined` | — |
| `avoidCollisions?` | `boolean \| undefined` | — |
| `collisionBoundary?` | `Boundary \| Boundary[] \| undefined` | — |
| `collisionPadding?` | `number \| Partial<Record<Side, number>> \| undefined` | — |
| `collisionStrategy?` | `CollisionStrategy \| undefined` | — |
| `sticky?` | `Sticky \| undefined` | — |
| `hideWhenDetached?` | `boolean \| undefined` | — |
| `onCloseAutoFocus?` | `FocusScopeProps['onUnmountAutoFocus'] \| undefined` | Event handler called when auto-focusing on close. |
| `loop?` | `RovingFocusGroupProps['loop'] \| undefined` | Whether keyboard navigation should loop around |
| `onEscapeKeyDown?` | `DismissableLayerProps['onEscapeKeyDown'] \| undefined` | — |
| `onPointerDownOutside?` | `DismissableLayerProps['onPointerDownOutside'] \| undefined` | — |
| `onFocusOutside?` | `DismissableLayerProps['onFocusOutside'] \| undefined` | — |
| `onInteractOutside?` | `DismissableLayerProps['onInteractOutside'] \| undefined` | — |
| `forceMount?` | `true \| undefined` | Used to force mounting when more control is needed. |

##### `DropdownMenuItem`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Item>`.

| Prop | Type | Description |
|---|---|---|
| `destructive?` | `boolean` | Draw the row in the danger colour; default false. |
| `sizeIcons?` | `boolean` | Size bare svg icons inside the row to 16px (`size-4`, non-shrinking), so an icon needs no class of its own. |
| `trailing?` | `ReactNode` | Content pushed to the end of the row (shortcut, direction arrow). |
| `media?` | `ReactNode` | Leading slot sized for a 32px tile (icon tile, avatar, device glyph). |
| `description?` | `ReactNode` | Second line under the label (`text-xs text-muted`, truncates). |
| `disabled?` | `boolean \| undefined` | — |
| `onSelect?` | `{ bivarianceHack(event: Event): void; }['bivarianceHack'] \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `textValue?` | `string \| undefined` | — |

##### `DropdownMenuLabel`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Label>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `DropdownMenuRadioGroup`

| Prop | Type | Description |
|---|---|---|
| `value?` | `string \| undefined` | — |
| `onValueChange?` | `{ bivarianceHack(value: string): void; }['bivarianceHack'] \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |

##### `DropdownMenuRadioItem`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof RadioItem>`.

| Prop | Type | Description |
|---|---|---|
| `destructive?` | `boolean` | Draw the row in the danger colour; default false. |
| `sizeIcons?` | `boolean` | Size bare svg icons to 16px, non-shrinking (default true, see DropdownMenuItem). |
| `trailing?` | `ReactNode` | Content at the end of the row, such as a shortcut. |
| `value` | `string` | — |
| `disabled?` | `boolean \| undefined` | — |
| `onSelect?` | `{ bivarianceHack(event: Event): void; }['bivarianceHack'] \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `textValue?` | `string \| undefined` | — |

##### `DropdownMenuSeparator`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Separator>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `DropdownMenuTrigger`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Trigger>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `DropdownSubmenu`

| Prop | Type | Description |
|---|---|---|
| `children?` | `React.ReactNode \| undefined` | — |
| `open?` | `boolean \| undefined` | — |
| `defaultOpen?` | `boolean \| undefined` | — |
| `onOpenChange?` | `{ bivarianceHack(open: boolean): void; }['bivarianceHack'] \| undefined` | — |

##### `DropdownSubmenuContent`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof SubContent>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |
| `align?` | `AlignSubContent \| undefined` | Controls the direction the subcontent appears from its anchor menu item Default: start |
| `updatePositionStrategy?` | `UpdatePositionStrategy \| undefined` | — |
| `sideOffset?` | `number \| undefined` | — |
| `alignOffset?` | `number \| undefined` | — |
| `arrowPadding?` | `number \| undefined` | — |
| `avoidCollisions?` | `boolean \| undefined` | — |
| `collisionBoundary?` | `Boundary \| Boundary[] \| undefined` | — |
| `collisionPadding?` | `number \| Partial<Record<Side, number>> \| undefined` | — |
| `collisionStrategy?` | `CollisionStrategy \| undefined` | — |
| `sticky?` | `Sticky \| undefined` | — |
| `hideWhenDetached?` | `boolean \| undefined` | — |
| `loop?` | `RovingFocusGroupProps['loop'] \| undefined` | Whether keyboard navigation should loop around |
| `onEscapeKeyDown?` | `DismissableLayerProps['onEscapeKeyDown'] \| undefined` | — |
| `onPointerDownOutside?` | `DismissableLayerProps['onPointerDownOutside'] \| undefined` | — |
| `onFocusOutside?` | `DismissableLayerProps['onFocusOutside'] \| undefined` | — |
| `onInteractOutside?` | `DismissableLayerProps['onInteractOutside'] \| undefined` | — |
| `forceMount?` | `true \| undefined` | Used to force mounting when more control is needed. |

##### `DropdownSubmenuTrigger`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof SubTrigger>`.

| Prop | Type | Description |
|---|---|---|
| `disabled?` | `boolean \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `textValue?` | `string \| undefined` | — |

#### `FindWidget`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onClose">`.

| Prop | Type | Description |
|---|---|---|
| `query` | `string` | Search text; controlled only. |
| `onQueryChange` | `(query: string) => void` | Called as the search text is typed. |
| `matchCount?` | `number` | Total matches for the current query; omit renders no counter. |
| `activeMatch?` | `number` | Zero-based active match; rendered as "activeMatch + 1 of matchCount". |
| `replaceable?` | `boolean` | Render the replace row (gate it off yourself for read-only surfaces). |
| `replaceValue?` | `string` | Replacement text; controlled, shown when `replaceable`. |
| `onReplaceValueChange?` | `(value: string) => void` | Called as the replacement text is typed. |
| `options` | `FindOptions` | Which of case-sensitive, whole-word and regex are on. |
| `onOptionsChange?` | `(options: FindOptions) => void` | Called with the new options when a toggle is pressed. |
| `onNext?` | `() => void` | Called by the next button and Enter in the search field. |
| `onPrevious?` | `() => void` | Called by the previous button and Shift+Enter in the search field. |
| `onReplace?` | `() => void` | Called to replace the active match; without it the button is disabled. |
| `onReplaceAll?` | `() => void` | Called to replace every match; without it the button is disabled. |
| `onClose` | `() => void` | Called by the close button and Escape. |
| `labels?` | `FindWidgetLabels` | Words to show and read in place of the English ones. |

#### `Popover`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Root>`.

| Prop | Type | Description |
|---|---|---|
| `children?` | `React.ReactNode \| undefined` | — |
| `open?` | `boolean \| undefined` | — |
| `defaultOpen?` | `boolean \| undefined` | — |
| `onOpenChange?` | `{ bivarianceHack(open: boolean): void; }['bivarianceHack'] \| undefined` | — |
| `modal?` | `boolean \| undefined` | — |

##### `PopoverAnchor`

Positions `PopoverContent` against an element that is not the trigger (for example a text field a suggestion list opens under).

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Anchor>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |
| `virtualRef?` | `React.RefObject<Measurable \| null> \| undefined` | — |

##### `PopoverClose`

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

##### `PopoverContent`

The floating panel.

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Content>`.

| Prop | Type | Description |
|---|---|---|
| `closeOnScroll?` | `boolean` | Close when an ancestor of the trigger (the page included) scrolls; never for a scroll inside the popup. |
| `kind?` | `"dialog" \| "hint"` | "hint" is for text alone (an (i) that opens on a tap): `role="tooltip"`, the focus stays where it is, and the trigger is described by the text while it is open, with no `aria-haspopup`. |
| `asChild?` | `boolean \| undefined` | — |
| `align?` | `Align \| undefined` | — |
| `updatePositionStrategy?` | `UpdatePositionStrategy \| undefined` | — |
| `onOpenAutoFocus?` | `FocusScopeProps['onMountAutoFocus'] \| undefined` | Event handler called when auto-focusing on open. |
| `side?` | `Side \| undefined` | — |
| `sideOffset?` | `number \| undefined` | — |
| `alignOffset?` | `number \| undefined` | — |
| `arrowPadding?` | `number \| undefined` | — |
| `avoidCollisions?` | `boolean \| undefined` | — |
| `collisionBoundary?` | `Boundary \| Boundary[] \| undefined` | — |
| `collisionPadding?` | `number \| Partial<Record<Side, number>> \| undefined` | — |
| `collisionStrategy?` | `CollisionStrategy \| undefined` | — |
| `sticky?` | `Sticky \| undefined` | — |
| `hideWhenDetached?` | `boolean \| undefined` | — |
| `onCloseAutoFocus?` | `FocusScopeProps['onUnmountAutoFocus'] \| undefined` | Event handler called when auto-focusing on close. |
| `onEscapeKeyDown?` | `{ bivarianceHack(event: KeyboardEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when the escape key is down. |
| `onPointerDownOutside?` | `{ bivarianceHack(event: PointerDownOutsideEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when the a `pointerdown` event happens outside of the `DismissableLayer`. |
| `onFocusOutside?` | `{ bivarianceHack(event: FocusOutsideEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when the focus moves outside of the `DismissableLayer`. |
| `onInteractOutside?` | `{ bivarianceHack(event: PointerDownOutsideEvent \| FocusOutsideEvent): void; }['bivarianceHack'] \| undefined` | Event handler called when an interaction happens outside the `DismissableLayer`. |
| `forceMount?` | `true \| undefined` | Used to force mounting when more control is needed. |
| `deferPointerDownOutside?` | `boolean \| undefined` | When `true`, a `'pointerdown'` event outside of the layered element will wait for the interaction's click event before dispatching, allowing third-party code to stop propagation of later events and cancel dismissal. |
| `loopFocus?` | `FocusScopeProps['loop'] \| undefined` | When `true`, tabbing from the last item will focus the first tabbable and shift+tab from the first item will focus the last tabbable. |

##### `PopoverTrigger`

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Trigger>`.

| Prop | Type | Description |
|---|---|---|
| `asChild?` | `boolean \| undefined` | — |

#### `Tooltip`

| Prop | Type | Description |
|---|---|---|
| `content` | `string` | Bubble text; an empty string renders the child without a tooltip. |
| `side?` | `"top" \| "right" \| "bottom" \| "left"` | Side of the trigger the bubble opens on; default "top". |
| `align?` | `ContentProps["align"]` | Where along `side` the bubble sits. |
| `collisionPadding?` | `ContentProps["collisionPadding"]` | Room kept between the bubble and the window's edges, in px. |
| `sideOffset?` | `ContentProps["sideOffset"]` | Distance from the trigger, in px. |
| `alignOffset?` | `ContentProps["alignOffset"]` | Shift along `side` away from the `align` edge, in px (not with "center"). |
| `children` | `React.ReactNode` | The trigger element; it needs a `TooltipProvider` higher up. |

##### `TooltipContent`

The tooltip bubble, for a composed tooltip.

Also accepts everything from `React.ComponentPropsWithoutRef<typeof Content>`.

| Prop | Type | Description |
|---|---|---|
| `aria-label?` | `string \| undefined` | A more descriptive label for accessibility purpose |
| `asChild?` | `boolean \| undefined` | — |
| `align?` | `Align \| undefined` | — |
| `updatePositionStrategy?` | `UpdatePositionStrategy \| undefined` | — |
| `side?` | `Side \| undefined` | — |
| `sideOffset?` | `number \| undefined` | — |
| `alignOffset?` | `number \| undefined` | — |
| `arrowPadding?` | `number \| undefined` | — |
| `avoidCollisions?` | `boolean \| undefined` | — |
| `collisionBoundary?` | `Boundary \| Boundary[] \| undefined` | — |
| `collisionPadding?` | `number \| Partial<Record<Side, number>> \| undefined` | — |
| `collisionStrategy?` | `CollisionStrategy \| undefined` | — |
| `sticky?` | `Sticky \| undefined` | — |
| `hideWhenDetached?` | `boolean \| undefined` | — |
| `onEscapeKeyDown?` | `DismissableLayerProps['onEscapeKeyDown'] \| undefined` | Event handler called when the escape key is down. |
| `onPointerDownOutside?` | `DismissableLayerProps['onPointerDownOutside'] \| undefined` | Event handler called when the a `pointerdown` event happens outside of the `Tooltip`. |
| `forceMount?` | `true \| undefined` | Used to force mounting when more control is needed. |

##### `TooltipProvider`

Radix's Provider, also noting its delays for triggers in another window.

Also accepts everything from `React.ComponentProps<typeof Provider>`.

| Prop | Type | Description |
|---|---|---|
| `children` | `React.ReactNode` | — |
| `delayDuration?` | `number \| undefined` | The duration from when the pointer enters the trigger until the tooltip gets opened. |
| `skipDelayDuration?` | `number \| undefined` | How much time a user has to enter another trigger without incurring a delay again. |
| `disableHoverableContent?` | `boolean \| undefined` | When `true`, trying to hover the content will result in the tooltip closing as the pointer leaves the trigger. |

## patterns

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `ChoiceCard` | `my-you-eye` | — | Basic, With leading action, Toggle, Media, radius, padding and hover, Padding step, mediaGap and aria-label, Badge after the title, As links, Disabled, layout="tile", Stress |
| `Comparison` | `my-you-eye` | — | Side-by-side, Wipe (draggable), Wipe — progress-driven, Stress |
| `ConfirmDialog` | `my-you-eye` | — | Variants, Custom labels, Body slot, Without close button, Stress |
| `FileTree` | `my-you-eye` | — | Project tree with git status, Compact density |
| `FormField` | `my-you-eye` | — | Default, With hint, Required with error, Pickers, Warning and rich hints, Inline layout, Inset layout, Stress |
| `FormGrid` | `my-you-eye` | — | Label widths, Stress |
| `KeyValueEditor` | `my-you-eye` | — | Headers with presets, Environment variables, Container width, Empty and disabled, Stress |
| `PageShell` | `my-you-eye` | — | Default, With actions |
| `SelectionBar` | `my-you-eye` | variant: **bar** / plain<br>size: **md** / sm | Top bar, Inline above a list, With a table, Overflow, Custom label, Menu action, Select all icon, semibold count, gap="responsive" and countMaxWidth="none", Stress, Translated |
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
| `onSelectedChange?` | `(selected: boolean) => void` | Toggle mode: called with the new state when the card is clicked. |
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
| `badge?` | `ReactNode` | Small mark such as a `Badge`, placed by `badgePlacement`. |
| `badgePlacement?` | `"end" \| "title"` | "end" (default): the badge sits at the row's end. "title": right after the title, 8px away. |
| `description?` | `ReactNode` | Wraps anywhere; becomes the radio's accessible description. |
| `footer?` | `ReactNode` | Pinned to the card's bottom (`mt-auto`) so footers align across a grid row. |
| `className?` | `string` | Class for the card (outer element); the radio overlay is internal. |
| `checked?` | `boolean \| undefined` | — |
| `required?` | `boolean \| undefined` | — |

##### `ChoiceCardGroup`

Single-choice group of `ChoiceCard`s on the Radix RadioGroup: one tab stop, arrow keys move AND select, Space selects.

Also accepts everything from `ComponentPropsWithoutRef<typeof Root>`.

| Prop | Type | Description |
|---|---|---|
| `empty?` | `ReactNode` | Shown instead of the group when it has no cards. |
| `value?` | `string \| null \| undefined` | — |
| `defaultValue?` | `string \| undefined` | — |
| `disabled?` | `React.ComponentPropsWithoutRef<typeof Radio>['disabled'] \| undefined` | — |
| `form?` | `React.ComponentPropsWithoutRef<typeof Radio>['form'] \| undefined` | — |
| `name?` | `RadioGroupContextValue['name'] \| undefined` | — |
| `required?` | `React.ComponentPropsWithoutRef<typeof Radio>['required'] \| undefined` | — |
| `dir?` | `RovingFocusGroupProps['dir'] \| undefined` | — |
| `onValueChange?` | `RadioGroupContextValue['onValueChange'] \| undefined` | — |
| `asChild?` | `boolean \| undefined` | — |
| `loop?` | `RovingFocusGroupProps['loop'] \| undefined` | — |
| `orientation?` | `RovingFocusGroupProps['orientation'] \| undefined` | — |

#### `Comparison`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange">`.

| Prop | Type | Description |
|---|---|---|
| `before` | `ReactNode` | First content: the left column, or the part left of the divider. |
| `after` | `ReactNode` | Second content: the right column, or the part right of the divider. |
| `beforeLabel?` | `string` | Badge over `before`; none when omitted. |
| `afterLabel?` | `string` | Badge over `after`; none when omitted. |
| `dividerLabel?` | `string` | Accessible name of the "wipe" divider; default "Comparison divider". |
| `mode?` | `"side-by-side" \| "wipe"` | "side-by-side" (default): two columns. "wipe": both stacked in one box with a draggable divider, `before` shown left of it and `after` right of it (physical sides, also under `dir="rtl"`), each under its own label. |
| `value?` | `number` | Controlled divider position, 0-100 percent from the left, i.e. how much of `before` shows (wipe mode only). |
| `defaultValue?` | `number` | Uncontrolled initial divider position, 0-100 percent from the left. |
| `onValueChange?` | `(value: number) => void` | Wipe mode: called with the divider position (0-100) as the user moves it. |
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
| `data` | `FileTreeNode[]` | Root files and folders. |
| `className?` | `string` | Extra classes for the tree. |
| `onToggle?` | `(id: string) => void` | Called with the id of the folder being opened or closed. |
| `density?` | `"normal" \| "compact"` | Row spacing; default "normal", wins over `variant`. |
| `defaultExpandedDepth?` | `number` | Levels open on first render when uncontrolled; default 1. |
| `expandedKeys?` | `Set<string>` | Controlled set of open node ids; update it from `onToggle`. |
| `indent?` | `IndentSize \| number` | "sm" \| "md" \| "lg", mapped to --grid-unit multiples (12 / 16 / 24px). |

#### `FormField`

| Prop | Type | Description |
|---|---|---|
| `label` | `string` | Visible label of the control. |
| `error?` | `string` | Error message under the control; also marks the control invalid and hides `hint`. |
| `hint?` | `ReactNode` | Help under the control, linked through `aria-describedby`; may hold a link or other markup. |
| `hintTone?` | `"muted" \| "warning"` | "muted" (default) or "warning": warning-coloured text with an icon. |
| `hintIcon?` | `ReactNode` | Icon before the hint. `hintTone="warning"` shows a warning triangle when unset. |
| `required?` | `boolean` | Add a " *" to the label; does not set `required` on the control. |
| `layout?` | `"stacked" \| "inline" \| "inset"` | "stacked" (default): label above control. "inline": from the `sm` breakpoint the field becomes a two-column subgrid row (label \| control, hint/error under the control) and must sit inside a `FormGrid` (or any grid defining two columns). |
| `className?` | `string` | Extra classes for the field's wrapper. |
| `children` | `ReactNode` | A single control element, which receives `id` and the ARIA attributes. |

#### `FormGrid`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `labelWidth?` | `"sm" \| "md" \| "lg"` | Label column width from the `sm` breakpoint up. |

#### `KeyValueEditor`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onChange" \| "children">`.

| Prop | Type | Description |
|---|---|---|
| `rows` | `KeyValueRow[]` | The name and value pairs; controlled only. |
| `onChange` | `(rows: KeyValueRow[]) => void` | Called with the whole new list after an edit, add or removal. |
| `presets?` | `KeyValuePreset[]` | Chips that add several well-known names at once. |
| `isSecret?` | `(name: string) => boolean` | Whether the value of a row with this name is masked (and handled as a stored secret). |
| `addLabel?` | `string` | Text of the add chip (write it as an action, "Add header", for screen readers). |
| `nameLabel?` | `string` | Accessible name and placeholder of every name field. |
| `valueLabel?` | `string` | Accessible name and placeholder of every value field. |
| `removeLabel?` | `string` | Prefix of each remove button's accessible name; the row's name (or number) follows. |
| `savedLabel?` | `string` | Placeholder of a saved secret's empty value field. |
| `duplicates?` | `"allow" \| "flag"` | "allow" (default): the same name may appear on several rows (HTTP headers can repeat). "flag": rows that repeat a name (case-insensitive) get an invalid name field. |
| `emptyState?` | `ReactNode` | Shown in place of the rows when there are none. |
| `disabled?` | `boolean` | Disable every field, chip and button; default false. |

#### `PageShell`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `title` | `string` | Page heading (`h1`); this replaces the native hover `title` attribute. |
| `description?` | `string` | Muted line under the heading. |
| `actions?` | `ReactNode` | Controls placed beside the heading. |

#### `SelectionBar`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`, `VariantProps<typeof selectionBarVariants>`.

| Prop | Type | Description |
|---|---|---|
| `count` | `number` | How many items are picked. 0 is a real state: "Nothing selected", actions disabled. |
| `total?` | `number` | How many could be picked; with `onSelectAll`, "Select all" shows while `count < total`. |
| `onClear` | `() => void` | The × button, and Esc while focus is inside the bar (or anywhere, with `escToClear`). |
| `actions?` | `SelectionBarAction[]` | Main actions as icon buttons, folded into the overflow menu when the bar is narrow. |
| `menu?` | `ReactNode` | Extra `DropdownMenuItem`s, below the folded actions and "Select all" in the overflow menu. |
| `onSelectAll?` | `() => void` | Adds "Select all" to the overflow menu while `count < total`. |
| `label?` | `(count: number, total?: number) => string` | Text of the count. |
| `clearLabel?` | `string` | Name and tooltip of the close button; default "Clear selection". |
| `selectAllLabel?` | `string` | Text of the select-all action; default "Select all". |
| `moreLabel?` | `string` | Name and tooltip of the overflow button; default "More actions". |
| `escToClear?` | `boolean` | Also clear on Esc from anywhere in the document (not only with focus in the bar). |
| `selectAllIcon?` | `ReactNode` | Shows "Select all" as a visible icon action (this icon, tooltip `selectAllLabel`) while `count < total`, instead of folding it into the overflow menu. |
| `gap?` | `"inline" \| "responsive"` | Gap between the bar's parts and between the action buttons. `inline` (default): 8px between the parts, 4px between actions. `responsive`: 4px while the bar itself is narrower than 24rem (a phone header), 8px from there up, everywhere; follows the bar's own width, not the viewport. |
| `countMaxWidth?` | `"60%" \| "none" \| (string & {})` | Cap of the close + count group. `"60%"` (default) leaves the actions room on a narrow bar; `"none"` lets the count take all the free width (it keeps a small minimum, truncates, and the actions fold into the menu before it shrinks further); any other CSS length or percentage is applied as `max-width… |
| `countWeight?` | `"medium" \| "semibold"` | Weight of the count text. |
| `closeIcon?` | `ReactNode` | Replaces the close (x) icon. |
| `moreIcon?` | `ReactNode` | Replaces the overflow (...) icon. |
| `actionsLabel?` | `string` | Accessible name of the bar (an `aria-label` does the same). |

#### `SequenceDiagram`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `participants` | `SequenceParticipant[]` | Lanes from left to right. |
| `items` | `SequenceItem[]` | Ordered messages and notes — order is both the vertical stacking order and the order `progress` reveals them in. |
| `activations?` | `SequenceActivation[]` | Busy bars drawn on lanes between two items. |
| `laneWidth?` | `number` | Lane (participant column) width in px. |
| `progress?` | `number` | 0→1 reveal progress, default 1 (fully drawn). |

#### `SidebarContainer`

Also accepts everything from `Omit<HTMLAttributes<HTMLElement>, "children">`.

| Prop | Type | Description |
|---|---|---|
| `label` | `string` | Header text and accessible name of the sidebar. |
| `headerActions?` | `ReactNode` | Trailing header icons (new-file, refresh…). |
| `width` | `number` | Controlled width in px — a property of the REGION, not of any one view, so views mounted into the shell share one width (#13). |
| `onWidthChange` | `(width: number) => void` | Called with the new width in px while the edge is dragged or keyed. |
| `collapsed` | `boolean` | Whether the sidebar is hidden (width 0); controlled. |
| `onCollapsedChange` | `(collapsed: boolean) => void` | Called when resizing collapses or reopens the sidebar. |
| `maxWidth?` | `number` | Resize ceiling. |
| `resizeLabel?` | `(label: string) => string` | Accessible name of the resize handle, given `label`; default "Resize {label} sidebar". |
| `children` | `ReactNode` | Sidebar content. |

#### `SplitPane`

| Prop | Type | Description |
|---|---|---|
| `node` | `SplitNode` | Root of the pane tree: a leaf, or a row or column branch with relative `sizes`. |
| `renderLeaf` | `(leaf: SplitLeaf) => ReactNode` | Draws one pane. |
| `onResize` | `(branchId: string, sizes: number[]) => void` | Called with a branch id and its new `sizes`; store them in `node` or nothing moves. |
| `onEqualize?` | `(branchId: string) => void` | Called on a divider double-click; without it `onResize` gets equal sizes. |
| `resizeLabel?` | `(first: number, second: number) => string` | Accessible name of the divider between panes `first` and `second` (1-based); default "Resize panes {first} and {second}". |
| `className?` | `string` | Applied to every BRANCH root (leaves are consumer-rendered). |

##### `DockOverlay`

| Prop | Type | Description |
|---|---|---|
| `edge` | `"bottom" \| "center" \| "left" \| "right" \| "top"` | Which half, or the whole, of the positioned parent to highlight as the drop target. |
| `className?` | `string` | Extra classes for the overlay. |

##### `ResizeHandle`

Also accepts everything from `Omit<HTMLAttributes<HTMLDivElement>, "onDrag" \| "onDragStart" \| "onDragEnd">`.

| Prop | Type | Description |
|---|---|---|
| `direction` | `"row" \| "column"` | Layout axis of the SPLIT the handle bisects — "row" means siblings sit side by side and the handle is a vertical line (aria-orientation "vertical"). |
| `onDragStart?` | `() => void` | Called when a pointer press starts a drag. |
| `onDrag` | `(deltaPx: number) => void` | Pointer drags report the cumulative px delta from where the pointer was pressed (0 at the press) along the split axis — NOT a per-frame delta, so handlers can be pure functions of the offset. |
| `onDragEnd?` | `() => void` | Called when the drag is released or cancelled. |
| `onDoubleClick?` | `() => void` | Conventionally "equalize the two neighbors". |

#### `StatCard`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `label` | `string` | What the number measures. |
| `value` | `ReactNode` | Widened from `string` to `ReactNode` so a caller can drop in a live numeric tween (e.g. `my-you-eye/motion`'s `CountUp`) instead of a static string — a plain string still works exactly as before (TODO.md D4's progress-in convention: StatCard itself stays a pure presentational component, no motion i… |
| `delta?` | `StatCardDelta` | Change badge: a signed number, or text with a `direction`; `positiveIsGood: false` flips a number's colour. |
| `icon?` | `ReactNode` | Decorative icon, placed by `align` and `iconPlacement`. |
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
| `items` | `StatGridItem[]` | One entry per tile. |
| `columns?` | `2 \| 3 \| 4 \| 5 \| 6 \| StatGridColumnMap` | A number = the count at the widest breakpoint, fewer at narrower widths (1 / 2 / n at `sm` and `lg`; default 4). |
| `gap?` | `StatGridGap` | Space between tiles: a spacing token (`tight` `inline` `stack` `panel`) or a step (`2.5` = 10px). |
| `tiles?` | `"default" \| "dashboard"` | `default` = every StatCard option keeps its own default. `dashboard` = one switch for a dense KPI board: 16px icon in the label's row, tabular numerals, label / value / detail / delta each on ONE line (ellipsis + title), a muted down / flat delta, delta preferred over detail, and a 14px footer gap. |
| `labelWrap?` | `StatCardProps["labelWrap"]` | "wrap" (default) or "truncate" to one line, for every tile's label. |
| `valueWrap?` | `StatCardProps["valueWrap"]` | "wrap" (default) or "truncate" to one line, for every tile's value. |
| `footerGap?` | `StatCardProps["footerGap"]` | Space above each footer: "md" (default, 12px) or "lg" (14px). |
| `iconPlacement?` | `StatCardProps["iconPlacement"]` | "beside" (default) the text column, or in the "label" row only. |
| `size?` | `"sm" \| "md" \| "lg"` | Forwarded to every StatCard. |
| `density?` | `"default" \| "compact"` | `default` = a bordered StatCard per item. `compact` = borderless inline figures (value `text-base font-semibold` over a muted `text-xs` label, tighter gap) for narrow settings rows; `size`, `delta`, `detail`, `footer`, `icon` and `sparkline` are not rendered in compact mode. |
| `responsive?` | `"viewport" \| "container"` | What `columns` responds to. `viewport` (default) = today's `sm:`/`lg:` breakpoints. `container` = the same steps driven by the grid's own width via container queries (`@sm` and `@2xl` of an `@container` wrapper), so a 3-column grid in a 400px sidebar on a wide screen does not claim three wide cards. |
| `align?` | `"start" \| "center" \| "end"` | Inline alignment of every tile's content (default, compact and StatCard). `start` (default), `center` or `end`; logical, so RTL-aware. |
| `iconSize?` | `StatCardProps["iconSize"]` | Forwarded to every StatCard (default density only). |
| `numerals?` | `StatCardProps["numerals"]` | "default" digits, or "tabular" so values line up across tiles. |
| `detailWrap?` | `StatCardProps["detailWrap"]` | "wrap" (default) or "truncate" to one line, for every detail. |
| `prefer?` | `StatCardProps["prefer"]` | With both `delta` and `detail`: show "both" (default) or only one. |

#### `Toolbar`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

| Prop | Type | Description |
|---|---|---|
| `leading?` | `ReactNode` | Content at the start of the row, such as a title. |
| `search?` | `ReactNode` | Search field slot, full width on narrow containers. |
| `filters?` | `ReactNode` | Filter controls slot after the search. |
| `actions?` | `ReactNode` | Action buttons slot at the end of the row. |
| `resultCount?` | `ReactNode` | Count text in the second row, announced politely when it changes. |
| `chips?` | `ToolbarFilterChip[]` | Active filters shown as removable chips in the second row. |
| `onClearAll?` | `() => void` | Shows a "Clear all" button beside the chips and is called by it. |
| `clearAllLabel?` | `string` | Text of the clear-all button; default "Clear all". |
| `removeFilterLabel?` | `(label: string) => string` | Accessible name of a chip's x button, given the chip label; default "Remove {label} filter". |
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
| `video` | `Video` | The Video presented step by step; its `meta` sets theme, appearance and font. |
| `className?` | `string` | Extra classes for the presenter's root. |
| `onStepChange?` | `(info: PresenterStepInfo) => void` | Called whenever the active step changes — for a consumer syncing their own chrome (e.g. a `SpeakerView` they've opened some other way) to Presenter's position. |

#### `SpeakerView`

| Prop | Type | Description |
|---|---|---|
| `video` | `Video` | The Video whose notes, narration and upcoming step are shown. |
| `sceneIndex` | `number` | Currently-showing scene, as an index into `video.scenes` — the same position `Presenter` (or a consumer's own `useSteps`-driven UI) is at. |
| `stepIndex` | `number` | Currently-showing step, as an index into that scene's own step list. |
| `className?` | `string` | Extra classes for the speaker view's root. |

#### `BulletScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `BulletSceneData` | A `kind: "bullets"` scene: optional heading and the bullets, revealed one per step. |

#### `ChartScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `ChartSceneData` | A `kind: "chart"` scene: chart data, titles and optional animation steps. |

#### `CodeDiff`

Also accepts everything from `Timing`.

| Prop | Type | Description |
|---|---|---|
| `from` | `string` | Source as it was before this diff. |
| `to` | `string` | Source after this diff. |
| `language?` | `string` | Highlight language for both sides; omit for plain text. |
| `header?` | `string` | Filename shown in the header tab, matching CodeBlock's header. |
| `className?` | `string` | Extra classes for the code block. |
| `delay?` | `Beat` | Frames (or a Beat) to wait before the animation starts. |
| `duration?` | `Beat` | Length of the animation itself. |
| `easing?` | `"in" \| "linear" \| "out" \| "standard"` | Named easing curve of the animation; cannot be combined with `spring`. |

#### `CodeScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `CodeSceneData` | A `kind: "code"` scene: starting code plus steps that edit, highlight or annotate it. |

#### `CompareScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `CompareSceneData` | A `kind: "compare"` scene: `before` and `after` panes and the `mode` (default "columns"). |

#### `DiagramScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `DiagramSceneData` | A `kind: "diagram"` scene: nodes, edges, groups and the steps that reveal and connect them. |

#### `OutroScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `OutroSceneData` | A `kind: "outro"` scene: title, subtitle, links and call to action. |

#### `SceneRenderer`

| Prop | Type | Description |
|---|---|---|
| `scene` | `Scene` | Any scene; its `kind` picks the scene component, and an unknown kind throws. |

#### `SequenceScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `SequenceSceneData` | A `kind: "sequence"` scene: participants and messages, shown one step each. |

#### `StatScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `StatSceneData` | A `kind: "stat"` scene: the stats, revealed one per step, in `columns` (default 4). |

#### `TerminalScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `TerminalSceneData` | A `kind: "terminal"` scene: terminal entries typed in step order, plus prompt and window settings. |

#### `TitleScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `TitleSceneData` | A `kind: "title"` scene: chapter label, title and subtitle, centred by default. |

#### `WalkthroughScene`

| Prop | Type | Description |
|---|---|---|
| `scene` | `WalkthroughSceneData` | A `kind: "walkthrough"` scene: a screenshot in a device frame and steps that spotlight parts of it. |

## typography

| Component | Tier | Variants (**default**) | Demos |
|---|---|---|---|
| `Typography & Tokens` | `my-you-eye` | — | Prose block, Font families, Text sizes, Colors, Radius & spacing |

### typography — props

#### `Typography & Tokens`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

##### `Typography`

Also accepts everything from `HTMLAttributes<HTMLDivElement>`.

## Other exports

Hooks, helpers, constants, variant objects, and components without a showcase page.

| Export | Entry | Kind | Signature | Description |
|---|---|---|---|---|
| `ALL_ANCHORS` | `my-you-eye` | constant | `AnchorName[]` | — |
| `ARROWHEADS` | `my-you-eye` | constant | `Record<ArrowheadShape, ArrowheadDef>` | — |
| `ARROWHEAD_SHAPES` | `my-you-eye` | constant | `ArrowheadShape[]` | — |
| `CHART_COLOR_TOKENS` | `my-you-eye` | constant | `readonly ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6", "chart-7", "chart-8"]` | The 8 categorical chart color slots, in fixed order. |
| `CHART_SEQUENTIAL_TOKENS` | `my-you-eye` | constant | `readonly ["chart-seq-1", "chart-seq-2", "chart-seq-3", "chart-seq-4", "chart-seq-5"]` | The 5-step sequential ramp (magnitude: heatmaps, choropleth-style fills). |
| `CORNER_ANCHORS` | `my-you-eye` | constant | `AnchorName[]` | — |
| `ConnectionLabelPortalContext` | `my-you-eye` | function | `(props: ProviderProps<SVGGElement \| null>): ReactNode` | When set (by `ConnectionLayer`), every edge's label `<foreignObject>` is portaled into this shared `<g>` instead of rendering inline where the edge's own `<path>` sits. |
| `DEFAULT_OVERSCAN` | `my-you-eye` | constant | `8` | — |
| `LiveInteractionContext` | `my-you-eye/scenes` | function | `(props: ProviderProps<LiveInteractionValue \| null>): ReactNode` | Internal — only src/present/ (Presenter.Stage.tsx) mounts a real provider on this. |
| `MIN_FRACTION` | `my-you-eye` | constant | `0.12` | — |
| `PlayerEmbed` | `my-you-eye/present/player` | component | see below | `<PlayerEmbed video={video} />` — scrubs the exact video timeline (the same `VideoRoot` composition `apps/video` renders to MP4) inside a `<Player>` in the browser. |
| `RemotionDriver` | `my-you-eye/motion/remotion` | component | see below | Video driver for `<MotionRoot mode="video" driver={RemotionDriver}>`. |
| `SIDE_ANCHORS` | `my-you-eye` | constant | `AnchorName[]` | — |
| `STAT_GRID_COLUMNS_CLASS` | `my-you-eye` | constant | `Record<4 \| 3 \| 2 \| 5 \| 6, string>` | — |
| `VIDEO_SIZES` | `my-you-eye/scenes` | constant | `Record<VideoSize, { width: number; height: number; }>` | Pixel dimensions each `VideoSize` resolves to. |
| `VideoRoot` | `my-you-eye/video` | component | see below | `<VideoRoot video={video} />` — the Remotion composition component for a whole `Video`. |
| `actionBarVariants` | `my-you-eye` | variants | position: static / **sticky**<br>variant: **elevated** / flat | — |
| `alertVariants` | `my-you-eye` | variants | variant: danger / **info** / note / success / tip / warning<br>size: lg / **md** / sm / xl | — |
| `anchorNormal` | `my-you-eye` | function | `(name: AnchorName): Point` | — |
| `anchorPoint` | `my-you-eye` | function | `(rect: AnchorRect, name: AnchorName, inset?: number): Point` | The point on `rect`'s border for `name`, pushed `inset` px outward along its normal. |
| `applyEasing` | `my-you-eye/motion` | function | `(t: number, name: EasingName): number` | Evaluate a named ease at t (clamped to [0,1] first — this function never overshoots, unlike springs.ts). |
| `applySpring` | `my-you-eye/motion` | function | `(t: number, name: SpringName): number` | Deterministic damped-harmonic-oscillator ease. t is normalized progress (0..1); the return value MAY overshoot past 1 or dip below 0 for "snappy"/"bouncy" — that overshoot is the entire visual point of a spring, so unlike easing.ts this function is intentionally not clamped to [0,1] internally. use… |
| `assertVideo` | `my-you-eye/scenes` | function | `(video: unknown): Video` | Validates `video` and throws with every error message listed if any `severity: "error"` issue is found (warnings never throw). |
| `avatarVariants` | `my-you-eye` | variants | size: lg / **md** / sm | — |
| `badgeVariants` | `my-you-eye` | variants | variant: danger / **neutral** / primary / success / warning<br>tone: soft / **solid**<br>size: control / count / **md** / sm | — |
| `blurExpr` | `my-you-eye/motion` | function | `(token: BlurToken): string` | — |
| `buildSequence` | `my-you-eye/motion` | function | `(steps: SequenceStepInput[], fps: number, pace?: Pace): Record<string, SequenceRange>` | Pure timeline-building logic — no hooks, no React. |
| `buttonGroupVariants` | `my-you-eye` | variants | size: 36 / **md** / sm<br>variant: **default** / tint<br>outline: group / **items** | — |
| `buttonVariants` | `my-you-eye` | variants | variant: danger / dashed / dashed-row / ghost / ghost-danger / ghost-soft / **primary** / secondary<br>size: compact / icon / icon-lg / icon-sm / icon-xs / lg / **md** / row / sm / xs<br>shape: **default** / round | — |
| `cameraTransform` | `my-you-eye/motion` | function | `(rect: CameraRect, zoom: number, containerWidth: number, containerHeight: number): { panX: number; panY: number; }` | Pan translate that centers `rect` at `zoom` inside the container — the scene layer's `transform-origin` must be `0 0` for this to be correct. |
| `cardContentVariants` | `my-you-eye` | variants | size: lg / **md** / sm | — |
| `cardFooterVariants` | `my-you-eye` | variants | size: lg / **md** / sm | — |
| `cardHeaderVariants` | `my-you-eye` | variants | size: lg / **md** / sm | — |
| `cardVariants` | `my-you-eye` | variants | variant: **default** / elevated / outlined | — |
| `chartBg` | `my-you-eye` | function | `(token: "chart-1" \| "chart-2" \| "chart-3" \| "chart-4" \| "chart-5" \| "chart-6" \| "chart-7" \| "chart-8" \| "chart-seq-1" \| "chart-seq-2" \| "chart-seq-3" \| "chart-seq-4" \| "chart-seq-5"): string` | — |
| `chartColorToken` | `my-you-eye` | function | `(index: number): "chart-1" \| "chart-2" \| "chart-3" \| "chart-4" \| "chart-5" \| "chart-6" \| "chart-7" \| "chart-8"` | Assigns categorical slots in fixed order, index-stable — the same entity always gets the same slot as long as its position in the input array doesn't change (the dataviz skill's "color follows the entity, never its rank" rule; callers that filter/reorder series are responsible for keeping each seri… |
| `chartFill` | `my-you-eye` | function | `(token: "chart-1" \| "chart-2" \| "chart-3" \| "chart-4" \| "chart-5" \| "chart-6" \| "chart-7" \| "chart-8" \| "chart-seq-1" \| "chart-seq-2" \| "chart-seq-3" \| "chart-seq-4" \| "chart-seq-5"): string` | — |
| `chartStroke` | `my-you-eye` | function | `(token: "chart-1" \| "chart-2" \| "chart-3" \| "chart-4" \| "chart-5" \| "chart-6" \| "chart-7" \| "chart-8" \| "chart-seq-1" \| "chart-seq-2" \| "chart-seq-3" \| "chart-seq-4" \| "chart-seq-5"): string` | — |
| `chartToneBg` | `my-you-eye` | function | `(token: ChartToneToken): string` | — |
| `chartToneFill` | `my-you-eye` | function | `(token: ChartToneToken): string` | — |
| `checkboxVariants` | `my-you-eye` | variants | size: **md** / sm<br>shape: round / **square** | — |
| `choiceCardVariants` | `my-you-eye` | variants | hover: **secondary** / surface<br>radius: lg / sm / **ui**<br>padding: lg / **md** / sm / step / tile | — |
| `clamp` | `my-you-eye` | function | `(value: number, min: number, max: number): number` | Constrain `value` to the inclusive `[min, max]` range. |
| `clamp01` | `my-you-eye` | function | `(value: number): number` | Constrain `value` to the inclusive `[0, 1]` range — the animation-progress case. |
| `cn` | `my-you-eye` | function | `(...inputs: ClassValue[]): string` | — |
| `codeBlockVariants` | `my-you-eye` | variants | variant: **default** / elevated<br>size: inherit / sm / **xs** | Exported so the scenes-tier `CodeDiff` frames itself identically instead of copying the class string — see CodeBlock.chrome.tsx. |
| `collapsibleRegionVariants` | `my-you-eye` | variants | — | — |
| `colorBgClass` | `my-you-eye/motion` | function | `(color: MotionColor): string` | Tailwind background-color utility class for a MotionColor. |
| `colorVar` | `my-you-eye/motion` | function | `(color: MotionColor): string` | CSS `var(...)` reference for a MotionColor — usable in computed inline styles (stroke, boxShadow, ...). |
| `computeBundleOffsets` | `my-you-eye` | function | `<T extends { from: Point; to: Point; }>(edges: T[], spacing?: number): number[]` | Groups edges that share an endpoint pair (order-independent — A→B and B→A count as the same pair) and returns a per-edge perpendicular offset (px) that fans them out symmetrically around 0, so duplicate/parallel edges between the same two points never render as one indistinguishable stroke. |
| `computeChapters` | `my-you-eye/video` | function | `(video: Video, fps?: number \| undefined): VideoChapter[]` | Chapter markers derived from `title` scenes (TODO.md Phase G "Chrome") — never authored separately, so a chapter list can't drift from the scenes that actually open a section. |
| `computeVideoDuration` | `my-you-eye/video` | function | `(video: Video, fps?: number \| undefined): number` | Total frame length of a `Video`: the sum of every scene's own duration minus every transition's overlap — never a hand-picked number. |
| `computeVirtualWindow` | `my-you-eye` | function | `(scrollTop: number, viewportHeight: number, rowHeight: number, itemCount: number, overscan?: number): VirtualWindow` | — |
| `connectionLineVariants` | `my-you-eye` | variants | variant: **bezier** / orthogonal / stepped / straight<br>state: **connected** / default / highlighted / pending | — |
| `countCrossings` | `my-you-eye` | function | `(layers: string[][], edges: LayoutEdge[]): number` | Counts edge crossings between each pair of adjacent layers (the crossings a barycenter pass over that boundary can actually influence). |
| `dataTableVariants` | `my-you-eye` | variants | variant: **default** / striped<br>density: compact / **normal** | — |
| `deviceFrameVariants` | `my-you-eye` | variants | variant: **browser** / phone / window | — |
| `diffBlockVariants` | `my-you-eye` | variants | variant: **default** / elevated | — |
| `diffStatChipVariants` | `my-you-eye` | variants | size: md / **sm** | — |
| `distanceExpr` | `my-you-eye/motion` | function | `(token: DistanceToken): string` | CSS calc() expression for a distance token, in px — usable directly inside a `transform`. |
| `edgeVariants` | `my-you-eye` | variants | state: connected / **default** / highlighted / pending | — |
| `fileDropVariants` | `my-you-eye` | variants | state: **default** / dragging / error / success<br>size: lg / **md** / sm | — |
| `findClearLabelT` | `my-you-eye` | function | `(from: Point, to: Point, variant: string, opts: PathOptions \| undefined, otherRoutes: Point[][], minClearance?: number): number` | Picks a `labelPosition` (0–100, same units as `ConnectionLineProps.labelPosition`) for an edge's label that keeps it clear of every point in `otherRoutes` — dense point samples of every OTHER edge's rendered path (`getRoutePoints`). |
| `fitZoom` | `my-you-eye/motion` | function | `(rect: CameraRect, containerWidth: number, containerHeight: number, margin?: number): number` | Zoom that fits `rect` inside a `containerWidth` x `containerHeight` viewport, with a margin so focused content isn't flush against the edges. |
| `formatCompactNumber` | `my-you-eye` | function | `(value: number): string` | — |
| `formatTickBytes` | `my-you-eye` | function | `(value: number): string` | — |
| `formatTickCurrency` | `my-you-eye` | function | `(value: number, currency?: string \| undefined): string` | — |
| `formatTickNumber` | `my-you-eye` | function | `(value: number): string` | — |
| `formatTickPercentage` | `my-you-eye` | function | `(value: number, fractionDigits?: number): string` | — |
| `generateGappedPath` | `my-you-eye` | function | `(from: Point, to: Point, variant: string, sLabel: number \| null, gapHalfLen: number, opts?: PathOptions \| undefined, trimEnd?: number): string` | The route's "d" string with a gap cut out around arc-length position `sLabel`, `gapHalfLen` px on either side — the "conventional diagramming solution" of interrupting the edge under its own label instead of relying on the label badge's opacity to hide it. |
| `generatePath` | `my-you-eye` | function | `(from: Point, to: Point, variant: string, opts?: PathOptions \| undefined): string` | The exact SVG "d" string for a route. `bezier` emits real `C` commands (chained per waypoint segment) so the curve renders smoothly regardless of sample density; every other variant is genuinely piecewise-linear, so its exact vertices ARE the path. |
| `getArrowAngle` | `my-you-eye` | function | `(from: Point, to: Point, variant: string, opts?: PathOptions \| undefined): number` | Rotation (degrees) for an arrowhead at `to`. |
| `getPointAtT` | `my-you-eye` | function | `(from: Point, to: Point, variant: string, t: number, opts?: PathOptions \| undefined): Point` | Point at fraction `t` (0–1) along the actual rendered edge path — the true cubic curve for "bezier" (sampled densely so the walk is length-proportional), the exact vertices for the piecewise-linear variants. |
| `getRouteLength` | `my-you-eye` | function | `(from: Point, to: Point, variant: string, opts?: PathOptions \| undefined): number` | Total arc length of the rendered route — the same "distance" space `labelPosition`'s `t` is proportional to, so callers can convert a 0–1 fraction into a px offset (`generateGappedPath`'s `sLabel`). |
| `getRoutePoints` | `my-you-eye` | function | `(from: Point, to: Point, variant: ConnectionVariant, opts?: PathOptions \| undefined): Point[]` | Dense point approximation of the full route, used for arc-length walks (labels, the own-label path gap) and for the exact "d" string of the piecewise-linear variants. `bezier` is sampled per segment so a multi-waypoint bezier still resolves to a proportional arc-length walk; its "d" string is gener… |
| `graphGroupVariants` | `my-you-eye` | variants | border: **dashed** / solid | — |
| `graphNodeVariants` | `my-you-eye` | variants | variant: **default** / muted / selected / simple<br>shape: **box** / pill | — |
| `grid` | `my-you-eye` | function | `(nodes: LayoutNode[], opts?: GridOptions): LayoutPosition[]` | Simple row-major grid placement. |
| `hashSeed` | `my-you-eye/motion` | function | `(seed: string \| number): number` | Hash an arbitrary string/number seed down to a 32-bit int for mulberry32. |
| `imageVariants` | `my-you-eye` | variants | fit: contain / **cover** / fill / none / scaleDown<br>radius: full / lg / **md** / none / sm<br>aspect: **auto** / square / tall / video / wide<br>bordered: true<br>shadowed: true | — |
| `inputGroupVariants` | `my-you-eye` | variants | variant: **default** / filled<br>size: **md** / sm<br>invalid: true | — |
| `inputVariants` | `my-you-eye` | variants | variant: bare / **default** / filled<br>size: **md** / sm<br>invalid: true | — |
| `interpolateCamera` | `my-you-eye/motion` | function | `(keyframes: ResolvedKeyframe[], frame: number, ease?: (t: number) => number): { rect: CameraRect; zoom: number; }` | Eased interpolation across resolved keyframes at `frame`. |
| `isAnchoredEnd` | `my-you-eye` | function | `(end: EdgeEnd): end is AnchoredEnd` | — |
| `keyframesEqual` | `my-you-eye/motion` | function | `(a: CameraKeyframe[], b: CameraKeyframe[]): boolean` | Value-equality for two `CameraKeyframe[]` arrays. |
| `labelVariants` | `my-you-eye` | variants | — | — |
| `layered` | `my-you-eye` | function | `(nodes: LayoutNode[], edges: LayoutEdge[], opts?: LayeredOptions): LayoutPosition[]` | DAG layer assignment (longest-path ranking) plus within-layer ordering that reduces edge crossings (barycenter heuristic). |
| `lcsDiffFlags` | `my-you-eye` | function | `<T>(a: T[], b: T[], equal?: (x: T, y: T) => boolean): LcsDiffFlags` | Token-level LCS diff, generic over the token type — the one diff algorithm in the library (AGENTS.md §"reuse, don't reimplement"). `wordDiff` below is this run over word/punctuation tokens within a single line; `src/scenes/code-diff` runs the exact same function over an old/new source's *lines* to … |
| `legEase` | `my-you-eye/motion` | function | `(timing: MovementTiming): (t: number) => number` | Builds a `t -> t'` easing function from `easing`/`spring`, the same curve-selection logic `useProgress` applies to a delay+duration span — factored out here so every primitive that interpolates *between explicit keyframes/events* (Camera between camera keyframes, Cursor between pointer events) shar… |
| `levelMeterVariants` | `my-you-eye` | variants | size: **md** / sm | — |
| `linkVariants` | `my-you-eye` | variants | variant: muted / **primary**<br>underline: false / **true**<br>size: **inline** / target | — |
| `markdownHeadings` | `my-you-eye` | function | `(content: string, { prefix }?: { prefix?: string \| undefined; }): MarkdownHeading[]` | The headings of a document with exactly the ids `<Markdown headingIds>` gives them. |
| `measureRelative` | `my-you-eye/motion` | function | `(el: HTMLElement, root: HTMLElement): CameraRect` | Position of `el` relative to `root`, in untransformed layout space. |
| `measureTextWidth` | `my-you-eye` | function | `(text: string, font?: string): number` | — |
| `mediaCardVariants` | `my-you-eye` | variants | active: **false** / true<br>interactive: **false** / true<br>selected: **false** / true | — |
| `mediaGridVariants` | `my-you-eye` | variants | — | — |
| `mediaRowVariants` | `my-you-eye` | variants | size: **md** / sm<br>active: **false** / true<br>interactive: **false** / true<br>selected: **false** / true | — |
| `meterVariants` | `my-you-eye` | variants | size: **md** / sm / xs<br>shape: **round** / square | — |
| `mulberry32` | `my-you-eye/motion` | function | `(seed: number): () => number` | mulberry32 — small, fast, good-enough statistical quality for visual jitter. |
| `navListItemVariants` | `my-you-eye` | variants | orientation: horizontal / **vertical** | — |
| `niceTicks` | `my-you-eye` | function | `(max: number, count?: number, min?: number): number[]` | Clean, evenly-spaced tick values spanning at least [0, max] (or [min, max] when `includeZero` is false), thousands-comma-friendly. |
| `numberStepperVariants` | `my-you-eye` | variants | size: md / **sm** | — |
| `pageHeaderVariants` | `my-you-eye` | variants | position: static / **sticky**<br>ground: **solid** / theme | — |
| `pairDiffLines` | `my-you-eye` | function | `(lines: DiffLine[]): DiffRow[]` | Groups a flat DiffLine[] into rows: context lines pass through 1:1; a run of removed lines followed by a run of added lines pairs positionally (index k of the removed run with index k of the added run), which is also exactly unified order when flattened left-then-right per row. |
| `portVariants` | `my-you-eye` | variants | side: **in** / out<br>state: connected / **default** / highlighted | — |
| `progressRingVariants` | `my-you-eye` | variants | thickness: **regular** / thin<br>size: lg / md / sm / **xs** | — |
| `radialBorderPoint` | `my-you-eye` | function | `(rect: AnchorRect, toward: Point, inset?: number): Point` | Where the ray from `rect`'s centre toward `toward` leaves the rect — the "centre of gravity" attachment. |
| `radioGroupItemVariants` | `my-you-eye` | variants | — | — |
| `rangeSliderVariants` | `my-you-eye` | variants | size: **md** / sm<br>disabled: **false** / true | — |
| `rectCenter` | `my-you-eye` | function | `(rect: AnchorRect): Point` | — |
| `rectRecordsEqual` | `my-you-eye/motion` | function | `(a: Record<string, CameraRect>, b: Record<string, CameraRect>): boolean` | Value-equality for two `Record<string, CameraRect>` — same key set, same rect per key. |
| `rectsEqual` | `my-you-eye/motion` | function | `(a: CameraRect, b: CameraRect): boolean` | Value-equality for two `CameraRect`s. |
| `renderInline` | `my-you-eye` | function | `(text: string, options?: { images?: boolean \| undefined; } \| undefined): ReactNode` | A single line of inline formatting (bold, italic, code, links), no block structure; CellType's "markdown" preview uses it. |
| `resizePair` | `my-you-eye` | function | `(sizes: readonly number[], i: number, delta: number, minFraction?: number): number[] \| null` | Resize children[i] by `delta` (a fraction of the container, positive grows children[i]) taken from / given to children[i + 1]. |
| `resolveArrowhead` | `my-you-eye` | function | `(prop: ArrowheadProp \| undefined): ArrowheadDef \| null` | — |
| `resolveBeatFrames` | `my-you-eye/motion` | function | `(beat: Beat, fps: number): number` | Resolve a Beat (semantic name or raw frame count) to a whole frame count. |
| `resolveEnds` | `my-you-eye` | function | `(a: EdgeEnd, b: EdgeEnd): ResolvedEnds` | Turns a pair of `EdgeEnd`s into concrete endpoints plus their outward normals. |
| `sceneDuration` | `my-you-eye/scenes` | function | `(scene: Scene, fps: number): number` | Total frame length of a scene: the last step's `endFrame` from running `sceneSteps(scene)` through the exact same `buildSequence` the video and presenter both use, floored at one second so an empty or misauthored `steps: []` array never collapses a scene (and its `<Sequence>`/transition) to zero fr… |
| `sceneOffsets` | `my-you-eye/video` | function | `(video: Video, fps: number): SceneOffset[]` | Every scene's absolute position on the whole video's timeline. `VideoRoot` doesn't consume this directly (`<TransitionSeries>` recomputes the same accumulation itself, driven by the same two inputs — `sceneDuration` and `transitionOverlapFrames` — so the two can't disagree); it exists for chrome th… |
| `sceneSteps` | `my-you-eye/scenes` | function | `(scene: Scene): SequenceStepInput[]` | `Scene` -> the step list `buildSequence` consumes. |
| `sceneTransitionNode` | `my-you-eye/video` | function | `(transition: SceneTransition \| undefined, durationInFrames: number): ReactNode` | `null` for `"none"` — no `<TransitionSeries.Transition>` renders at all, which is what keeps `"none"` a genuine zero-overlap hard cut (see `transitionOverlapFrames` in `VideoRoot.duration.ts`, which agrees: 0 frames of overlap for `"none"`). |
| `scrollAreaVariants` | `my-you-eye` | variants | orientation: **both** / horizontal / vertical | — |
| `seededValueAt` | `my-you-eye/motion` | function | `(seed: string \| number, frame: number): number` | A single deterministic pseudo-random value for (seed, frame). |
| `segmentedControlVariants` | `my-you-eye` | variants | size: lg / md / **sm** / xs | — |
| `selectionBarVariants` | `my-you-eye` | variants | variant: **bar** / plain<br>size: **md** / sm | — |
| `separatorVariants` | `my-you-eye` | variants | orientation: **horizontal** / vertical | — |
| `settingsRowVariants` | `my-you-eye` | variants | stackAt: md / **sm** | The original row recipe (stack / single row per `stackAt`), kept for consumers that compose it. `SettingsRow` itself now builds its layout from `SettingsRow.styles.ts`, which adds label-floor wrapping, `align` and the phone layout. |
| `skeletonVariants` | `my-you-eye` | variants | shape: circle / rect / **text** | — |
| `sliderTrackVariants` | `my-you-eye` | function | `(props?: (ConfigVariants<{ size: { sm: string; md: string; }; }> & ClassProp) \| undefined): string` | — |
| `spinnerVariants` | `my-you-eye` | variants | size: lg / **md** / sm | — |
| `statusDotVariants` | `my-you-eye` | variants | variant: danger / info / **neutral** / success / warning<br>size: **md** / sm / xs | — |
| `stepName` | `my-you-eye/scenes` | function | `(id: string \| undefined, index: number): string` | Derives a step's `SequenceStepInput` name/key the same way everywhere — `sceneSteps` uses it to build the step list, and every scene component uses it again to look its own step's `SequenceRange` up out of `useSequence`'s returned map, so the two can never disagree on a step's identity. |
| `stepperMarkerVariants` | `my-you-eye` | variants | state: completed / current / error / **upcoming** | — |
| `switchVariants` | `my-you-eye` | variants | size: **md** / sm | — |
| `tableVariants` | `my-you-eye` | variants | variant: **default** / striped | — |
| `terminalVariants` | `my-you-eye` | variants | variant: **default** / elevated<br>scheme: amber / **default** / matrix<br>chrome: **dots** / none | — |
| `textareaVariants` | `my-you-eye` | variants | variant: **default** / filled<br>invalid: true | — |
| `texturedSurfaceVariants` | `my-you-eye` | variants | variant: elevated / **surface**<br>radius: **default** / lg / none / sm | — |
| `threadVariants` | `my-you-eye` | variants | tone: accent / **default**<br>size: **md** / sm | Tone and size are expressed as custom properties on the list (`--thread-color` for the rule, `--thread-ring` / `--thread-current` for markers, `--thread-marker` for size) that every `ThreadStop` reads, so a stop can never disagree with its list and no context is needed. |
| `toastVariants` | `my-you-eye` | variants | variant: danger / **default** / success<br>tone: **soft** / solid | — |
| `tokenizeCode` | `my-you-eye` | function | `(code: string, language?: string \| undefined): HighlightedLine[] \| null` | The built-in tokenizer, as a public function: per-line tokens for a language `CodeBlock`/`DiffBlock`/`TerminalOutput` know natively, or `null` when `language` isn't one of them. |
| `transitionOverlapFrames` | `my-you-eye/video` | function | `(transition: SceneTransition \| undefined, fps: number): number` | Frames a transition eats out of the boundary between two scenes — the cross-fade/slide/wipe overlap. `"none"` is a hard cut: zero overlap, so a `"none"`-transitioned scene neither steals frames from its neighbour nor pays for a crossfade that isn't there. |
| `treeListVariants` | `my-you-eye` | variants | density: compact / **normal** | — |
| `truncateToWidth` | `my-you-eye` | function | `(text: string, maxWidth: number, font?: string): string` | Truncates `text` with a trailing ellipsis so it fits within `maxWidth` px. |
| `useLiveInteraction` | `my-you-eye/scenes` | hook | `(): LiveInteractionValue` | Read the live interaction state. |
| `useProgress` | `my-you-eye/motion` | hook | `(timing?: Timing): number` | The single place frame -> progress (0..1) conversion happens (TODO.md B1). |
| `useReadableForeground` | `my-you-eye` | hook | `(tokens: readonly ("chart-1" \| "chart-2" \| "chart-3" \| "chart-4" \| "chart-5" \| "chart-6" \| "chart-7" \| "chart-8" \| "chart-seq-1" \| "chart-seq-2" \| "chart-seq-3" \| "chart-seq-4" \| "chart-seq-5")[]): R…` | Resolves the readable-foreground className for each of `tokens`, re-measuring whenever the active theme changes (the showcase toggles `class="dark"` / `data-theme` on `<html>`). |
| `useRowSelection` | `my-you-eye` | hook | `({ ids, selected, onSelectedChange, holdMs }: UseRowSelectionOptions): RowSelection` | Gestures for a selectable `MediaRow` list. |
| `useScrollSpy` | `my-you-eye` | hook | `(ids: readonly string[], options?: ScrollSpyOptions): string \| undefined` | Scroll spy: the id of the section being read — the last one whose top has passed `offset`, and the last one at the end of the scroll. `undefined` above the first section (and on the server). |
| `useSequence` | `my-you-eye/motion` | hook | `(steps: SequenceStepInput[], pace?: Pace): Record<string, SequenceRange>` | Declarative timeline builder — reads `fps` from the active driver via useTimeline(). |
| `useSteps` | `my-you-eye/present` | hook | `(video: Video, options?: UseStepsOptions): UseStepsResult` | — |
| `useTimeline` | `my-you-eye/motion` | hook | `(): TimelineValue` | The ONLY place any motion primitive learns about time (AGENTS.md §9c rule 1, strengthened by TODO.md D2 — no primitive may read wall-clock time or call a Remotion hook itself). |
| `useToast` | `my-you-eye` | hook | `(): ToastContextValue` | — |
| `validateVideo` | `my-you-eye/scenes` | function | `(video: unknown): ValidationIssue[]` | Validates an `unknown` value against the `Video` schema and returns every problem found — it never throws. `path` is a JSON-ish accessor (`scenes[2].steps[0].flow[1]`) so an author can jump straight to the problem; `severity: "error"` means the scene cannot render correctly, `"warning"` means it re… |
| `wordDiff` | `my-you-eye` | function | `(oldText: string, newText: string): WordDiffResult` | Token-level LCS diff between an old and new line. |

##### `PlayerEmbed`

`<PlayerEmbed video={video} />` — scrubs the exact video timeline (the same `VideoRoot` composition `apps/video` renders to MP4) inside a `<Player>` in the browser.

| Prop | Type | Description |
|---|---|---|
| `video` | `Video` | The Video to play; its `meta` sets size, fps, theme and font. |
| `className?` | `string` | Extra classes for the player's wrapper. |
| `controls?` | `boolean` | Show the built-in scrub bar / play-pause / fullscreen controls. |
| `autoPlay?` | `boolean` | Default false. |
| `loop?` | `boolean` | Default false. |
| `acknowledgeRemotionLicense?` | `boolean` | Passed straight through to `<Player>`. |

##### `RemotionDriver`

Video driver for `<MotionRoot mode="video" driver={RemotionDriver}>`.

| Prop | Type | Description |
|---|---|---|
| `children` | `ReactNode` | Motion content driven by Remotion's current frame. |

##### `VideoRoot`

`<VideoRoot video={video} />` — the Remotion composition component for a whole `Video`.

| Prop | Type | Description |
|---|---|---|
| `video` | `Video` | The Video rendered as Remotion sequences with transitions, captions and chrome. |

