import { useState } from "react";
import { SelectionBar } from ".";
import { Button } from "../../button";
import { DropdownMenuItem } from "../../dropdown-menu";
import { AddIcon, DownloadIcon, ShareIcon, TrashIcon } from "./SelectionBar.icons";

/** Stateful demo: a top bar that turns into the selection bar. */
export function TopBarDemo() {
  const [count, setCount] = useState(3);
  const total = 12;
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
      <div className="flex h-14 items-center rounded-ui border border-border bg-bg px-3">
        {count > 0 ? (
          <SelectionBar
            variant="plain"
            count={count}
            total={total}
            escToClear
            onClear={() => setCount(0)}
            onSelectAll={() => setCount(total)}
            actions={[
              { icon: AddIcon, label: "Add to playlist", onSelect: () => {} },
              { icon: DownloadIcon, label: "Download", onSelect: () => {} },
              { icon: ShareIcon, label: "Share", onSelect: () => {} },
              { icon: TrashIcon, label: "Remove", onSelect: () => setCount(0) },
            ]}
            menu={<DropdownMenuItem onSelect={() => {}}>Invert selection</DropdownMenuItem>}
          />
        ) : (
          <span className="text-sm text-muted">Library · nothing selected (Esc also clears)</span>
        )}
      </div>
      <div className="flex justify-center gap-2">
        <Button size="sm" variant="secondary" onClick={() => setCount((c) => Math.min(total, c + 1))}>Pick one more</Button>
        <Button size="sm" variant="secondary" onClick={() => setCount(0)}>Clear</Button>
      </div>
    </div>
  );
}
