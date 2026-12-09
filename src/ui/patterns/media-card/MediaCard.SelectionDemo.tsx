import { useState } from "react";
import { MediaCard } from ".";
import { MediaGrid } from "../media-grid";
import { useRowSelection } from "../media-row";
import { SelectionBar } from "../selection-bar";

const IDS = ["a", "b", "c", "d"];

/** Stateful demo: a MediaGrid of selectable cards driven by useRowSelection, with a SelectionBar above. */
export function SelectionDemo() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const sel = useRowSelection({ ids: IDS, selected, onSelectedChange: setSelected });
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2" {...sel.listProps}>
      {sel.selecting && <SelectionBar count={sel.count} total={sel.total} onClear={sel.clear} onSelectAll={sel.selectAll} actions={[]} />}
      <MediaGrid>
        <MediaCard title="Hurry Up, We're Dreaming" subtitle="M83 · 2011" onSelect={() => {}} {...sel.rowProps("a")} />
        <MediaCard title="xx" subtitle="The xx · 2009" active onSelect={() => {}} {...sel.rowProps("b")} />
        <MediaCard title="Drukqs" subtitle="Aphex Twin · 2001" onSelect={() => {}} {...sel.rowProps("c")} />
        <MediaCard title="Offline album" subtitle="Unavailable" disabled onSelect={() => {}} {...sel.rowProps("d")} />
      </MediaGrid>
    </div>
  );
}
