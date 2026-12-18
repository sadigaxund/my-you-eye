import type { ShowcaseEntry } from "../../showcase/types";
import { useState } from "react";
import { Badge } from ".";
import { Button } from "../button";
import { DataTable } from "../patterns/data-table";

function FilterPillsDemo() {
  const [filters, setFilters] = useState(["Bass +3 dB", "Genre: Jazz", "Year: 1959"]);
  return (
    <div className="flex min-h-8 flex-wrap items-center justify-center gap-2">
      {filters.length === 0 && <span className="text-sm text-muted">No active filters</span>}
      {filters.map((f) => (
        <Badge key={f} variant="primary" tone="soft" onRemove={() => setFilters((cur) => cur.filter((x) => x !== f))}>
          {f}
        </Badge>
      ))}
    </div>
  );
}

// A 14px, 24-grid x with a 2px stroke: the shape and size of a lucide `X`.
const GlyphX = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const entry: ShowcaseEntry = {
  title: "Badge",
  group: "display",
  demos: [
    {
      name: "Variants (solid)",
      render: () => (
        <div className="flex flex-wrap justify-center gap-2">
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="primary">Primary</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="danger">Danger</Badge>
        </div>
      ),
    },
    {
      name: "Variants (soft)",
      render: () => (
        <div className="flex flex-wrap justify-center gap-2">
          <Badge variant="neutral" tone="soft">Neutral</Badge>
          <Badge variant="primary" tone="soft">Primary</Badge>
          <Badge variant="success" tone="soft">Success</Badge>
          <Badge variant="warning" tone="soft">Warning</Badge>
          <Badge variant="danger" tone="soft">Danger</Badge>
        </div>
      ),
    },
    {
      name: "Sizes",
      description: "md is the default chip; sm (22px) fits inside 32px controls such as TagInput size=\"sm\".",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge size="md" variant="primary" tone="soft">Medium</Badge>
          <Badge size="sm" variant="primary" tone="soft">Small</Badge>
          <Badge size="md" variant="success">Medium</Badge>
          <Badge size="sm" variant="success">Small</Badge>
          <Badge size="sm" variant="neutral">
            Supercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocious
          </Badge>
        </div>
      ),
    },
    {
      name: "Control height",
      description: "size=\"control\" is 32px with Button sm's text, so chips sit beside sm Buttons; with onRemove the x stays a 24px keyboard target.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button data-ctl="btn" size="sm" variant="secondary">Add effect</Button>
          <Badge data-ctl="chip" size="control" variant="primary" tone="soft" onRemove={() => {}}>Bass +3 dB</Badge>
          <Badge data-ctl="chip" size="control" variant="neutral" onRemove={() => {}}>Reverb</Badge>
          <Badge data-ctl="chip" size="control" variant="success" tone="soft">Applied</Badge>
          <Badge data-ctl="chip" size="control" variant="warning" tone="soft" onRemove={() => {}}>Limiter</Badge>
          <Badge data-ctl="chip" size="control" variant="danger" onRemove={() => {}}>Clipping</Badge>
          <Button data-ctl="btn" size="sm">Apply</Button>
        </div>
      ),
    },
    {
      name: "Counts",
      description: "Number-only content (counts, durations) is centred on its digits, which have no lowercase to compensate for.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Badge variant="primary">1</Badge>
          <Badge variant="primary">12</Badge>
          <Badge variant="danger">99+</Badge>
          <Badge size="sm" variant="neutral" tone="soft">4:03</Badge>
          <Badge size="sm" variant="primary" tone="soft">{3}</Badge>
          <Button size="sm" variant="secondary">
            Filter
            <Badge size="sm" variant="primary">1</Badge>
          </Button>
        </div>
      ),
    },
    {
      name: "Corner count",
      description: "size=\"count\" is a 16px pill with a 2px surface ring, placed at the corner of a 32px control with absolute -end-2 -top-2.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-6">
          <span data-corner="1" className="relative inline-flex">
            <Button size="icon" variant="secondary" aria-label="Filters (1 active)">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M4.5 8h7M7 12h2" /></svg>
            </Button>
            <Badge size="count" variant="primary" className="absolute -end-2 -top-2" aria-hidden="true">1</Badge>
          </span>
          <span className="relative inline-flex">
            <Button size="icon" variant="secondary" aria-label="Effects (12 active)">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M8 2v12M2 8h12" /></svg>
            </Button>
            <Badge size="count" variant="danger" className="absolute -end-2 -top-2" aria-hidden="true">12</Badge>
          </span>
          <span className="relative inline-flex">
            <Button size="icon" variant="ghost" aria-label="Unread (99+)">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M3 11V7a5 5 0 0 1 10 0v4l1 1H2l1-1zM6.5 14h3" /></svg>
            </Button>
            <Badge size="count" variant="danger" className="absolute -end-2 -top-2" aria-hidden="true">99+</Badge>
          </span>
          <span className="relative inline-flex">
            <Button size="icon" variant="secondary" aria-label="Queue (3)">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M3 4h10M3 8h10M3 12h6" /></svg>
            </Button>
            <Badge size="count" variant="neutral" tone="solid" className="absolute -end-2 -top-2" aria-hidden="true">3</Badge>
          </span>
        </div>
      ),
    },
    {
      name: "Long label",
      render: () => (
        <div className="mx-auto flex max-w-sm flex-wrap items-center justify-center gap-2">
          <Badge variant="neutral">Neutral</Badge>
          <Badge variant="primary">
            Supercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocious
          </Badge>
          <Badge variant="success">Success</Badge>
        </div>
      ),
    },
    {
      name: "Removable",
      description: "onRemove adds an x button (24px hit area, Tab reachable); the accessible name is \"Remove <label>\".",
      render: () => (
        <div className="flex flex-col items-center gap-3">
          <FilterPillsDemo />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge variant="neutral" onRemove={() => {}}>Neutral</Badge>
            <Badge variant="primary" onRemove={() => {}}>Primary</Badge>
            <Badge variant="success" onRemove={() => {}}>Success</Badge>
            <Badge variant="warning" onRemove={() => {}}>Warning</Badge>
            <Badge variant="danger" onRemove={() => {}}>Danger</Badge>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge variant="neutral" tone="soft" onRemove={() => {}}>Neutral</Badge>
            <Badge variant="primary" tone="soft" onRemove={() => {}}>Primary</Badge>
            <Badge variant="success" tone="soft" onRemove={() => {}}>Success</Badge>
            <Badge variant="warning" tone="soft" onRemove={() => {}}>Warning</Badge>
            <Badge variant="danger" tone="soft" onRemove={() => {}}>Danger</Badge>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge size="sm" variant="primary" tone="soft" onRemove={() => {}}>Small</Badge>
            <Badge variant="primary" tone="soft" onRemove={() => {}} removeLabel="Remove Bass boost">
              <em>Bass</em> +3 dB
            </Badge>
          </div>
        </div>
      ),
    },
    {
      name: "removeIcon and removeHover",
      description: "removeIcon swaps the glyph (here a 14px lucide-style x); removeHover sets the hover tint of the x button.",
      render: () => (
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge variant="neutral" size="control" removeIcon={<GlyphX />} onRemove={() => {}}>Jazz</Badge>
            <Badge variant="neutral" size="control" removeIcon={<GlyphX />} onRemove={() => {}}>Blues</Badge>
            <Badge variant="neutral" size="control" removeIcon={<GlyphX />} onRemove={() => {}}>Soul</Badge>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge variant="neutral" size="control" removeHover="danger" removeIcon={<GlyphX />} onRemove={() => {}}>Danger hover</Badge>
            <Badge variant="neutral" size="control" removeHover="soft" removeIcon={<GlyphX />} onRemove={() => {}}>Soft hover</Badge>
          </div>
        </div>
      ),
    },
    {
      name: "removeHover strength",
      description: "On a soft chip the x button hovers at 20% (the default), visible over the chip's own 15% fill; \"tint\" restores 15%. Hover each x.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Badge variant="primary" tone="soft" size="control" removeIcon={<GlyphX />} onRemove={() => {}}>Default (20%)</Badge>
          <Badge variant="primary" tone="soft" size="control" removeHover="tint" removeIcon={<GlyphX />} onRemove={() => {}}>tint (15%)</Badge>
          <Badge variant="primary" tone="soft" removeHover="strong" onRemove={() => {}}>strong</Badge>
        </div>
      ),
    },
    {
      name: "ringTone",
      description: "The count ring is --color-surface-opaque by default; ringTone=\"surface\" uses --color-surface, which is see-through on glass and frosted themes.",
      render: () => (
        <div className="flex items-center justify-center gap-8">
          <span className="relative inline-flex">
            <Button size="icon" variant="secondary" aria-label="Effects (3 active)">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M4.5 8h7M7 12h2" /></svg>
            </Button>
            <Badge size="count" variant="primary" className="absolute -end-2 -top-2" aria-hidden="true">3</Badge>
          </span>
          <span className="relative inline-flex">
            <Button size="icon" variant="secondary" aria-label="Effects (3 active)">
              <svg viewBox="0 0 16 16" aria-hidden="true" className="fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M2 4h12M4.5 8h7M7 12h2" /></svg>
            </Button>
            <Badge size="count" variant="primary" ringTone="surface" className="absolute -end-2 -top-2" aria-hidden="true">3</Badge>
          </span>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A 220-character token, a long label, a zero state and a narrow table cell, all inside a w-80 box.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col items-start gap-3">
          <div className="flex w-full flex-col items-start gap-2">
            <Badge variant="primary" tone="soft" onRemove={() => {}}>
              Supercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocious
            </Badge>
            <Badge variant="neutral" onRemove={() => {}}>A very long realistic filter label that has to wrap inside its container</Badge>
            <Badge variant="neutral" size="sm">Supercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocious</Badge>
            <Badge variant="danger" onRemove={() => {}}>Viewer</Badge>
            <Badge variant="primary" tone="soft" size="control" onRemove={() => {}}>
              Supercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocioussupercalifragilisticexpialidocious
            </Badge>
            <Badge variant="danger" size="count">99999+</Badge>
            <Badge variant="neutral" size="control">A very long realistic filter label that truncates at control height</Badge>
          </div>
          <p className="text-xs text-muted">Zero state: with no badges, show a plain note instead (see Removable).</p>
          <DataTable
            columns={[{ key: "name", header: "Name" }]}
            rows={[{ name: "Ada Lovelace" }, { name: "Grace Hopper" }]}
            rowKey={(row) => String(row.name)}
            actionsHeader="Filter"
            actionsWidth="45%"
            renderActions={(row) => (
              <Badge variant="primary" tone="soft" onRemove={() => {}} removeLabel={`Remove filter for ${row.name}`}>
                Viewer
              </Badge>
            )}
          />
        </div>
      ),
    },
  ],
};
export default entry;
