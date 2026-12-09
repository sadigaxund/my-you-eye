import { useState } from "react";
import { SelectionBar } from ".";
import { MediaRow, useRowSelection } from "../media-row";
import { AddIcon, DownloadIcon, ShareIcon, TrashIcon } from "./SelectionBar.icons";

const IDS = ["a", "b", "c", "d", "e"];

/** Stateful demo: SelectionBar inline above a selectable MediaRow list. */
export function ListDemo() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(["b", "c"]));
  const sel = useRowSelection({ ids: IDS, selected, onSelectedChange: setSelected });
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-2" {...sel.listProps}>
      {sel.selecting && (
        <SelectionBar
          count={sel.count}
          total={sel.total}
          onClear={sel.clear}
          onSelectAll={sel.selectAll}
          actions={[
            { icon: AddIcon, label: "Add to playlist", onSelect: () => {} },
            { icon: DownloadIcon, label: "Download", onSelect: () => {} },
            { icon: ShareIcon, label: "Share", onSelect: () => {} },
            { icon: TrashIcon, label: "Remove", onSelect: sel.clear },
          ]}
        />
      )}
      <div className="flex flex-col gap-1">
        <MediaRow title="Midnight City" subtitle="M83" meta="4:03" onSelect={() => {}} {...sel.rowProps("a")} />
        <MediaRow title="Intro" subtitle="The xx" meta="2:07" onSelect={() => {}} {...sel.rowProps("b")} />
        <MediaRow title="Windowlicker" subtitle="Aphex Twin" meta="6:07" onSelect={() => {}} {...sel.rowProps("c")} />
        <MediaRow title="Hide and Seek" subtitle="Imogen Heap" meta="4:51" onSelect={() => {}} {...sel.rowProps("d")} />
        <MediaRow title="Teardrop" subtitle="Massive Attack" meta="5:29" onSelect={() => {}} {...sel.rowProps("e")} />
      </div>
    </div>
  );
}
