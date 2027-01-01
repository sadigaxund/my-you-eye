import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Link } from "../link";
import { Button } from ".";

function ToggleDemo() {
  const [fav, setFav] = useState(true);
  const [sleep, setSleep] = useState(false);
  const [onlyFav, setOnlyFav] = useState(false);
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button variant="ghost" pressed={fav} onPressedChange={setFav}>Favourite</Button>
      <Button variant="ghost" pressed={sleep} onPressedChange={setSleep}>Sleep timer</Button>
      <Button variant="ghost" size="sm" pressed={onlyFav} onPressedChange={setOnlyFav}>Favourites only</Button>
      <Button variant="ghost" pressed loading>Syncing</Button>
      <Button variant="ghost" pressed={false} disabled>Disabled</Button>
    </div>
  );
}

function SaveDemo() {
  const [pct, setPct] = useState(44);
  const label = pct === 0 ? "Save" : pct === 100 ? "Saved" : `Saving ${pct}%`;
  return (
    <div className="flex flex-col items-center gap-3">
      <Button data-save="" progress={pct === 0 ? undefined : pct} reserveLabels={["Save", "Saving 100%", "Saved"]} className="tabular-nums">
        {label}
      </Button>
      <div className="flex gap-2">
        <Button size="compact" variant="secondary" onClick={() => setPct(0)}>Reset</Button>
        <Button size="compact" variant="secondary" onClick={() => setPct((p) => Math.min(100, p + 14))}>Advance</Button>
      </div>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "Button",
  group: "inputs",
  description: "A clickable action trigger with primary, secondary, ghost, and danger variants, three sizes, and loading/disabled states.",
  demos: [
    {
      name: "Variants",
      render: () => (
        <div className="flex flex-wrap justify-center gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="ghost-soft">Ghost soft</Button>
          <Button variant="danger">Danger</Button>
        </div>
      ),
    },
    {
      name: "Ghost danger",
      description: "variant=\"ghost-danger\": red text, transparent at rest, danger-tinted on hover. For a destructive action that must not outweigh Save.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="ghost-danger">Remove</Button>
          <Button variant="ghost-danger" size="sm">Delete</Button>
          <Button variant="ghost-danger" size="icon-sm" aria-label="Delete">
            <svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M1 1l6 6M7 1l-6 6" /></svg>
          </Button>
          <Button variant="ghost-danger" disabled>Disabled</Button>
          <span className="mx-2 h-6 w-px bg-border" aria-hidden="true" />
          <Button variant="ghost-danger" size="sm">Remove</Button>
          <Button variant="ghost" size="sm">Cancel</Button>
          <Button size="sm">Save</Button>
        </div>
      ),
    },
    {
      name: "Dashed",
      description: "variant=\"dashed\": an empty list slot for \"add another\" rows; same height as secondary, usable full width.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-3">
          <Button data-dashed="secondary" variant="secondary" className="w-full">Existing server</Button>
          <Button data-dashed="dashed" variant="dashed" className="w-full">
            <svg viewBox="0 0 12 12" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M6 2v8M2 6h8" /></svg>
            Add Server
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="dashed" size="sm" className="whitespace-nowrap">New playlist</Button>
            <Button variant="dashed" size="compact" className="whitespace-nowrap">Add field</Button>
            <Button variant="dashed" size="lg" className="whitespace-nowrap">Add account</Button>
          </div>
        </div>
      ),
    },
    {
      name: "Add row",
      description: "variant=\"dashed-row\" with size=\"row\": a 32px text-sm list footer that hovers to surface-hover, takes no blur and focuses with a plain outline.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-3">
          <Button variant="dashed-row" size="row" className="w-full">
            <svg viewBox="0 0 12 12" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M6 2v8M2 6h8" /></svg>
            Add playlist
          </Button>
          <Button variant="dashed-row" size="row" className="w-full">Add another equaliser preset</Button>
        </div>
      ),
    },
    {
      name: "Sizes",
      render: () => (
        <div className="flex items-center justify-center gap-3">
          <Button size="compact">Compact</Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      ),
    },
    {
      name: "Icon at edge",
      description: "iconPlacement=\"edge\" pins the icon to the start padding and centres the label on the whole button, so equal-width buttons share a label centre line.",
      render: () => (
        <div className="mx-auto flex w-72 flex-col gap-3">
          <div className="flex gap-3">
            <Button className="flex-1" icon={<svg viewBox="0 0 10 10" className="fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>} iconPlacement="edge">Play all</Button>
            <Button className="flex-1" variant="secondary" icon={<svg viewBox="0 0 12 12" className="fill-none stroke-current" strokeWidth="1.5"><path d="M10 6H2.5M5.5 2.5L2 6l3.5 3.5" /></svg>} iconPlacement="edge">Back</Button>
          </div>
          <Button variant="secondary" icon={<svg viewBox="0 0 12 12" className="fill-none stroke-current" strokeWidth="1.5"><path d="M10 6H2.5M5.5 2.5L2 6l3.5 3.5" /></svg>} iconPlacement="edge">Date added</Button>
          <Button variant="ghost" size="sm" icon={<svg viewBox="0 0 10 10" className="fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>}>Inline (default)</Button>
        </div>
      ),
    },
    {
      name: "Edge icon, tight widths",
      description: "The label stays centred on the button while it fits, slides toward the free side next, and truncates last.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button data-edge="back" className="w-28" variant="secondary" icon={<svg viewBox="0 0 12 12" className="fill-none stroke-current" strokeWidth="1.5"><path d="M10 6H2.5M5.5 2.5L2 6l3.5 3.5" /></svg>} iconPlacement="edge">Back</Button>
          <Button data-edge="date" className="w-[170px]" variant="secondary" size="sm" icon={<svg viewBox="0 0 12 12" className="fill-none stroke-current" strokeWidth="1.5"><path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" /></svg>} iconPlacement="edge">Date Added</Button>
          <Button data-edge="slide" className="w-32" variant="secondary" size="sm" icon={<svg viewBox="0 0 12 12" className="fill-none stroke-current" strokeWidth="1.5"><path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" /></svg>} iconPlacement="edge">Date Added</Button>
          <Button data-edge="trunc" className="w-28" variant="secondary" size="sm" icon={<svg viewBox="0 0 12 12" className="fill-none stroke-current" strokeWidth="1.5"><path d="M6 2v8M2.5 6.5L6 10l3.5-3.5" /></svg>} iconPlacement="edge">Date Added</Button>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Long labels end in an ellipsis at w-80; whitespace-normal wraps; loading keeps the layout.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-3">
          <Button icon={<svg viewBox="0 0 10 10" className="fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>} iconPlacement="edge">Play every track in this very long playlist name right now</Button>
          <Button variant="secondary" icon={<svg viewBox="0 0 12 12" className="fill-none stroke-current" strokeWidth="1.5"><path d="M10 6H2.5M5.5 2.5L2 6l3.5 3.5" /></svg>} iconPlacement="edge" size="sm">AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA</Button>
          <Button variant="secondary" icon={<svg viewBox="0 0 12 12" className="fill-none stroke-current" strokeWidth="1.5"><path d="M10 6H2.5M5.5 2.5L2 6l3.5 3.5" /></svg>} iconPlacement="edge" loading>Back</Button>
          <Button variant="ghost" icon={<svg viewBox="0 0 10 10" className="fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>}>Inline icon with a really long label that keeps going and going</Button>
          <Button progress={55} reserveLabels={["Uploading the whole holiday photo library, 100%", "Uploaded"]} className="h-auto py-2 whitespace-normal">Upload</Button>
          <Button variant="secondary" className="h-auto whitespace-normal py-2">Several lines on request: whitespace-normal with a height of its own</Button>
        </div>
      ),
    },
    {
      name: "Icon-only tiers",
      description: "Square sizes: icon-xs 20px, icon-sm 24px, icon 32px, icon-lg 48px. For text use compact.",
      render: () => (
        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" size="icon-xs" aria-label="Add">
            <svg viewBox="0 0 12 12" className="size-2.5 fill-none stroke-current"><path d="M6 2v8M2 6h8" /></svg>
          </Button>
          <Button variant="secondary" size="icon-sm" aria-label="Add">
            <svg viewBox="0 0 12 12" className="size-3 fill-none stroke-current"><path d="M6 2v8M2 6h8" /></svg>
          </Button>
          <Button variant="secondary" size="icon" aria-label="Add">
            <svg viewBox="0 0 12 12" className="size-4 fill-none stroke-current"><path d="M6 2v8M2 6h8" /></svg>
          </Button>
          <Button variant="secondary" size="icon-lg" aria-label="Add">
            <svg viewBox="0 0 12 12" className="size-6 fill-none stroke-current"><path d="M6 2v8M2 6h8" /></svg>
          </Button>
        </div>
      ),
    },
    {
      name: "Round transport",
      description: "shape=\"round\" with the soft-tinted ghost-soft variant for player controls.",
      render: () => (
        <div className="flex items-center justify-center gap-3">
          <Button variant="ghost-soft" size="icon" shape="round" aria-label="Previous">
            <svg viewBox="0 0 10 10" className="size-4 fill-current"><path d="M1 1h1.5v8H1zM9 1v8L3.5 5z" /></svg>
          </Button>
          <Button variant="primary" size="icon-lg" shape="round" aria-label="Play">
            <svg viewBox="0 0 10 10" className="size-6 fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>
          </Button>
          <Button variant="ghost-soft" size="icon" shape="round" aria-label="Next">
            <svg viewBox="0 0 10 10" className="size-4 fill-current"><path d="M8.5 1H9v8h-.5zM1 1l5.5 4L1 9z" /></svg>
          </Button>
        </div>
      ),
    },
    {
      name: "indicator",
      description: "indicator adds an aria-hidden StatusDot 2px in from the top end corner: true is the primary dot, a variant name picks the tone. The button's label carries the meaning.",
      render: () => (
        <div className="flex items-center justify-center gap-4">
          <Button size="icon-sm" variant="ghost-soft" shape="round" aria-label="Up next (3 tracks)" indicator>
            <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M3 4h10M3 8h10M3 12h6" /></svg>
          </Button>
          <Button size="icon" variant="secondary" aria-label="Inbox (unread)" indicator="danger">
            <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M2 8h3l1 2h4l1-2h3M2 8l2-5h8l2 5v5H2z" /></svg>
          </Button>
          <Button size="icon" variant="ghost" aria-label="Settings (update available)" indicator="warning" loading>
            <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="2.5" /><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2" /></svg>
          </Button>
        </div>
      ),
    },
    {
      name: "Icon-only (compact)",
      description: "size=\"icon-sm\" suits dense inline contexts, such as a table-cell audio player's play/pause toggle, where the text-sized buttons pad too widely around a single glyph. size=\"icon-xs\" is the micro tier (20px) for sidebar-header icon rows.",
      render: () => (
        <div className="flex items-center justify-center gap-3">
          <Button variant="ghost" size="icon-sm" aria-label="Play">
            <svg viewBox="0 0 10 10" className="size-3 fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>
          </Button>
          <Button variant="secondary" size="icon-sm" aria-label="Pause">
            <svg viewBox="0 0 10 10" className="size-3 fill-current"><rect x="1" y="1" width="3" height="8" rx="0.5" /><rect x="6" y="1" width="3" height="8" rx="0.5" /></svg>
          </Button>
          <Button variant="ghost" size="icon-xs" aria-label="New file">
            <svg viewBox="0 0 12 12" className="size-2.5 fill-none stroke-current"><path d="M6 2v8M2 6h8" /></svg>
          </Button>
          <Button variant="ghost" size="icon-xs" aria-label="Refresh">
            <svg viewBox="0 0 12 12" className="size-2.5 fill-none stroke-current"><path d="M10 6a4 4 0 11-1.2-2.8M10 1v2.5H7.5" /></svg>
          </Button>
        </div>
      ),
    },
    {
      name: "Icon sizing",
      description: "Unsized child icons follow the button size: 12px in icon-xs, 16px in sm/md/icon-sm/icon, 20px in lg/icon-lg. An icon's own size class wins.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button variant="secondary" size="icon-xs" aria-label="Add">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
          </Button>
          <Button variant="secondary" size="icon-sm" aria-label="Add">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
          </Button>
          <Button variant="secondary" size="sm">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
            Small
          </Button>
          <Button variant="secondary" size="md">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
            Medium
          </Button>
          <Button variant="secondary" size="lg">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
            Large
          </Button>
          <Button variant="secondary" size="icon" aria-label="Add (explicit size-6)">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-6"><path d="M12 5v14M5 12h14" /></svg>
          </Button>
        </div>
      ),
    },
    {
      name: "Touch target",
      description: "On coarse pointers, sm and md get an invisible 44px hit area; icon-sm and icon-xs do not.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-6">
          <Button size="sm">Small (hit area 44px)</Button>
          <Button size="md">Medium (hit area 44px)</Button>
          <Button size="icon-sm" variant="ghost" aria-label="Play (dense tier, no expansion)">
            <svg viewBox="0 0 10 10" className="size-3 fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>
          </Button>
        </div>
      ),
    },
    {
      name: "touch",
      description: "touch gives icon-sm and icon-xs a 44px press area; keep the neighbours that far apart.",
      render: () => (
        <div className="flex items-center justify-center gap-6">
          <Button touch size="icon-sm" variant="ghost" aria-label="Play">
            <svg viewBox="0 0 10 10" className="size-3 fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>
          </Button>
          <Button touch size="icon-xs" variant="ghost" aria-label="Dismiss">
            <svg viewBox="0 0 10 10" className="size-3 stroke-current" strokeWidth="1.5"><path d="M2 2l6 6M8 2L2 8" /></svg>
          </Button>
        </div>
      ),
    },
    {
      name: "Outline focus",
      description: "data-focus-style=\"outline\" swaps the focus ring for an outline across a subtree.",
      render: () => (
        <div data-focus-style="outline" className="flex flex-wrap items-center justify-center gap-4">
          <Button variant="primary">Save changes</Button>
          <Button variant="secondary">Cancel</Button>
          <Link href="https://example.com" size="target">Read the guide</Link>
        </div>
      ),
    },
    {
      name: "On a tinted surface",
      description: "Ghost and ghost-soft draw no blur at rest, so they vanish into a tinted chip or strip; they frost only on hover.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-4">
          <span data-tint="ghost" className="inline-flex rounded-ui bg-primary/15 p-2">
            <Button variant="ghost" size="icon-sm" aria-label="Remove">
              <svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M1 1l6 6M7 1l-6 6" /></svg>
            </Button>
          </span>
          <span data-tint="soft" className="inline-flex rounded-ui bg-primary/15 p-2">
            <Button variant="ghost-soft" size="icon-sm" aria-label="Remove">
              <svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M1 1l6 6M7 1l-6 6" /></svg>
            </Button>
          </span>
        </div>
      ),
    },
    {
      name: "blur={false}",
      description: "blur={false} drops the backdrop blur primary, secondary and danger draw at rest, so they sit cleanly on glass or tinted surfaces.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-4 rounded-ui bg-primary/15 p-6">
          <Button blur={false} variant="primary">Primary</Button>
          <Button blur={false} variant="secondary">Secondary</Button>
          <Button blur={false} variant="danger">Danger</Button>
        </div>
      ),
    },
    {
      name: "Toggle (pressed)",
      description: "pressed makes a Button a toggle: aria-pressed is always set, and the pressed state adds a brand label and inset edge, not just a fill.",
      render: () => <ToggleDemo />,
    },
    {
      name: "progress",
      description: "progress (0 to 100) fills the button's ground from the start edge and sets aria-busy. It does not disable the button.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button progress={44}>Uploading 44%</Button>
          <Button variant="secondary" progress={60}>Exporting 60%</Button>
          <Button variant="danger" progress={25}>Deleting 25%</Button>
          <Button variant="ghost" progress={70}>Syncing 70%</Button>
          <Button variant="dashed" progress={35}>Importing 35%</Button>
          <Button size="icon" shape="round" progress={50} aria-label="Cancel download">
            <svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M1 1l6 6M7 1l-6 6" /></svg>
          </Button>
        </div>
      ),
    },
    {
      name: "reserveLabels",
      description: "reserveLabels lists the labels still to come, so the width is the widest one's from the start.",
      render: () => <SaveDemo />,
    },
    {
      name: "Disabled & loading",
      render: () => (
        <div className="flex flex-wrap justify-center gap-3">
          <Button disabled>Disabled</Button>
          <Button loading>Loading</Button>
          <Button variant="danger" loading>
            Deleting
          </Button>
          <Button variant="secondary" size="icon-sm" loading aria-label="Play (buffering)">
            <svg viewBox="0 0 10 10" className="size-3 fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>
          </Button>
          <Button variant="primary" size="icon-lg" shape="round" loading aria-label="Play (buffering)">
            <svg viewBox="0 0 10 10" className="size-6 fill-current"><path d="M2 1l7 4-7 4V1z" /></svg>
          </Button>
        </div>
      ),
    },
  ],
};
export default entry;
