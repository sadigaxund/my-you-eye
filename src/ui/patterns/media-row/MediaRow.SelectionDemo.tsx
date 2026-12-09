import { useState } from "react";
import { MediaRow, useRowSelection } from ".";
import { Button } from "../../button";
import { SelectionBar } from "../selection-bar";

const IDS = ["a", "b", "c", "d", "e"];
const MoreIcon = (
  <svg viewBox="0 0 16 16" fill="currentColor" className="size-3" aria-hidden="true">
    <circle cx="3" cy="8" r="1.4" /><circle cx="8" cy="8" r="1.4" /><circle cx="13" cy="8" r="1.4" />
  </svg>
);

/**
 * Stateful demo. Hover a row (or Tab to it) for the cover checkbox; Ctrl/Cmd-click toggles,
 * Shift-click picks a range, Esc clears; on a touch screen hold a row, then drag to pick a range.
 * The second row is the current track (`active`), to show its look differs from a picked row.
 */
export function SelectionDemo() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const sel = useRowSelection({ ids: IDS, selected, onSelectedChange: setSelected });
  const act = <Button size="icon-sm" variant="ghost" aria-label="More">{MoreIcon}</Button>;
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2" {...sel.listProps}>
      {sel.selecting && <SelectionBar count={sel.count} total={sel.total} onClear={sel.clear} onSelectAll={sel.selectAll} actions={[]} />}
      <div className="flex flex-col gap-1">
        <MediaRow index={1} title="Midnight City" subtitle="M83" meta="4:03" actions={act} onSelect={() => {}} {...sel.rowProps("a")} />
        <MediaRow index={2} title="Intro" subtitle="The xx" meta="2:07" active playing onSelect={() => {}} {...sel.rowProps("b")} />
        <MediaRow index={3} title="Windowlicker" subtitle="Aphex Twin" meta="6:07" actions={act} onSelect={() => {}} {...sel.rowProps("c")} />
        <MediaRow index={4} title="Hide and Seek" subtitle="Imogen Heap · Offline" meta="4:51" disabled onSelect={() => {}} {...sel.rowProps("d")} />
        <MediaRow index={5} title="Teardrop" subtitle="Massive Attack" onSelect={() => {}} {...sel.rowProps("e")} />
      </div>
    </div>
  );
}
