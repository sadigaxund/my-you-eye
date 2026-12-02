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
