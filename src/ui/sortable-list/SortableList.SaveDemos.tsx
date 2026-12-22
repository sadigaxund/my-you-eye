import { useState } from "react";
import { SortableList, SortableHandle } from ".";
import { Badge } from "../badge";
import { Button } from "../button";
import { Switch } from "../switch";
import { move, PLAYLISTS } from "./SortableList.data";

const SECTIONS = [
  { id: "m1", name: "Intro", note: "" },
  { id: "m2", name: "Verse and pre-chorus", note: "Bring the bass in on bar 9, then drop the hats for the last two bars." },
  { id: "m3", name: "Chorus", note: "" },
  { id: "m4", name: "Bridge", note: "Half time. Strings only until the fill." },
  { id: "m5", name: "Outro", note: "" },
];

export function RowsMoveAsideDemo() {
  const [items, setItems] = useState(SECTIONS);
  const [open, setOpen] = useState<string | null>("m3");
  return (
    <SortableList
      className="mx-auto max-w-sm gap-2"
      label="Song sections"
      dropIndicator={false}
      items={items}
      getKey={(p) => p.id}
      getLabel={(p) => p.name}
      onSortStart={() => setOpen(null)}
      onReorder={(from, to) => setItems((l) => move(l, from, to))}
      renderItem={(p, s) => (
        <div className="flex items-start gap-2 rounded-ui border border-border bg-surface-opaque p-1">
          <SortableHandle handleProps={s.handleProps} />
          <div className="min-w-0 flex-1 py-1.5">
            <p className="truncate text-sm text-fg" title={p.name}>{p.name}</p>
            {p.note && <p className="wrap-anywhere text-xs text-muted">{p.note}</p>}
            {open === p.id && <p className="text-xs text-muted">Open for editing. A drag closes this first.</p>}
          </div>
          <Button variant="ghost" size="sm" onClick={() => setOpen(open === p.id ? null : p.id)}>{open === p.id ? "Close" : "Edit"}</Button>
        </div>
      )}
    />
  );
}

export function AsyncSaveDemo() {
  const [items, setItems] = useState(PLAYLISTS);
  const [fail, setFail] = useState(false);
  const [status, setStatus] = useState("Saved.");
  const save = (from: number, to: number) => {
    setStatus("Saving...");
    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        if (fail) {
          setStatus("Save failed, order restored.");
          reject(new Error("offline"));
          return;
        }
        setItems((l) => move(l, from, to));
        setStatus("Saved.");
        resolve();
      }, 1200);
    });
  };
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-2">
      <div className="flex items-center gap-2">
        <Switch size="sm" aria-label="Fail the next save" checked={fail} onCheckedChange={setFail} />
        <span className="text-sm text-fg">Fail the next save</span>
      </div>
      <SortableList
        label="Saved playlists"
        className="gap-1"
        items={items}
        getKey={(p) => p.id}
        getLabel={(p) => p.name}
        onReorder={save}
        renderItem={(p, s) => (
          <div className="flex items-center gap-2 rounded-ui border border-border bg-surface-opaque p-1">
            <SortableHandle handleProps={s.handleProps} />
            <span className="min-w-0 flex-1 truncate text-sm text-fg" title={p.name}>{p.name}</span>
            <Badge variant="neutral">{p.tracks}</Badge>
          </div>
        )}
      />
      <p className="text-xs text-muted">{status}</p>
    </div>
  );
}
