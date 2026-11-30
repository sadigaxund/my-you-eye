import { useState } from "react";
import type { ShowcaseEntry } from "../../../showcase/types";
import { Toolbar } from ".";
import type { ToolbarFilterChip } from ".";
import { Input } from "../../input";
import { Button } from "../../button";
import { Badge } from "../../badge";

function ToolbarWithChipsDemo() {
  const [active, setActive] = useState([
    { key: "status", label: "Status: Active" },
    { key: "role", label: "Role: Editor" },
    { key: "date", label: "Last 30 days" },
  ]);
  const chips: ToolbarFilterChip[] = active.map((c) => ({
    ...c,
    onRemove: () => setActive((cur) => cur.filter((x) => x.key !== c.key)),
  }));

  return (
    <div className="w-full max-w-2xl">
      <Toolbar
        leading={<span className="text-sm font-medium text-fg">Orders</span>}
        search={<Input placeholder="Search orders..." size="sm" className="min-w-56" />}
        filters={
          <>
            <Button size="sm" variant="secondary">Status</Button>
            <Button size="sm" variant="secondary">Date</Button>
          </>
        }
        actions={
          <>
            <Button size="sm" variant="secondary">Export</Button>
            <Button size="sm">New order</Button>
          </>
        }
        resultCount={`${128 - chips.length * 12} results`}
        chips={chips}
        onClearAll={() => setActive([])}
      />
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "Toolbar",
  group: "patterns",
  description: "A composable app toolbar: leading label, search, filters, and actions up top, with an optional result-count and active-filter-chip row below.",
  demos: [
    {
      name: "All slots filled",
      render: () => (
        <div className="flex justify-center">
          <div className="w-full max-w-2xl">
            <Toolbar
              search={<Input placeholder="Search orders..." size="sm" className="min-w-56" />}
              filters={
                <>
                  <Button size="sm" variant="secondary">Status</Button>
                  <Button size="sm" variant="secondary">Date</Button>
                  <Badge variant="primary" tone="soft">2 active</Badge>
                </>
              }
              actions={
                <>
                  <Button size="sm" variant="secondary">Export</Button>
                  <Button size="sm">New order</Button>
                </>
              }
            />
          </div>
        </div>
      ),
    },
    {
      name: "With leading label",
      render: () => (
        <div className="flex justify-center">
          <div className="w-full max-w-2xl">
            <Toolbar
              leading={<span className="text-sm font-medium text-fg">Team members</span>}
              search={<Input placeholder="Search members..." size="sm" className="min-w-56" />}
              actions={<Button size="sm">Invite</Button>}
            />
          </div>
        </div>
      ),
    },
    {
      name: "Result count + removable filter chips",
      render: () => (
        <div className="flex justify-center">
          <ToolbarWithChipsDemo />
        </div>
      ),
    },
    {
      name: "Narrow / responsive collapse",
      render: () => (
        <div className="flex justify-center">
          <div className="w-72 border border-dashed border-muted/40 rounded-ui p-2 space-y-1">
            <div className="flex items-center justify-between gap-1 mb-1">
              <span className="text-xs text-muted font-mono">288px container</span>
              <svg viewBox="0 0 12 12" className="size-3 stroke-muted" fill="none"><path d="M1 1v10M11 1v10" strokeWidth="1.3" strokeLinecap="round" /><path d="M4 1v10M8 1v10" strokeWidth="0.5" strokeLinecap="round" opacity="0.4" /></svg>
            </div>
            <Toolbar
              search={<Input placeholder="Search files..." size="sm" />}
              filters={
                <Button size="sm" variant="secondary" className="text-xs px-2">
                  <svg viewBox="0 0 10 10" className="size-3 fill-current"><path d="M1 2h8v1H1V2zm1 3h6v1H2V5zm1 3h4v1H3V8z" /></svg>
                  Type
                </Button>
              }
              actions={
                <Button size="sm" className="text-xs px-2">
                  <svg viewBox="0 0 10 10" className="size-3 fill-current"><path d="M5 1v8M1 5h8" stroke="currentColor" strokeWidth="1.5" fill="none" /></svg>
                  New
                </Button>
              }
              resultCount="42 results"
            />
          </div>
        </div>
      ),
    },
    {
      name: "Grow + end-aligned meta",
      description: "searchGrow fills spare row width; metaAlign=\"end\" pushes Clear all and the count right.",
      render: () => (
        <div className="flex justify-center">
          <div className="w-full max-w-3xl">
            <Toolbar
              searchGrow
              metaAlign="end"
              search={<Input type="search" placeholder="Search library..." size="sm" />}
              filters={
                <>
                  <Button size="sm" variant="secondary">Filter</Button>
                  <Button size="sm" variant="secondary">Sort</Button>
                </>
              }
              chips={[
                { key: "genre", label: "Genre: Ambient", onRemove: () => undefined },
                { key: "year", label: "Year: 2024", onRemove: () => undefined },
                { key: "fav", label: "Favourites", onRemove: () => undefined },
              ]}
              onClearAll={() => undefined}
              resultCount="812 tracks"
            />
          </div>
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="flex justify-center">
          <div className="w-80 flex flex-col gap-4">
            <Toolbar
              searchGrow
              metaAlign="end"
              search={<Input type="search" placeholder="Search..." size="sm" />}
              filters={<Button size="sm" variant="secondary">Filter</Button>}
              chips={[
                { key: "a", label: "Artist: An extremely long artist name that keeps going and going well past the edge" },
                { key: "b", label: "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX" },
              ]}
              onClearAll={() => undefined}
              resultCount="12,408,112 tracks"
            />
            <Toolbar searchGrow metaAlign="end" search={<Input type="search" placeholder="Search..." size="sm" />} />
          </div>
        </div>
      ),
    },
  ],
};
export default entry;
