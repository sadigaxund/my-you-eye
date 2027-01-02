# AGENTS.md — Binding Rules for AI Agents

You are working in a UI template repository. Its purpose is a single, consistent, reusable
set of components. Your job is to keep it that way. These rules are not suggestions.

**Read this entire file before making any change. When in doubt, the stricter reading wins.**

---

## 0. Golden rules (absolute, no exceptions)

1. **Never hand-roll a styled native element.** No `<button>`, `<input>`, `<select>`,
   `<textarea>`, `<table>`, `<a>` with styling outside `src/ui/`. ESLint enforces this.
   If lint flags it, fix the code — **never disable, weaken, or work around a lint rule.**
2. **Never hardcode a design value.** No hex/rgb/oklch colors, no px font sizes, no raw
   border radii in component code. Every visual constant comes from `src/styles/tokens.css`
   via a Tailwind theme mapping. If a token is missing, add the token first.
3. **One component = one folder.** Never add a second component to an existing component's
   files. Never create a shared "misc.tsx", "helpers.tsx" or "components.tsx" grab-bag.
4. **Every exported component has a showcase file.** No exceptions. The validate script
   fails without it.
5. **`npm run validate` must pass before you declare any task done.** If it is red, the
   task is not done — no matter how "obviously correct" the change looks.
6. **Never edit `dist/`, lockfiles (except via `npm install`), or generated files.**
7. **Do not add dependencies** without an explicit instruction from the human. Radix
   per-component packages needed for a planned component are pre-approved (see TODO.md).
8. **Keep CHANGELOG.md updated.** Every time a phase, component, or significant change is
   completed, add or update an entry under the `[Unreleased]` section. Follow the
   [keepachangelog.com](https://keepachangelog.com) format (Added / Changed / Fixed / Removed).
9. **A theme/profile is a token-override block only** — never a component fork or per-theme
   className. Every profile must define the complete color token set (enforced by
   `scripts/check-themes.mjs` wired into `npm run validate`). Any new visual constant must
   become a base token in `src/styles/tokens.css` first, then every profile defines it.
10. **Scrollbars are styled globally** from `globals.css` via `*::-webkit-scrollbar` + Firefox
    `scrollbar-color`/`scrollbar-width`, all token-driven. Never add per-component scrollbar
    styling. If a container needs scrolling, just use `overflow-auto` — the global CSS handles
    the visual.
11. **Node elements (GraphNode) use a fixed corner radius** (`--radius-node` in `tokens.css`,
    mapped as `rounded-node` utility). Themes must never override `--radius-node` — the node
    corner radius is invariant across all themes. Only `--radius-ui*` tokens (buttons, cards,
    dialogs, etc.) may be themed.
12. **Canvas performance boundary** (see also §7 "Canvas drag performance contract"):
    - **Never** use `background-attachment: fixed` in a theme file. It forces the background to
      be re-evaluated as part of the document's own paint, which is exactly what
      `backdrop-filter` has to resample on every composite — the same failure mode as
      transforming a blurred subtree. If a theme wants a full-viewport mesh/gradient
      background, render it on a `position: fixed; pointer-events: none;` pseudo-element
      instead (see `html[data-theme="glass"]::before` in `glass.css`) — it never moves, so it
      never repaints, and `backdrop-filter` can sample it cheaply.
    - **Never** let an element with `backdrop-filter` live inside a transforming subtree (i.e.
      inside `Canvas`'s pannable/zoomable layer). `Canvas` enforces this structurally by
      overriding `--backdrop-blur`, `--texture-opacity`, `--texture-opacity-surface` and
      `--texture-suppress` to `0`, and `--backdrop-filter` to `none`, as inline custom properties on its transforming layer — every
      component already reads these via `var(...)`, so the override cascades to any descendant
      automatically. Do not reintroduce a hardcoded `backdropFilter` value inside
      `src/ui/canvas/**` or `src/ui/graph-node/**`. This guarantee only reaches `TexturedSurface`
      instances rendered with `texture="theme"` — an inline texture (`paper-grain` /
      `frosted-glass` / `brushed-aluminium`) paints via a numeric React `opacity` style that no
      CSS override can reach, so a non-theme `TexturedSurface` must never be placed inside
      `Canvas`.
    - **Canvas surfaces are always opaque.** `GraphNode` (and anything else rendered as a
      canvas-space surface) uses `bg-canvas-surface` (the `--color-canvas-surface` token), never
      `bg-surface`. Every theme must define an opaque `--color-canvas-surface` (enforced by
      `scripts/check-themes.mjs`) so nodes render solid regardless of the active theme's surface
      translucency.

---

## 1. Decision tree — follow it top to bottom, stop at first match

### Category map — decide the home BEFORE anything else

Everything in this repo is exactly **one** of five categories. Put work in the right one:

| Category | Home | What it is | Delivered as | Rules |
|---|---|---|---|---|
| **Components** | `src/ui/<name>/`, `src/ui/patterns/<name>/` | Self-contained UI (Button, Dialog) or a composition of primitives (FormField) | CVA variants + Radix behavior | §2 |
| **Themes** | `src/styles/themes/<name>.css` | A complete token-override preset that restyles everything | `data-theme` + `.dark` | §0.9, §7 |
| **Decorators** | `src/ui/decorators/<name>/` | A composable *visual effect* that WRAPS arbitrary children without knowing what they are (TexturedSurface, and the planned Elevate3d / Glow / HandDrawn border) | wrapper component (CVA + tokens), nested to compose | §2 + §2-decorator |
| **Motion** | `packages/motion/` | Frame-driven, deterministic animation for the **scripted story** (video export + live presenter) | Remotion wrappers (`useCurrentFrame`) | §9 |
| **Effects** | `src/ui/effects/` | Live, DOM-native **ambient/interactive** motion (hover-press, scroll-entrance, pulse) — NOT a scripted timeline | CSS transitions / `@keyframes` + hooks (IntersectionObserver). No Remotion. | §9 (effects tier) |

Two distinctions people get wrong:
- **Component vs Decorator** — renders specific UI content → **component**. Takes `children` and
  only changes how they *look* (surface, border, glow, depth) without caring what they are →
  **decorator**.
- **Motion vs Effects** — frame-driven & deterministic for capture (video/presenter) →
  `packages/motion` (Remotion). Live & interaction-driven on the page (hover/scroll/pulse) →
  `src/ui/effects` (CSS + hooks). They share no runtime — **never merge them**. See §9.

You need a UI element. Do this **in order**:

### Step A — Does it already exist?

1. Run: `ls src/ui src/ui/patterns`
2. Read `src/index.ts` (the public API).
3. Open the component's `*.showcase.tsx` to see its variants and intended usage.

**If it exists → import it from the public API. You are done. Do not create anything.**

### Step B — It exists but needs a small difference?

Classify the difference:

| Difference | Action |
|---|---|
| Layout only (width, margin, alignment, flex placement) | Use `className` at the call site. Done. |
| A visual style that other usages might also want (new color emphasis, new size, new density) | **Add a variant** in this repo. Follow §3 (Modifying a component). |
| A global look change (all buttons rounder, new brand color) | **Change a token** in `src/styles/tokens.css`. Never restyle per-component. |
| New behavior (loading state, icon slot, clearable input) | **Extend the component** with a prop in this repo. Follow §3. |

**Never** fork a component, copy-paste its JSX to a new place, or override its look
with a pile of `className` utilities. If you are writing more than ~3 utility classes
on a `ui/` component, you are in variant territory — go to §3.

### Step C — It does not exist at all?

Create it **in this repo** (never inline in a consuming app), following §2 exactly.

### Triage — "I found this HTML/component elsewhere. Can we build it?"

Do **not** paste foreign HTML in. Decompose it against the five categories, in this order:

1. **Structure / behavior** → is it (or can it be built from) an existing **component**? Missing
   primitive → create it (§2).
2. **Look** (color/radius/spacing/shadow) → expressible as **theme tokens**? Missing visual
   constant → add the token first (§0.2), then every theme defines it (§0.9).
3. **Surface effect** (texture/border/glow/depth/translucency) → a **decorator** (existing or new,
   §2-decorator).
4. **Motion** → scripted & deterministic → **motion** (§9); live & interaction-driven → **effects**
   (§9 effects tier).

If every piece maps → compose them; done. If a piece maps to **nothing**, that gap IS the new
entry you must add **first** — a token, a component, a decorator, or a primitive — in its own
category, following its rules. Never inline the foreign markup to "make it work." Unsure which
category a piece belongs to → §8 (stop and ask).

---

## 2. Creating a new component — checklist

Work through every step. Do not skip. Do not reorder.

1. **Confirm it's a primitive or a pattern.**
   - Primitive (self-contained interaction unit: Button, Select, Tooltip) → `src/ui/<kebab-name>/`
   - Pattern (composition of existing primitives: FormField, ConfirmDialog) → `src/ui/patterns/<kebab-name>/`
   - A pattern must be built **from existing primitives**. If it needs a missing primitive,
     create the primitive first as its own task.
2. **Create the folder with exactly these files:**
   ```
   src/ui/<kebab-name>/
     <PascalName>.tsx            # component + CVA variants
     <PascalName>.showcase.tsx   # showcase entry (see §4)
     index.ts                    # re-exports
   ```
3. **Implement using the shadcn/ui pattern:**
   - Radix primitive for behavior if one exists for this component (Dialog, Select,
     Tooltip, Checkbox, Switch, Tabs, Dropdown, Popover…). Plain elements only for
     purely visual components (Card, Badge, Spinner, Skeleton).
   - Variants declared with CVA. Include `variant` and (where sensible) `size`.
     2–3 design variants unless TODO.md specifies otherwise.
   - Merge classes with `cn()` from `src/lib/cn.ts`. Always accept and merge a
     `className` prop last.
   - Forward refs. Spread rest props. Type props explicitly (exported interface).
   - Colors/spacing/radius via token-mapped Tailwind classes only (e.g. `bg-primary`,
     `rounded-ui`) — never arbitrary values like `bg-[#3b82f6]`.

   **Accepted exception — the chart family's domain-props API.** `BarChart`, `LineChart`,
   `PieChart`, `ScatterPlot`, `Sparkline`, `Heatmap`, `Funnel`, `Gauge`, plus `TreeView` and
   `CellType`, deliberately do *not* forward a ref or spread rest props onto a DOM node. They
   take a data-domain prop set (`series`, `slices`, `stages`, `nodes`, `value`/`type`) and own
   their entire subtree — there is no single "the element" for a ref to point at, and an
   escape-hatch rest spread onto an internal `<svg>` would let callers reach past the
   component's own layout contract. This is the intended API for that family; do not "fix"
   these components to match the primitive contract above, and do follow it for any new
   chart-shaped component. Every other component in `src/ui/` forwards refs and spreads rest.

   **Accepted convention — `density` is not `size`.** On components that render repeating rows
   or lines (`DataTable`, `Timeline`), `density` (`compact` | `normal`) is the deliberate axis
   name for row/line spacing, and it is distinct from `size`, which scales the component as a
   whole (padding, type scale, control height). A component may legitimately have both. Do not
   collapse `density` into `size`, and do not introduce a third name (`spacing`, `compact`,
   `tight`) for the same idea.

4. **Write the showcase file** per §4.
5. **Export from the public API:** add the component to its group's section in
   `src/index.ts` (alphabetical within the section), as exactly two explicit lines —
   values then types:
   ```ts
   export { Thing, thingVariants } from "./ui/thing";
   export type { ThingProps } from "./ui/thing";
   ```
   Never `export *` — the explicit list *is* the API, and `scripts/check-exports.mjs`
   rejects wildcards. That script also fails if the folder's `index.ts` exports anything
   `src/index.ts` does not, so the two stay in sync: everything public (including the
   CVA `xVariants` object, which consumers compose with) reaches the root, and anything
   internal stays out of the folder index.
6. **Run `npm run validate`.** Fix everything until green.
7. **Visually verify:** `npm run dev`, open the showcase, confirm the component renders
   in its group with all variants, in both light and dark mode (toggle in showcase header).
   Then walk **§3a (hardening)** line by line against the code you wrote — including the
   "Stress" demo — before you call it done.
8. **Update TODO.md:** check the component off the backlog list.

A file exceeding **250 lines** is flagged by lint (warning). If a component
legitimately needs more, split subparts into additional files **inside the same
folder** (e.g. `Table.Row.tsx`) — never into a shared file elsewhere.

### 2-decorator. Creating a decorator

A decorator lives under `src/ui/decorators/<kebab-name>/` with the same file layout and the
**full §2 checklist**, plus these extra rules. **TexturedSurface is the reference implementation.**

1. **It wraps children it does not understand.** Signature is
   `({ children, ...effectProps }) => <wrapper>{children}</wrapper>`. Never import or assume a
   specific `src/ui` component inside a decorator — it decorates *any* `ReactNode`.
2. **Composable by nesting.** Two decorators must stack
   (`<Glow><Elevate3d>{x}</Elevate3d></Glow>`) without fighting. Prefer effects that live on the
   wrapper element, a pseudo-element, or an absolutely-positioned overlay — not ones that
   restructure children.
3. **Token-driven, own namespace.** Tunable constants become `--decorator-*` (or a specific
   `--glow-*` / `--elevate-*`) tokens in `tokens.css`, themed where a theme should be able to
   art-direct them. No hardcoded values (§0.2).
4. **Respect the Canvas performance boundary (§0.12).** No `backdrop-filter`/`filter` inside a
   transforming subtree. A decorator that uses them must document that it cannot be used inside
   `Canvas`, and read the Canvas-overridden tokens where applicable.
5. **Showcase group is `decorators`.** Demo the effect on neutral sample content (a Card, a box)
   with all variants, and demonstrate it composing with at least one other decorator.
6. Export from `src/index.ts`; `npm run validate` green; visual check in the **decorators** tab,
   light + dark, across themes.

## 3. Modifying an existing component — checklist

1. Read the component file AND its showcase file first. Understand existing variants.
2. Make the change **additive** whenever possible: new variant value, new optional prop.
   Do not change the default variant's appearance unless explicitly asked — other apps
   depend on it.
3. If you change or add any variant/prop: **update the showcase file** to demonstrate it.
4. If you change a token: check the showcase visually — tokens affect everything.
5. `npm run validate` green + visual check in showcase (§2.6–7).
6. If the change touches text handling, layout, sizing, focus, or a token: walk **§3a
   (hardening)** and update or add the "Stress" demo.
7. If the change fixes a defect or adds a capability: run the **§3b sibling sweep** before
   you start, and fix every sibling it finds in the same change.

### 3a. Hardening — the edge-case contract (binding for §2 and §3)

Every rule below is a bug that shipped and was reported by a consuming app. A component is not
done — new or edited — until each line has been checked against **the code you touched**, and
the "Stress" showcase demo (rule 11) proves it in the showcase. Cheap to check, expensive to skip.

1. **Every text slot survives a 220-character unbroken string and a 200-character sentence.**
   Caller-supplied text must be contained by the component, never pushed past its box or its
   parent's box. Pick one strategy per slot and state it in a comment: `truncate` (+ `title`
   with the full string when it is plain text) or wrapping (`wrap-anywhere`, see rule 4).
   `break-words` (`overflow-wrap: break-word`) does NOT break text inside a flex or
   inline-flex box — the text is an anonymous flex item whose min-width is the word, so it
   is clipped, not wrapped. A slot with neither strategy is a defect.
2. **Every flex child that holds text gets `min-w-0`.** Without it the flex item's automatic
   min-size is the longest word, and the row overflows. (TreeView #42, Badge.)
3. **Two siblings sharing a row never mix `flex-1` (basis 0%) with `shrink` (basis auto).**
   The basis-0 sibling contributes nothing to shrink distribution and collapses to zero width
   while the other keeps its intrinsic width. Give the fixed side `shrink-0` with a `max-w-*`
   token cap, and the flexible side `flex-1 min-w-0`. (TreeView key vs value, #42.)
4. **Anything that can land in an auto-layout table cell keeps its min-content width equal to
   its shortest word.** `overflow-wrap: anywhere` alone lets min-content collapse to one
   character, so table columns squeeze a one-word label into a mid-word wrap. The working
   recipe for a wrapping chip is `w-max max-w-full overflow-hidden wrap-anywhere`: `w-max`
   restores min-content to the whole label, `max-w-full` caps it in definite-width parents.
   Check the component inside `DataTable` (which is `table-fixed`) at `width: "xs"`; a
   fixed-layout cell is its own containment boundary, so a cell renderer may opt out of the
   cap with `max-w-none`. (Badge "Viewer" regression, v2026.9.1.)
5. **Every `sr-only` or otherwise absolutely-positioned element has a `relative` ancestor inside
   the component.** Otherwise its containing block resolves to whatever the host app happens to
   have, and focusing it scrolls the wrong container — the app "goes black". (SegmentedControl #43.)
6. **Every collection renders a deliberate zero state.** Table with no rows, Select/Combobox with
   no options, Pagination with 0 pages, List/Tree with no items: an opt-in slot with a sane
   default (`EmptyState`, muted text, or a documented "renders nothing") — never a zero-height
   box that looks broken. (DataTable `emptyState`.)
7. **Truncated LTR content stays LTR under `dir="rtl"`.** URLs, emails, code, file paths and
   numbers get `dir="ltr"` on the truncating span, or the ellipsis eats the wrong end. Prefer
   logical utilities (`ps-`/`pe-`, `ms-`/`me-`, `start-`/`end-`) over `pl-`/`pr-` in new code.
   (CellType link cells.)
8. **Every visual state is distinguishable in every theme, light and dark, and never by fill
   alone.** Two tokens that differ in the default theme may coincide in another (`secondary` ≈
   `bg` in a dark palette). Unchecked/inactive/placeholder/disabled states need an edge or a
   contrast-checked pair, not just a different fill. Any new fg-on-bg token pair goes into
   `PAIRS` in `scripts/check-contrast.mjs` so the gate enforces it. A theme `.dark` block that
   introduces surfaces must also define its shadow tiers (`--elevation-subtle/card/elevated` — themes override `--elevation-*`, never `--shadow-*`, which Tailwind inlines at build time) — 5% black on black is invisible.
   (Switch #37, dark shadows #38, `--color-muted` on `--color-secondary`.)
9. **Keyboard and focus are explicit.** Roving-tabindex groups have exactly one tab stop after
   every render, including after a mouse click. Locked/disabled items are real `disabled`
   buttons with sr-only text saying why, not dimmed clickables. Navigation lists use
   `aria-current`, not `role="tab"`/`aria-selected`, unless activating an item swaps a panel.
   When a step/page advances, move focus to the new panel's heading — but never on first mount.
   (NavList #41, Stepper #35.)
10. **Any lookup keyed by level/index/size is tested at both ends of its range.** Off-by-one in
    a size map means `# H1` renders smaller than `## H2` for months without anyone noticing.
    (Markdown h1.)
11. **The showcase ships a demo named "Stress".** Required for every new component; required
    for an edit whenever it touches text handling, layout, or sizing. It contains, in one
    demo: the longest realistic label, a 220-character unbroken token, the zero state, and the
    component inside a `w-80` (20rem) container. Visual verification (§2.7 / §3.5) includes
    this demo in default dark and one non-default theme. This is the artefact reviewers and
    screenshot diffs look at first; a component without it is not done.
12. **Everything sits in the middle or on its neighbours' edge, measured from pixels.** Parts
    of the same kind are placed the same way in every component.
    - Text in a fixed-height control: the capitals within 0.7px of the middle.
    - Outline icons are centred by their outline, solid shapes (Play, arrows) by their visual
      weight: a filled Play needs about 4% of its size to the right.
    - A symbol alone in a button is an icon, never a typed character.
    - A distance that must stay even uses one unit; rem mixed with px is only even at a 16px
      root font. (Switch knob.)
    - Track and bar ends line up with the text above and below them. (SeekBar.)
    - One line per edge: a border and an inset ring 1px apart look like two.
    - Measure from screenshots, before and after, at device scale 1, 1.25, 1.5, 2 and 3 and at
      root font 16 and 24px. Browsers move letters by whole device pixels, so a change can do
      nothing, or make it worse.

    Check: `node scripts/check-placement.mjs` (by hand, beside validate; needs Playwright, which
    is not a dependency: set `PLAYWRIGHT_PATH`). A new fixed-height control, knob or track gets a
    case in `scripts/placement/fixture.tsx`. `--face="Inter=<woff2>"` (and "JetBrains Mono=")
    measures the default stacks on a machine without them, `--fonts=` the other `data-font`s.

    Touch: `node scripts/check-touch.mjs` (beside it, same Playwright rule) presses every showcase control
    with a coarse pointer and fails for one under 44px that `scripts/touch/known.mjs` does not record.

### 3b. Sibling sweep — fix the pattern, not the instance (binding for §3)

An issue names one component, but the defect usually lives in a *structure* that several
components repeat (a leading/trailing icon slot, a menu row, a truncating title, a tinted
active state, a trigger label's vertical centring). Fixing only the named component means the
same issue is reported again later from a sibling. So:

1. **Name the structure** the defect lives in, in one line ("label beside an asymmetric icon
   slot", "text baseline inside a fixed-height control").
2. **Search for every sibling** with that structure: `grep` `src/ui` for the same classes,
   slot props (`leading`, `trailing`, `icon*`, `media`, `actions`) and layout recipe, and
   check the components built on the same Radix primitive. List each sibling as
   *affected*, *not affected* (and why), or *affected but different enough to fix separately*.
3. **One shared recipe when the structure is identical.** If two or more components need the
   same fix to the same markup, extract it once into the owning component's folder as a
   `*.styles.ts` export (the `menuItemClass` / `MENU_SEPARATOR` precedent in
   `dropdown-menu/DropdownMenu.styles.ts`) or a token, and have every sibling consume it.
   Never paste the fix into each file. Never create a cross-component grab-bag (§0.3).
4. **Separate fixes when the structure only looks alike.** Fix each sibling in its own file,
   in the same change, with the same approach.
5. **Siblings that already look right must not move.** A shared fix is a visual change to
   every consumer: pixel-diff every affected sibling's showcase page before and after, and
   treat any unintended diff as a regression.
6. **Report the sweep** in the change description (and CHANGELOG entry): the structure, the
   siblings fixed, and the siblings checked and left alone.

## 4. Showcase rules

**Showcase layout is fixed infrastructure.** The app is a sidebar plus one page per
component, not a single scrolling wall:

| File | Responsibility |
|---|---|
| `src/showcase/registry.ts` | Auto-discovery + the `GROUPS` order. Globs every `*.showcase.tsx`, slugifies titles, collapses entries sharing a `parent` into one page. Also owns `demoAnchor()`/`apiAnchor()` and `orderedPages`/`pageNeighbours()` (the sidebar's global order). |
| `src/showcase/App.tsx` | Shell: header (theme / font / dark toggle), sidebar, `<main>`. Owns routing. |
| `src/showcase/Sidebar.tsx` | Grouped, filterable nav list. The filter matches title, group, description and demo names. |
| `src/showcase/ComponentPage.tsx` | Composes one page out of the parts below. The only place page layout is decided. |
| `src/showcase/PageHeader.tsx` | Group badge + title, and `EntryIntro` (blurb at `max-w-prose` + the copyable import line). |
| `src/showcase/DemoSection.tsx` | One demo, one card. Same card every time. |
| `src/showcase/ApiReference.tsx` | The generated "API" section: CVA axes as Badge chips + the props table. |
| `src/showcase/manifest.ts` | Typed read-only view of the root `components.json`, plus the import-line derivation. |
| `src/showcase/PageToc.tsx` / `PageNav.tsx` | The right-hand "On this page" rail and the prev/next footer. |
| `src/showcase/MotionPreview.tsx` + `.gate.ts` | Live-preview chrome, and the shared offscreen/hidden-tab gating every preview's driver is paused by. |

**Page anatomy** (do not fork it per component):

1. **Header** — group `Badge`, title, the entry's `description` at `max-w-prose`, and a
   one-line copyable import statement. The import is *derived* in `manifest.ts` from the
   manifest record's `entry` subpath + name, never written by hand; it is suppressed
   when the entry title isn't the exported symbol (topic pages like "Motion Core").
2. **Demo cards** — every demo gets the identical card: a `TexturedSurface` panel
   (`layer="surface" strength="subtle"`, `contain-paint`) with a header row (anchored
   name + optional description + a ghost "Code" toggle when source was extracted), the
   preview, and — when toggled — the extracted `CodeBlock` inside the same card. There is
   no second presentation for demos without source, and no Tabs box. A demo that renders
   `position: fixed` content which must reach the viewport (only `Toast`) sets
   `contain: false` on itself; nothing else opts out.
3. **API** — `ApiReference`, generated from `components.json` (which
   `scripts/gen-manifest.mjs` derives from the component's own source). Renders nothing
   when the manifest has no record or the record documents neither variants nor props.
4. **Prev/next** — through `orderedPages`, i.e. exactly the sidebar's order.
5. **"On this page"** — the sticky right rail, only above `xl` and only when a page has
   more than four demos.

A parent page (entries sharing a `parent`) repeats 2–3 per entry under that entry's own
heading; 1, 4 and 5 stay page-level.

**Routing is the URL hash.** `App.tsx` reads `window.location.hash` on mount
(`initialSlug()`) and writes it back on every sidebar selection, so `#button` deep-links
straight to the Button page. The hash carries one optional second level: everything
before `--` is the page slug, so `#button--sizes` opens the page *and* scrolls to that
demo's card once it has rendered (`demoAnchor()` builds those ids; App's single
`hashchange` listener resolves them). Nothing else touches history — do not add a router.

A component contributes demos, never layout. `ComponentPage` already emits the section,
heading, card and description wrapper for each entry — never add per-component layout
hacks (col-span, margins, positioning, custom widths) around them. Layout `className`s
inside a single demo's own `render` are fine and expected.

**Live previews must stay gated.** `MotionPreview` mounts a real `MotionRoot mode="live"`
and the showcase mounts dozens of them at once. Its driver is paused whenever the preview
is off screen or the tab is hidden (one shared `IntersectionObserver` + one shared
`visibilitychange` listener in `MotionPreview.gate.ts`), resumed only if the reader hadn't
paused it themselves, and its own scrub/frame chrome updates at ~10fps rather than once
per animation frame. Keep all three properties if you touch that file — without them
every page repaints continuously through the active theme's texture/backdrop-filter
layers.

The app auto-discovers every `*.showcase.tsx` under `src/ui/`, `src/motion/`,
`src/scenes/` and `src/present/` via `import.meta.glob` (patterns must stay written
inline at the call site — Vite parses them statically). There is **no manual
registration list** — the file itself is the registration. `scripts/check-showcase.mjs`
fails if any component folder in those four trees lacks one.

Every showcase file exports exactly one default `ShowcaseEntry` (typed in
`src/showcase/types.ts`):

```tsx
import type { ShowcaseEntry } from "../../showcase/types";
import { Button } from ".";

const entry: ShowcaseEntry = {
  title: "Button",
  group: "inputs",            // must be one of the groups below
  demos: [
    { name: "Variants", render: () => (
      <div className="flex gap-3">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
      </div>
    )},
    { name: "Sizes", render: () => ( /* ... */ )},
    { name: "Disabled & loading", render: () => ( /* ... */ )},
  ],
};
export default entry;
```

**Groups (fixed):** `inputs` | `display` | `feedback` | `overlay` | `navigation` |
`canvas` | `data` | `patterns` | `typography` | `motion` | `charts` | `scenes`

- Add your component to the group that fits. Each group is a labelled section in the
  sidebar, ordered by the `GROUPS` array — not alphabetically.
- **Do not invent a new group** unless: (a) you have 3+ components that genuinely fit no
  existing group, AND (b) the human approved it. Then add the group name to the
  `ShowcaseGroup` union in `src/showcase/types.ts` **and** to the `GROUPS` array in
  `src/showcase/registry.ts` — those are the only two places. (A group missing from
  `GROUPS` type-checks fine and then silently renders nothing in the sidebar.)
- `description` is a **short 1–2 sentence blurb**, ~15 words. It is not the place for
  engineering rationale — that belongs in a docblock in the component's own `.tsx`, or
  in `references/*.md`. Same cap for a demo's own `description`.
- Demo `name`s are short Title Case labels ("Variants", "Sizes", "With icon"). A name
  that starts with a code identifier keeps that identifier's own casing
  (`asChild (no layout box)`, `mode="out"`).
- Demos must cover: every variant, every size, disabled/edge states where applicable.
- Use literal JSX in `render`, not `.map()` — the code-toggle extractor
  (`extract-source.ts`) has to produce copy-pasteable output. Realistic content only, no
  `foo`/`bar`/lorem.
- Related components may share one sidebar page by declaring the same `parent` string
  (e.g. Table / DataTable / DataList). Each still keeps its own showcase file and stays
  independently discoverable.

## 5. Validation — the definition of done

```bash
npm run validate
```

Runs, in order — ALL must pass:

| Step | Command | Catches |
|---|---|---|
| Types | `tsc -p tsconfig.app.json --noEmit` | type errors |
| Lint | `eslint .` | native elements outside `src/ui/`, files >250 lines, restricted imports, arbitrary Tailwind color values |
| Lint rules for apps | `node scripts/check-lint-rules.mjs` | a rule in `eslint/rules/` that misses a case it must refuse, flags code it must let pass, or is missing from the preset or `references/lint.md` (§10) |
| Showcase coverage | `node scripts/check-showcase.mjs` | any component folder under `src/ui/`, `src/motion/`, `src/scenes/`, `src/present/` missing a `*.showcase.tsx`; any `ui/` folder not exported from `src/index.ts` |
| Export drift | `node scripts/check-exports.mjs` | a symbol a component folder's `index.ts` calls public that `src/index.ts` never re-exports (so consumers can't reach it), and any `export *` in either |
| Manifest coverage | `node scripts/check-manifest.mjs` | a value any published entry exports that `components.json` does not name; a component prop declared in this repo without a JSDoc description (built in memory from the sources, no allow list) |
| Motion tier | `node scripts/check-motion.mjs` | wall-clock/nondeterministic APIs and CSS animation in `src/motion`/`src/scenes`/`src/present`; every tier-boundary import ban in §9b; a motion folder missing from `src/motion/index.ts` |
| Theme tokens | `node scripts/check-themes.mjs` | theme files missing required token set |
| Contrast | `node scripts/check-contrast.mjs` | WCAG AA contrast ratio failures; a checked token pair carrying alpha (contrast is undefined without a composite) |
| Tokenizers | `node scripts/check-tokenizers.mjs` | a built-in highlighter dropping, inventing or reordering a character (flat or per line, CRLF and unterminated input included); wrong YAML token kinds |
| Manifest | `node scripts/gen-manifest.mjs` (prebuild hook of `build:lib`) | stale components.json / COMPONENTS.md |
| Build | `npm run build:lib && vite build` | broken exports, unresolvable imports |
| Utility emission | `node scripts/check-tokens.mjs` | a literal Tailwind class in `src/` that the build emitted no rule for (e.g. `bg-info/70`, where no `--color-info` token exists) — it renders unstyled with no other error |
| Styles | `node scripts/copy-styles.mjs` | refreshes `dist/styles.css`, `dist/tokens.css` and `dist/themes/*.css` |
| Drift report | `node scripts/audit.mjs` | duplicate `GRID` constants, per-component scrollbar overrides, orphaned `PortDot` references. Advisory — prints warnings, never fails the build |

**Test with what apps install.** The dependencies are ranges (`^1.2.12`), so an app gets today's Radix while this
repo keeps the versions of its lock file. #255 was "fixed" and tested against an old Radix and still failed in
the app. Before a release, and always when a fix depends on how Radix behaves, run
`npm update <every @radix-ui package in package.json>`, then validate and the showcase again, and commit the lock
file. Do not call Radix's own event handlers or rely on its internal state: pass it `open` and `onOpenChange`.
A report from Electron or a second window is reproduced in a real one, with the same steps before it (what was
clicked, what was hidden), not with stopped timers.

Rules about validation itself:

- **Do not "simplify" the Types step back to bare `tsc --noEmit`.** Root `tsconfig.json`
  uses project references with `files: []`, so a bare `tsc --noEmit` traverses nothing and
  silently type-checks zero files — a no-op that looks green. `tsconfig.app.json` is the
  config that actually `include`s `src`, so `npm run validate` must invoke
  `tsc -p tsconfig.app.json --noEmit` to get a real type-check. This was a confirmed hole
  (fixed 2026-07-23, surfaced 6 pre-existing errors) — reverting it is a weakening of
  validation and is forbidden by the rule above. `tsconfig.app.json` is the
  config that actually `include`s `src`, so `npm run validate` must invoke
  `tsc -p tsconfig.app.json --noEmit` to get a real type-check. This was a confirmed hole
  (fixed 2026-07-23, surfaced 6 pre-existing errors) — reverting it to bare `tsc --noEmit`
  is a weakening of validation and is forbidden by the rule above.
- **Never** modify `scripts/check-showcase.mjs`, `eslint.config.js`, or `tsconfig.json`
  to make a failure pass. If you believe a rule is wrong, stop and report to the human.
- **Never** use `eslint-disable` without a `-- reason:` comment on the same line, and only
  for genuine edge cases (e.g. an unstyled native element inside a `ui/` wrapper is already
  allowed — you should almost never need a disable).
- If validate is red for reasons unrelated to your change (pre-existing breakage), stop
  and report — do not "fix" unrelated code to get green.

## 6. Forbidden actions — quick list

- ❌ Styled native elements outside `src/ui/`
- ❌ Hex/rgb/arbitrary color classes (`bg-[#...]`, `text-[rgb(...)]`) anywhere
- ❌ Importing `@radix-ui/*`, `class-variance-authority`, or `tailwind-merge` outside `src/ui/` and `src/lib/`
- ❌ New npm dependencies without human approval
- ❌ New showcase groups without human approval
- ❌ Copy-pasting a component's JSX instead of importing it
- ❌ Inline `style={{...}}` except for genuinely dynamic values (e.g. computed progress width)
- ❌ Editing validation configs to silence failures
- ❌ Declaring a task done with `npm run validate` red or without visual showcase check
- ❌ Business logic, data fetching, routing, or app state inside `src/ui/`

## 7. Project memory — contracts future sessions should not re-derive

### Grid / Port formula (GraphNode)

Constants (TS mirror in `src/ui/graph-node/grid.ts`, CSS in `--grid-unit`):
- `GRID = 16` (px)
- `HEADER = 2` (cells)
- `ROW = 2` (cells per body row)
- `FOOTER = 1` (cell)

Node height is a **function of row count**, never content-driven or free-drag:
```
heightCells = HEADER + rows.length * ROW + (footer ? FOOTER : 0)
heightPx    = heightCells * GRID      // always a grid multiple
portY(i)    = (HEADER + i * ROW + ROW / 2) * GRID   // row center on grid line
snap(v)     = Math.round(v / GRID) * GRID
```

Why it works: `ROW` is even → `ROW / 2` is a whole cell → every port center lands on a grid line. Snap two node tops to the grid → ports across nodes are colinear. Same-row-count nodes are identical height by construction. Overflow scrolls/clips inside a fixed band.

When `rows` is provided, node height is locked. Each row can have `portLeft?: PortDef` and `portRight?: PortDef` — dots render on the node border at the row's vertical center. Labels are the row content inside the node.

When `rows` is NOT provided, the legacy `ports?: PortDef[]` prop works but distributes multiple same-side ports vertically by index (not all at top-1/2).

### Theme / Profile contract

A profile is a **token-override block only** — never a component fork or per-theme className.

```
[data-theme="<name>"] { ... }       // light variant
[data-theme="<name>"].dark { ... }  // dark variant (orthogonal)
```

Every profile must define the complete color token set (enforced by `scripts/check-themes.mjs`, wired into `npm run validate`). Any new visual constant must:
1. Become a base token in `src/styles/tokens.css` inside `@theme`
2. Be defined in every theme file

Token categories: `--color-*`, `--radius-*`, `--spacing-*`, `--opacity-*`, `--shadow-*` (theme overrides go to `--elevation-*`), `--font-*`, `--font-weight-*`, `--text-*`, `--leading-*`, `--tracking-*`, `--border-width`, `--backdrop-blur`, `--backdrop-filter`, `--grid-unit`, `--duration-*`, `--ease-*`, `--z-*`, `--focus-ring-*`, `--density-*`, `--texture-*`, `--texture-type`, `--scale`.

### TexturedSurface — layer × strength system

**Files:** `src/ui/decorators/textured-surface/TexturedSurface.tsx`, `svg-utils.ts`, `ParamTable.tsx`, `texture-factory.ts`

> TexturedSurface is the **reference decorator** (§1 category map, §2-decorator). It lives under
> `src/ui/decorators/`, not `src/ui/patterns/`.

**Three-tier hierarchy** — every textured surface belongs to one of three layers, each with distinct SVG noise parameters (frequency, octaves, contrast stretch, tile size):

| Layer | Noise character | Tile size | Opacity multiplier (`LAYER_OPACITY`) |
|---|---|---|---|
| `page` | Coarsest, highest contrast (low freq, few octaves, high stretch) | 110–1250px | 0.55× |
| `surface` | Medium grain | 110–300px | 0.30× |
| `foreground` | Finest, subtle (high freq, more octaves, low stretch) | 65–100px | 0.25× |

**Current paper-grain params (do not change without cross-checking all themes):**

```
page.subtle:     freq=0.16, octaves=4, stretch=1.8, tile=110
page.medium:     freq=0.14, octaves=3, stretch=2.0, tile=130
page.strong:     freq=0.11, octaves=3, stretch=2.2, tile=150

frosted.page.subtle:  freq=0.015, octaves=2, stretch=2.0, tile=667
frosted.page.medium:  freq=0.010, octaves=2, stretch=2.2, tile=1000
frosted.page.strong:  freq=0.008, octaves=2, stretch=2.4, tile=1250

surface.subtle:  freq=0.55, octaves=6, stretch=2.1, tile=210
surface.medium:  freq=0.40, octaves=5, stretch=2.6, tile=255
surface.strong:  freq=0.30, octaves=5, stretch=3.0, tile=300

foreground.subtle:   freq=0.24, octaves=5, stretch=1.4, tile=65
foreground.medium:   freq=0.20, octaves=4, stretch=1.5, tile=80
foreground.strong:   freq=0.18, octaves=4, stretch=1.6, tile=100
```

**Strength within each layer** — each strength selects both the SVG preset (from the 9-combo matrix above) AND the CSS opacity:

| Strength | `TEXTURE_STRENGTHS` values (paper / frosted / metallic) | SVG character |
|---|---|---|
| `strong` | 0.75 / 0.55 / 0.45 | Coarser freq, higher stretch within the layer |
| `medium` | 0.50 / 0.35 / 0.28 | Default params |
| `subtle` | 0.30 / 0.22 / 0.15 | Finer freq, lower stretch within the layer |

**Opacity formula — inline textures only** (`texture="paper-grain" | "frosted-glass" | "brushed-aluminium"`; read this before adjusting any value):
```
FINAL = TEXTURE_STRENGTHS[texture][strength] × LAYER_OPACITY[layer]
```
Example: `<TexturedSurface texture="paper-grain" strength="subtle" layer="foreground">` = `0.30 × 0.25 = 0.075`.

When layering textures (nested TexturedSurfaces), the cumulative effect is multiplicative. A foreground card inside a surface panel inside a page-backed view: the card's own texture at 0.075 compounds with the panel's texture at its opacity. The values are chosen so foreground textures are noticeably lighter — never override `LAYER_OPACITY` or `TEXTURE_STRENGTHS` to flatten this hierarchy.

**`texture="theme"` does NOT use this formula for opacity.** In theme mode, `strength` only selects which SVG noise preset to draw (`LAYER_SVGS["paper-grain"][layer][strength]`) — it has no effect on opacity. Theme-mode opacity is `calc(var(--texture-opacity-surface) * LAYER_OPACITY[layer])`, i.e. `TEXTURE_STRENGTHS` is never consulted for this path. This is intentional, not a bug: the active theme (not `strength`) owns the surface's base opacity via `--texture-opacity-surface`, and only the layer multiplier + the theme's chosen intensity apply. Do not "fix" this by multiplying in `strength` — that would change every themed surface's tuned opacity.

**SVG preset matrix** — defined in `svg-utils.ts` as `LAYER_SVGS[texture][layer][strength]`, returning `{ primary, secondary, tileSize }`. Each material defines 9 presets (3 layers × 3 strengths). Presets are pre-generated at module level via helper functions (`pAssets`, `mAssets`, `fAssets`) that call `dataUri(paperSvg(...))` etc. — no runtime SVG generation. `LAYER_SVGS`, `TEXTURE_STRENGTHS` and `TEXTURE_CONFS` are all typed against the `TextureKey` union (`svg-utils.ts`), so adding a texture that misses one of the three tables fails to compile rather than silently falling through at runtime. A `getComputedStyle`-derived value (e.g. `--texture-type`) is untyped at the CSS boundary — narrow it with the exported `isTextureKey` guard before indexing any of these tables.

**Two rendering paths:**
- **Inline textures** (`texture="paper-grain" | "brushed-aluminium" | "frosted-glass"`): React-rendered `<div>` overlays with `backgroundImage: url("${svg}")`. Theme-independent. Conf is built by `TEXTURE_CONFS[texture](opacity, layer, strength)`. In DEV (`import.meta.env?.DEV`), a missing `TEXTURE_STRENGTHS`/`TEXTURE_CONFS` entry for the given `texture` logs a `console.warn` instead of silently falling through to theme rendering.
- **Theme-driven** (`texture="theme"`): `::after` pseudo-element reads `--texture-paper-resolved` / `--texture-opacity-resolved` (with fallback to `--texture-paper` / `--texture-opacity-surface`). Component writes `--texture-paper-resolved` from `LAYER_SVGS["paper-grain"][layer][strength]` and `--texture-opacity-resolved` from `calc(var(--texture-opacity-surface) * layerOpacity)`.

**ParamTable subcomponent** — `<TexturedSurface.ParamTable texture="paper-grain" />` renders a 3×3 grid (layers × strengths) for any texture, filling container width with aspect-square cells. No labels inside cells — just bare texture swatches. Always use literal JSX in showcase files (no `.map()` loops) so the code extractor produces copyable output.

**CRITICAL — no self-reference cycles in CSS custom properties:**
- Never write to the same CSS custom property that the `::after` reads. The CVA reads `--texture-paper-resolved` (fallback to `--texture-paper`), and the component writes to `--texture-paper-resolved` — never to `--texture-paper`. Same for `--texture-size-resolved` and `--texture-opacity-resolved`.
- Self-reference example (DO NOT DO): setting `--texture-opacity-surface: calc(var(--texture-opacity-surface) * 0.5)` creates a dependency cycle → guaranteed-invalid → property falls back to initial value (opacity: 1).
- The `html::before` page texture (Comic theme) uses `--texture-paper` directly — this is fine because the component never writes to the base `--texture-paper` token. The indirection only exists for the `::after` path.

**`--texture-suppress` — nested-texture suppression, without poisoning:**
- The inline-texture path (above) renders its own visuals via numeric React `opacity` on plain `<div>`s, but it still carries the shared `texturedSurfaceVariants` classes (including the `::after` theme-texture pseudo-element) on its root — so it must suppress its *own* `::after`, or a themed texture would render behind its inline layers too.
- It does this by setting `--texture-suppress: "0"` (only on itself). The CVA's opacity expression is `calc(var(--texture-opacity-resolved,var(--texture-opacity-surface)) * var(--texture-suppress,1))` — multiplying by `0` zeroes that one element's own `::after`, no matter what it inherited.
- Because CSS custom properties inherit, `--texture-suppress: 0` also reaches any descendant that doesn't redeclare it. Every `texture="theme"` render therefore unconditionally re-declares `--texture-suppress: "1"` on itself, undoing whatever it inherited from an ancestor inline surface — so a `texture="theme"` surface nested inside an inline one always shows its own texture (see the "Nested inline → theme" showcase demo).
- **Do not use `--texture-suppress` to intentionally hide a nested theme surface's texture** — a `texture="theme"` render always resets it to `1`. The only real (and correct) way to suppress a nested theme texture is `Canvas`'s override of `--texture-opacity-surface` itself (§0.12), which the theme path never resets.
- This is a different mechanism from the *former* bug where the inline path zeroed `--texture-opacity-surface` directly as its kill switch — that inherited into nested theme children and silently zeroed their real opacity too. `--texture-suppress` exists so "kill switch" and "real opacity input" are never the same variable.

**Theme tokens for texture:**
```
--texture-paper          CSS url() data URI — used by html::before (page overlay), NOT by TexturedSurface's ::after
--texture-size           Tile size for the page overlay
--texture-opacity        Opacity for the page overlay (html::before). Comic: 0.5.
--texture-opacity-surface Opacity for surface-level ::after. Comic: 0.35.
--texture-blend          mix-blend-mode for both page overlay and surface ::after
```
All per-layer SVG textures use the JS-side `LAYER_SVGS` factory pattern (see TexturedSurface — layer × strength system). Never define per-layer texture SVG data URIs in CSS theme files.

**Comic theme page texture stacking:**
- `html[data-theme="comic"]` sets the background color + repeating line pattern.
- `html[data-theme="comic"]::before` overlays the SVG noise texture at `z-index: -1` with `--texture-opacity: 0.5` — sits behind body content but in front of the html background.
- The page SVG (`--texture-paper`) comes from the DS factory (`PAGE_MEDIUM_URI` in `svg-utils.ts`), **not** from a hardcoded string in CSS. The showcase's `handleThemeChange` sets it via JS on `document.documentElement.style`. `PAGE_MEDIUM_URI` sources directly from `LAYER_SVGS["paper-grain"]["surface"]["medium"]` (`layerPaper.surface.medium.primary`) — **not** `["page"]["medium"]` as the name suggests. This is a known naming drift (`NOTE(human)` at its declaration in `svg-utils.ts`): the constant's params have always matched `surface.medium`, and the owner likes the shipped look, so the reference points at the preset it actually reproduces rather than being changed to the `page.medium` params its name implies. Still a single source of truth — just not the one the name suggests.
- `html[data-theme="comic"] body { background-color: transparent; }` ensures the page texture shows through.
- The showcase root `<div>` must NOT have `bg-bg` (or must be overridden per theme) — it blocks the html background.

**Showcase layering hierarchy (App.tsx):**
- **Sidebar** — wrapped in `<TexturedSurface texture="theme" layer="surface" strength="subtle">` so the navigation panel appears as a surface-level textured panel beside the page background.
- **Header** — wrapped in `<TexturedSurface texture="theme" layer="foreground" strength="subtle">` — interactive controls get the lightest texture.
- **Main content** — transparent, shows the page texture from `html::before`.
- **Demo panels** — already wrapped via `DemoSection.tsx` in `<TexturedSurface texture="theme" layer="surface">`.

This creates a visual depth gradient: page (heaviest behind content) → surface sidebar/panels (medium) → foreground header (lightest).

**The texture-factory.ts pattern** — the `PaperGrain`, `BrushedAluminium`, `FrostedGlassNoise` classes take a `PaperState` / `MetallicState` / `FrostedBlurState` object and expose:
- `.uri`: the SVG data URI
- `.tile`: tile size
- `.style(opacity)`: a `LayerStyle` object `{ backgroundImage, backgroundSize, opacity, mixBlendMode }`
- `.codeStyle(opacity)`: a JS code string for copy-paste (`new PaperGrain({...}).style(0.5)`)

The `LAYER_SVGS` presets in `svg-utils.ts` are the module-level factory output — they call `paperSvg()` + `dataUri()` at module evaluation time. This is equivalent to `new PaperGrain(params).uri` but avoids class instantiation for the 9 pre-generated assets per material.

**Extending with a new texture type** (e.g., "linen", "denim"):
1. Add SVG generator to `svg-utils.ts` (or use existing `paperSvg` with different params).
2. Add 9 presets to `LAYER_SVGS` (3 layers × 3 strengths) using the helper function pattern (`pAssets`, `mAssets`, `fAssets`).
3. Add the texture name to the `texture` prop union type in `TexturedSurfaceProps`.
4. Add entry to `TEXTURE_CONFS` and `TEXTURE_STRENGTHS`.
5. Add `ParamTable` support by updating the texture key (it reads from `LAYER_SVGS` automatically).
6. Add single-instance demo + `<TexturedSurface.ParamTable texture="..." />` to showcase file. Never use `.map()` loops in `render` — literal JSX only.
7. `npm run validate` must pass.

### Font maintenance contract

When adding a new font family, update **both** places (they are not auto-synced):
1. `src/styles/globals.css` — add the `@font-face` block(s) and a `[data-font="<name>"]` rule setting the appropriate font-family token.
2. `src/lib/fonts.ts` — add an entry to the `fontOptions` array (value matches the `data-font` attribute value, label is the display name).

`src/showcase/App.tsx` reads from `fonts.ts` — no separate update needed.

### Rotated page texture oversize rule (Comic/Metallic etc.)

When a page-level texture (`html::before`) uses a CSS `transform: rotate(…)` to apply directional grain (brushed aluminium, paper grain, etc.), the pseudo-element must be **oversized** so the rotated rectangle's bounding box still covers the entire viewport. The diagonal (corner-to-corner) of the rotated element grows with rotation:

```
extent = s/2 · (|cos θ| + |sin θ|)   // half-bounding-box from center
```

A `top:-100%; left:-100%; width:300%; height:300%` element (3× viewport, centered) covers every viewport corner for any rotation angle up to 45°. For 60° (Metallic), 300% is safe — the bounding box half-extent is `150% · (0.5 + 0.866) ≈ 205%`, far beyond the viewport's 50% half-extent. Without oversizing, the rotated element's clipped corners leave empty triangles at the viewport edges.

**Do not** use `inset:0` with a rotated page texture — it guarantees empty corners. Always use the `top:-100%; left:-100%; width:300%; height:300%` pattern (or larger for extreme angles >60°).

### Canvas drag performance contract

**Never** change `backgroundPosition` during drag — it triggers full repaint every frame.
**Never** let React re-render on every mousemove — use refs + direct DOM manipulation.

Pattern (see `src/ui/canvas/Canvas.tsx`):

1. Store offset/zoom in refs (`offsetRef`, `zoomRef`) updated on every mousemove.
2. Keep a ref to the children div (`childrenRef`). In the mousemove handler, directly set
   `childrenRef.current.style.transform` — bypass React entirely during drag.
3. Sync ref → React state only on mouseup (for children that need offset in props).
4. **Grid layer lives INSIDE the children div** — it inherits the parent's GPU-composited
   `transform`. The grid's `backgroundPosition` is always `0 0` (never changes). Use a
   very large grid div (`left/right: -100vw`, `top/bottom: -100vh`) so the tiled pattern
   always covers the viewport regardless of pan offset.
5. Use `backgroundSize: ${gridSize}px` (not `gridSize * zoom`) because the parent's
   `scale(zoom)` handles visual scaling.

Why this is fast:
- `transform` is GPU-composited — no repaint on position change
- Grid is inside the transformed layer — zero style updates on it during drag
- No React reconciliation during drag (direct DOM only)

Themes with expensive backgrounds (Glass: `background-attachment: fixed` with multiple
radial gradients; Comic: SVG `feTurbulence` noise filter) expose the drag repaint problem
because every frame composites through the complex HTML background layer. The fix above
eliminates repaints entirely — everything is GPU-composited.

## 8. If you are unsure

Stop. Say exactly what you were trying to do, which rule blocks you, and what options you
see. A question costs nothing; silent rule-bending costs the repo its integrity.

---

## 9. Animation / motion / video system

This section governs the shipped Remotion-based animation layer. It extends — not
replaces — all rules in §0–§8. When a motion rule and a base rule conflict, the stricter
one wins. **Decision history lives in `TODO.md` §1 "Architecture decisions" (D1–D5); this
section describes the result.**

### 9a. Package architecture — one package, subpath exports

There is **no monorepo**. `packages/*` does not exist and Phase 5 of the original plan is
cancelled (TODO.md D1): three packages would mean three version numbers to keep in
lockstep in a consuming project, which defeats the whole point.

```
repo/
  src/ui/          static primitives (§0–§8 apply unchanged)  -> "my-you-eye"
  src/ui/patterns/ composed patterns                          -> "my-you-eye"
  src/motion/      frame-driven animation primitives          -> "my-you-eye/motion"
  src/motion/remotion.tsx   RemotionDriver, the sole remotion  -> "my-you-eye/motion/remotion"
                            importer in the motion tier
  src/scenes/      composed scene templates (ui + motion)      -> "my-you-eye/scenes"
  src/present/     live click-through presenter                -> "my-you-eye/present"
  src/present/player.tsx    PlayerEmbed (@remotion/player)     -> "my-you-eye/present/player"
  src/video/       VideoRoot — assembles a Video into a        -> "my-you-eye/video"
                   Remotion <TransitionSeries>
  apps/video/      dev harness only: Remotion Studio + MP4 render.
                   Never published, never imported by the library.
```

Every subpath is declared in `package.json` `exports` and built by `tsup.config.ts`. Add
a new entry point only with human approval — a subpath is public API forever.

### 9b. Tier separation — NEVER cross the streams

Enforced by `scripts/check-motion.mjs` (wired into `npm run validate`) plus eslint import
boundaries — not by package boundaries.

| Tier | May import | Must NOT import |
|---|---|---|
| `src/ui/` | `src/lib/`, Radix, CVA | `src/motion/`, `src/scenes/`, `src/present/`, `src/video/`, `remotion` |
| `src/motion/` | `src/lib/`, react | `src/ui/`, `"my-you-eye"`, `src/present/`, `src/video/`, `remotion` |
| `src/motion/remotion.tsx` | the above **plus `remotion`** | `src/ui/` |
| `src/scenes/` | `src/ui/`, `src/motion/`, `src/lib/` | `src/present/`, `src/video/`, `remotion` |
| `src/present/` | `src/ui/`, `src/motion/`, `src/scenes/` | `src/video/`, `remotion` |
| `src/present/player.tsx` | the above **plus `remotion` and `src/video/`** | — |
| `src/video/` | ui, motion (both entries), scenes | `src/present/` |
| `apps/video/` | the published package only, via `"my-you-eye/*"` | relative paths into `src/` |

**The ui tier is the design-system source of truth.** Motion never imports from it —
that's what keeps a primitive child-agnostic. Scenes composes both. Video and present sit
on top; nothing below them may import them.

`remotion` is a keep-out for a concrete reason: `my-you-eye/motion`,
`my-you-eye/scenes` and the default `my-you-eye/present` entry must stay free of a video
renderer, so a consumer who only wants the live click-through never pulls one into their
bundle. Exactly three modules import it — `src/motion/remotion.tsx`,
`src/present/player.tsx`, and `src/video/**`.

### 9c. Hard rules for animation code

1. **Primitives read time through `useTimeline()` / `useProgress()` — never
   `useCurrentFrame()`.** Only the drivers (`src/motion/core/DomDriver.tsx`,
   `src/motion/remotion.tsx`) and `src/video/` may call a Remotion hook. This is
   AGENTS.md's original "frame-driven only" rule *strengthened* by TODO.md D2: a
   primitive may not read wall-clock time **at all**, and it may not know which driver is
   mounted. `MotionRoot mode="live"` mounts `DomDriver` (a seekable, pausable rAF clock);
   `MotionRoot mode="video"` mounts `RemotionDriver`. Every primitive downstream is a
   pure function of `progress: 0→1` either way.
2. **No wall-clock or nondeterministic APIs** anywhere in `src/motion/`, `src/scenes/`,
   `src/present/`: no `Date.now()`, `performance.now()`, `setTimeout`, `setInterval`,
   `requestAnimationFrame`, or `Math.random()` (use the seeded PRNG in
   `src/motion/core/prng.ts`). One documented exception exists —
   `src/present/speaker-view/SpeakerView.useElapsed.ts`'s speaker timer, which is UI
   chrome and never part of a rendered frame. Adding a second exception needs human
   approval and a `check-motion.mjs` entry.
3. **No CSS `transition`, `@keyframes`, or `animation`** in those tiers. Remotion
   captures frame by frame; wall-clock animation does not render deterministically to
   MP4.
4. **No side effects in render.** Driver hooks are called at the driver's own top level,
   never inside event handlers, `useEffect`, or user-dependent conditionals.
5. **Every animation primitive is a wrapper around `React.ReactNode`.** It must not know
   or care what children it receives — no `src/ui/` import inside `src/motion/`.
6. **Every prop has a TypeScript interface.** No `any`, no implicit return types, no bare
   `PropsWithChildren`.
7. **Animatable static components take `progress`, never import motion** (TODO.md D4).
   A `src/ui/` component that can animate accepts an optional `progress?: number`
   (defaulting to fully drawn); the scenes tier does the wiring.

### 9d. Rollout status — complete

Phases 0–6 of the original plan shipped (with Phase 5, the monorepo migration, cancelled
per 9a). The motion, scenes, present and video tiers all exist, are exported, are
showcased, and render both to MP4 (`apps/video`) and to the live presenter. Per-phase
history and acceptance checks are in `TODO.md`; do not re-derive them here.

### 9e. Interactive mode — the driver model, not `@remotion/player`

The original plan preferred driving live playback through `@remotion/player`. That was
adopted only as a fallback for *embedding the exact MP4 timeline*, because inside a
`<Player>` the frame is owned by playback: click-to-advance works, but a primitive cannot
respond to a hover, a drag, or a live value change (TODO.md D2).

So the live path is `MotionRoot mode="live"` → `DomDriver` → `useTimeline()`, and
`Presenter` (`my-you-eye/present`) is built on `useSteps`, a headless
`(scene, step)` navigator derived from the same `sceneSteps`/`sceneDuration` spine the
MP4 uses — which is why the two can never drift apart.

`PlayerEmbed` in `src/present/player.tsx` is the **sole** `@remotion/player` consumer in
the package, published on its own subpath (`my-you-eye/present/player`) precisely so the
default present entry stays renderer-free. Use it when you want to scrub the real video
timeline in a browser; use `Presenter` when you want interactivity.

### 9f. Primitives

The full primitive set has shipped — entrance/reveal, attention, camera, text/code,
structural and data-flow families. The authoritative inventory is generated, not written
by hand:

- `components.json` / `COMPONENTS.md` — every export with its props (regenerated by
  `scripts/gen-manifest.mjs`).
- `references/motion.md` — the motion tier's own guide: `Timing`, the driver model,
  pacing via `useSequence`, and the `progress`-in convention.
- `references/scenes.md` — authoring a `Video`, validation, and rendering to MP4.

Adding a new primitive follows §2's checklist, plus: it lives in its own folder under
`src/motion/`, is re-exported from `src/motion/index.ts` (`check-motion.mjs` fails
otherwise), and gets a `*.showcase.tsx` in the `motion` group.

---

## 10. Lint rules shipped to apps (`my-you-eye/eslint`)

**What it is.** ESLint rules that the package ships, so that a mistake in an *app's* code is caught while
it is written. An app adds the preset once to its `eslint.config.js`; new rules reach it with a package
update. Do not mix it up with this repo's own `eslint.config.js`, which holds house rules (§0.1, tier
boundaries) that no app ever gets. This repo also runs the shipped preset on itself.

| File | What it holds |
|---|---|
| `eslint/rules/<name>.js` | one rule per file |
| `eslint/index.js`, `index.d.ts` | the preset (every rule on, as an error) and the plugin |
| `references/lint.md` | the guide for apps: one `## <name>` section per rule |
| `scripts/check-lint-rules.mjs` | the cases: code to refuse and code to let pass; part of `npm run validate` |

`eslint/` is published as it is: plain JavaScript, no build, no imports outside the folder, no dependency.

### 10a. When to add a rule

When you fix an issue, ask: *could an app make this mistake again in its own code?* Add a rule only if
**all** of these hold:

1. It really happened in an app, or a documented contract forbids it (`SKILL.md`, `references/`).
2. The library cannot prevent it. First try a better default, a prop, a type or a token; a rule is the
   last choice, because it only helps apps that turned the preset on.
3. It can be seen in one file's syntax, without guessing. If correct code would be flagged regularly,
   write a line in `SKILL.md` or `references/` instead.
4. There is something better to name: the message says what is wrong, why, and what to use instead.

Not for taste, formatting, or anything TypeScript already reports.

### 10b. Adding or changing a rule

1. Write `eslint/rules/<name>.js`, named after what it refuses (`no-blur-on-pinned-bar`), with
   `docs.url` pointing to its section in `references/lint.md`.
2. List it in `rules` in `eslint/index.js`.
3. Add its cases to `scripts/check-lint-rules.mjs`. The code to **let pass** matters most: a false alarm
   breaks the build of every app that has the preset.
4. Add its section to `references/lint.md`: what it refuses, why, what to do instead, what it does not see.
5. Run it on this repo (`npx eslint .`) and fix what it finds; never exempt our own code silently.
6. CHANGELOG: a new or stricter rule goes under **Changed** and says that an app's lint can find something
   new after the update.

Never rename or remove a rule without human approval: apps name it in their config and in their
`eslint-disable` lines. In this repo, `eslint-disable` needs its reason as in §5.
