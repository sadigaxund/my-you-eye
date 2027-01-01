import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Collapsible } from ".";
import { Button } from "../button";
import { Input } from "../input";
import { Label } from "../label";
import { Switch } from "../switch";

function AdvancedDemo() {
  return (
    <div className="mx-auto max-w-md">
      <Collapsible title="Advanced options">
        <div className="flex flex-col gap-3 pt-2 ps-6">
          <div className="flex flex-col gap-1">
            <Label htmlFor="co-template">Filename template</Label>
            <Input id="co-template" defaultValue="%(artist)s - %(title)s" />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="co-bitrate">Bitrate (kbps)</Label>
            <Input id="co-bitrate" defaultValue="256" />
          </div>
          <div className="flex items-center gap-2">
            <Switch id="co-meta" aria-label="Embed metadata" />
            <Label htmlFor="co-meta">Embed metadata</Label>
          </div>
        </div>
      </Collapsible>
      <p className="mt-2 text-sm text-muted">Type in a field, close the section, reopen it: the values stay.</p>
    </div>
  );
}

function ControlledDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="mx-auto flex max-w-md flex-col gap-3">
      <div className="flex items-center gap-3">
        <Button size="sm" variant="secondary" onClick={() => setOpen((o) => !o)}>
          {open ? "Collapse from outside" : "Expand from outside"}
        </Button>
        <span className="text-sm text-muted font-mono">open = {String(open)}</span>
      </div>
      <Collapsible title="Current source" open={open} onOpenChange={setOpen}>
        <p className="pt-2 ps-6 text-sm text-fg">Local library, 1,284 tracks, last scanned 2 minutes ago.</p>
      </Collapsible>
    </div>
  );
}

const longTitle = "A very long section title that would normally wrap across several lines in a narrow sidebar and push the layout around";
const unbroken = "x".repeat(220);

const entry: ShowcaseEntry = {
  title: "Collapsible",
  group: "display",
  description: "A disclosure section that keeps its content mounted, so form state survives closing.",
  demos: [
    { name: "Advanced options", description: "Closed content stays mounted but is inert.", render: () => <AdvancedDemo /> },
    { name: "Controlled", render: () => <ControlledDemo /> },
    {
      name: "Default open",
      render: () => (
        <div className="mx-auto max-w-md">
          <Collapsible title="Output format" defaultOpen>
            <p className="pt-2 ps-6 text-sm text-fg">FLAC, 16-bit / 44.1 kHz, with embedded cover art.</p>
          </Collapsible>
        </div>
      ),
    },
    {
      name: "Sizes",
      description: "size=\"sm\" (default) and size=\"md\" match the Button tiers; the chevron centres on the capitals.",
      render: () => (
        <div className="mx-auto flex max-w-md flex-col gap-3">
          <Collapsible title="Small section (sm)" size="sm" defaultOpen>
            <p className="pt-2 ps-6 text-sm text-fg">Header is 32px with text-xs.</p>
          </Collapsible>
          <Collapsible title="Medium section (md)" size="md" defaultOpen>
            <p className="pt-2 ps-6 text-sm text-fg">Header is 40px with text-sm, like an md list label.</p>
          </Collapsible>
        </div>
      ),
    },
    {
      name: "textSize=\"sm\"",
      description: "size=\"sm\" keeps the 32px header; textSize=\"sm\" sets its text to text-sm.",
      render: () => (
        <div className="mx-auto flex max-w-md flex-col gap-3">
          <Collapsible title="Playback quality" size="sm" textSize="sm" defaultOpen>
            <p className="pt-2 ps-6 text-sm text-fg">Header is 32px with text-sm.</p>
          </Collapsible>
          <Collapsible title="Downloads" size="sm" textSize="sm">
            <p className="pt-2 ps-6 text-sm text-fg">Hidden until opened.</p>
          </Collapsible>
        </div>
      ),
    },
    {
      name: "FAQ",
      description: "textSize, contentAlign=\"title\" and chevron=\"end\" for questions and answers.",
      render: () => (
        <div className="mx-auto flex max-w-md flex-col gap-1">
          <Collapsible title="Can I change my plan later?" size="md" textSize="lg" contentAlign="title" defaultOpen>
            <p className="pb-2 text-base text-fg">Yes. The change applies from the next billing day.</p>
          </Collapsible>
          <Collapsible title="What happens to my files if I cancel?" size="md" textSize="lg" contentAlign="title">
            <p className="pb-2 text-base text-fg">They stay for thirty days, then they are removed.</p>
          </Collapsible>
          <Collapsible title="Do you offer refunds?" size="md" textSize="base" contentAlign="title" chevron="end" defaultOpen>
            <p className="pb-2 text-sm text-fg">Within fourteen days of a charge, in full.</p>
          </Collapsible>
          <Collapsible title="Where is my data stored?" size="md" textSize="base" contentAlign="title" chevron="end">
            <p className="pb-2 text-sm text-fg">In the region you picked when you signed up.</p>
          </Collapsible>
        </div>
      ),
    },
    {
      name: "Disabled",
      render: () => (
        <div className="mx-auto max-w-md">
          <Collapsible title="Advanced options (unavailable while exporting)" disabled>
            <p className="pt-2 ps-6 text-sm text-fg">Not reachable.</p>
          </Collapsible>
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="flex flex-col items-center gap-3">
          <div className="w-80">
            <Collapsible title={longTitle} defaultOpen>
              <p className="pt-2 ps-6 text-sm text-fg wrap-anywhere">{unbroken}</p>
            </Collapsible>
          </div>
          <div className="w-80">
            <Collapsible title={unbroken}>
              <p className="pt-2 ps-6 text-sm text-fg">Hidden until opened.</p>
            </Collapsible>
          </div>
          <div className="w-80">
            <Collapsible title={longTitle} size="md">
              <p className="pt-2 ps-6 text-sm text-fg">Hidden until opened.</p>
            </Collapsible>
          </div>
          <div className="w-80">
            <Collapsible title={longTitle} size="md" textSize="lg" chevron="end" contentAlign="title" defaultOpen>
              <p className="pt-2 text-sm text-fg wrap-anywhere">{unbroken}</p>
            </Collapsible>
          </div>
          <div className="w-80">
            <Collapsible title="Empty section" defaultOpen>{null}</Collapsible>
          </div>
        </div>
      ),
    },
  ],
};
export default entry;
