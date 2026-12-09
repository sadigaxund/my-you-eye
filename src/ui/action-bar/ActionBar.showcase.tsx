import type { ShowcaseEntry } from "../../showcase/types";
import { ActionBar } from ".";
import { Button } from "../button";
import { Input } from "../input";

const long = "x".repeat(220);

function Filler({ rows }: { rows: number }) {
  const lines = [
    "Track 01 - Opening theme, remastered edition",
    "Track 02 - Slow burn (extended mix)",
    "Track 03 - Harbour lights",
    "Track 04 - Interlude for strings",
    "Track 05 - The long way home",
    "Track 06 - Static and snow",
  ];
  return (
    <ul className="flex flex-col gap-3 p-panel text-sm text-fg">
      {Array.from({ length: rows }, (_, i) => <li key={i}>{lines[i % lines.length]}</li>)}
    </ul>
  );
}

const entry: ShowcaseEntry = {
  title: "ActionBar",
  group: "display",
  description: "A bar pinned to the bottom of its scroll container, with an optional progress line.",
  demos: [
    {
      name: "In a scrolling container",
      description: "Scroll the box: the bar stays at the bottom and the last row clears it.",
      render: () => (
        <div className="h-80 overflow-auto rounded-ui border border-border bg-bg">
          <Filler rows={24} />
          <ActionBar aria-label="Export">
            <Input aria-label="File name" size="sm" defaultValue="mixtape-2026" className="w-40" />
            <span className="min-w-0 flex-1 truncate text-sm text-muted">24 tracks selected</span>
            <Button variant="ghost" size="sm">Advanced</Button>
            <Button size="sm">Download</Button>
          </ActionBar>
        </div>
      ),
    },
    {
      name: "With progress",
      description: "The progress slot is drawn flush on the top edge.",
      render: () => (
        <div className="h-80 overflow-auto rounded-ui border border-border bg-bg">
          <Filler rows={24} />
          <ActionBar aria-label="Export progress" progress={<div className="h-0.5 w-2/3 bg-primary" />}>
            <span className="min-w-0 flex-1 truncate text-sm text-fg">Encoding track 16 of 24</span>
            <Button variant="secondary" size="sm">Cancel</Button>
          </ActionBar>
        </div>
      ),
    },
    {
      name: "With offset",
      description: "offset lifts the bar above a fixed element, here a mini player.",
      render: () => (
        <div className="relative">
          <div className="h-80 overflow-auto rounded-ui border border-border bg-bg">
            <Filler rows={24} />
            <ActionBar aria-label="Library actions" offset="3rem">
              <span className="min-w-0 flex-1 truncate text-sm text-muted">3 selected</span>
              <Button size="sm">Add to playlist</Button>
            </ActionBar>
          </div>
          <div className="absolute inset-x-0 bottom-0 flex h-12 items-center rounded-b-ui border border-border bg-surface-opaque px-panel-sm text-sm text-fg">
            Now playing: Harbour lights
          </div>
        </div>
      ),
    },
    {
      name: "In flow",
      description: "position=\"static\": the bar ends the content and scrolls with it; the progress line stays on its top edge.",
      render: () => (
        <div className="h-72 overflow-auto rounded-ui border border-border bg-bg">
          <Filler rows={14} />
          <ActionBar aria-label="Form actions" position="static" progress={<div className="h-0.5 w-2/3 bg-primary" />}>
            <span className="min-w-0 flex-1 truncate text-sm text-muted">Saving 2 of 3 changes</span>
            <Button variant="ghost" size="sm">Cancel</Button>
            <Button size="sm">Save</Button>
          </ActionBar>
        </div>
      ),
    },
    {
      name: "Flat",
      render: () => (
        <div className="h-56 overflow-auto rounded-ui border border-border bg-bg">
          <Filler rows={14} />
          <ActionBar aria-label="Footer actions" variant="flat">
            <span className="min-w-0 flex-1 truncate text-sm text-muted">Unsaved changes</span>
            <Button size="sm">Save</Button>
          </ActionBar>
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="flex flex-col items-center gap-3">
          <div className="h-72 w-80 overflow-auto rounded-ui border border-border bg-bg">
            <Filler rows={12} />
            <ActionBar aria-label="Stress actions" progress={<div className="h-0.5 w-1/2 bg-primary" />}>
              <span className="min-w-0 flex-1 truncate text-sm text-fg" title={long}>{long}</span>
              <Input aria-label="Long file name" size="sm" defaultValue="A very long exported file name for the extended director's cut.flac" className="w-full" />
              <Button variant="ghost" size="sm">Advanced options</Button>
              <Button variant="secondary" size="sm">Start a new export</Button>
              <Button size="sm">Download everything</Button>
            </ActionBar>
          </div>
          <div className="h-48 w-80 overflow-auto rounded-ui border border-border bg-bg">
            <Filler rows={6} />
            <ActionBar aria-label="In-flow stress" position="static">
              <span className="min-w-0 flex-1 truncate text-sm text-fg" title={long}>{long}</span>
              <Button size="sm">Download everything</Button>
            </ActionBar>
          </div>
          <p className="text-sm text-muted">Zero state: an ActionBar with no children renders nothing.</p>
          <div className="w-80 rounded-ui border border-border p-panel-sm text-sm text-muted">
            <ActionBar aria-label="Empty">{null}</ActionBar>
            Nothing rendered above this line.
          </div>
        </div>
      ),
    },
  ],
};
export default entry;
