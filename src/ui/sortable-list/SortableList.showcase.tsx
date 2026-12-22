import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { SortableList, SortableHandle } from ".";
import { Badge } from "../badge";
import { Button } from "../button";
import { MediaRow } from "../patterns/media-row";
import { AsyncSaveDemo, RowsMoveAsideDemo } from "./SortableList.SaveDemos";
import { move, PLAYLISTS, type Playlist } from "./SortableList.data";

function PlaylistsDemo({ disabled = false }: { disabled?: boolean }) {
  const [items, setItems] = useState(PLAYLISTS);
  return (
    <SortableList
      className="mx-auto max-w-sm gap-1"
      label="Playlists"
      items={items}
      disabled={disabled}
      getKey={(p) => p.id}
      getLabel={(p) => p.name}
      onReorder={(from, to) => setItems((l) => move(l, from, to))}
      renderItem={(p, s) => (
        <div className={`flex items-center gap-2 rounded-ui border border-border bg-surface-opaque p-1 ${s.dragging || s.picked ? "shadow-elevated border-ring" : ""}`}>
          <SortableHandle handleProps={s.handleProps} />
          <span className="min-w-0 flex-1 truncate text-sm text-fg" title={p.name}>{p.name}</span>
          <Badge variant="neutral">{p.tracks}</Badge>
        </div>
      )}
    />
  );
}

function WholeRowDemo() {
  const [items, setItems] = useState(PLAYLISTS);
  const [selected, setSelected] = useState("p1");
  const [menuClicks, setMenuClicks] = useState(0);
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-2">
      <SortableList
        label="Sidebar playlists"
        className="gap-1"
        dragFrom="row"
        items={items}
        getKey={(p) => p.id}
        getLabel={(p) => p.name}
        onReorder={(from, to) => setItems((l) => move(l, from, to))}
        renderItem={(p, s) => (
          <div
            onClick={() => setSelected(p.id)}
            aria-current={selected === p.id ? "true" : undefined}
            className={`flex items-center gap-2 rounded-ui border p-1 ps-3 ${selected === p.id ? "border-primary bg-surface-opaque" : "border-border bg-surface-opaque"} ${s.dragging || s.picked ? "shadow-elevated border-ring" : ""}`}
          >
            <SortableHandle handleProps={s.handleProps} />
            <span className="min-w-0 flex-1 truncate text-sm text-fg" title={p.name}>{p.name}</span>
            <Badge variant="neutral">{p.tracks}</Badge>
            <Button variant="ghost" size="icon-sm" aria-label={`Menu for ${p.name}`} onClick={(e) => { e.stopPropagation(); setMenuClicks((n) => n + 1); }}>
              <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-current"><circle cx="3.5" cy="8" r="1.25" /><circle cx="8" cy="8" r="1.25" /><circle cx="12.5" cy="8" r="1.25" /></svg>
            </Button>
          </div>
        )}
      />
      <p className="text-xs text-muted">
        Selected: {items.find((p) => p.id === selected)?.name}. Menu clicks: {menuClicks}. Press and move to reorder, click to select; on touch, hold then drag. Tab to a row to reveal its keyboard handle.
      </p>
    </div>
  );
}

function MediaRowsDemo() {
  const [items, setItems] = useState(PLAYLISTS);
  const [selected, setSelected] = useState("p1");
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-2">
      <SortableList
        label="Clickable playlists"
        className="gap-1"
        dragFrom="row"
        items={items}
        getKey={(p) => p.id}
        getLabel={(p) => p.name}
        onReorder={(from, to) => setItems((l) => move(l, from, to))}
        renderItem={(p) => (
          <div className="rounded-ui bg-surface-opaque">
            <MediaRow title={p.name} subtitle={`${p.tracks} tracks`} active={selected === p.id} onSelect={() => setSelected(p.id)} />
          </div>
        )}
      />
      <p className="text-xs text-muted">Selected: {items.find((p) => p.id === selected)?.name}. The row's own button starts the drag; a plain click still selects.</p>
    </div>
  );
}

function CustomIndicatorDemo() {
  const [items, setItems] = useState(PLAYLISTS);
  return (
    <SortableList
      className="mx-auto max-w-sm gap-1"
      label="Playlists with a custom indicator"
      dropIndicator={false}
      items={items}
      getKey={(p) => p.id}
      getLabel={(p) => p.name}
      onReorder={(from, to) => setItems((l) => move(l, from, to))}
      renderItem={(p, s) => (
        <div className={`flex items-center gap-2 rounded-ui border bg-surface-opaque p-1 ${s.dropBefore ? "border-t-4 border-t-success" : ""} ${s.dropAfter ? "border-b-4 border-b-success" : ""} ${s.dragging ? "opacity-60" : "border-border"}`}>
          <SortableHandle handleProps={s.handleProps} />
          <span className="min-w-0 flex-1 truncate text-sm text-fg" title={p.name}>{p.name}</span>
          <Badge variant="neutral">{p.tracks}</Badge>
        </div>
      )}
    />
  );
}

function EmptyDemo() {
  return (
    <SortableList
      className="mx-auto max-w-sm"
      label="Playlists"
      items={[] as Playlist[]}
      getKey={(p) => p.id}
      onReorder={() => undefined}
      renderItem={(p) => <span>{p.name}</span>}
      empty={<p className="text-sm text-muted">No playlists yet. Create one to start sorting.</p>}
    />
  );
}

function StressDemo() {
  const long = "A very long playlist title that keeps going to prove the row truncates instead of pushing the handle out of the box";
  const [items, setItems] = useState<Playlist[]>([
    { id: "s1", name: long, tracks: 9999 },
    { id: "s2", name: "x".repeat(220), tracks: 1 },
    { id: "s3", name: "Short", tracks: 3 },
  ]);
  const [pair, setPair] = useState<Playlist[]>([
    { id: "t1", name: "Two-row list: first", tracks: 2 },
    { id: "t2", name: "Two-row list: second", tracks: 4 },
  ]);
  const [tall, setTall] = useState<Playlist[]>([
    { id: "u1", name: "One line", tracks: 1 },
    { id: "u2", name: "y".repeat(220), tracks: 2 },
    { id: "u3", name: "Also one line", tracks: 3 },
    { id: "u4", name: "A description long enough to wrap onto a second and a third line inside a narrow twenty rem column, as a real row might", tracks: 4 },
  ]);
  return (
    <div className="flex flex-col items-center gap-panel">
      <div className="w-80">
        <SortableList
          label="Two playlists"
          className="gap-1"
          items={pair}
          getKey={(p) => p.id}
          getLabel={(p) => p.name}
          onReorder={(from, to) => setPair((l) => move(l, from, to))}
          renderItem={(p, s) => (
            <div className="flex items-center gap-2 rounded-ui border border-border bg-surface-opaque p-1">
              <SortableHandle handleProps={s.handleProps} />
              <span className="min-w-0 flex-1 truncate text-sm text-fg" title={p.name}>{p.name}</span>
              <Badge variant="neutral">{p.tracks}</Badge>
            </div>
          )}
        />
      </div>
      <div className="w-80">
        <SortableList
          label="Stress playlists"
          className="gap-1"
          items={items}
          getKey={(p) => p.id}
          getLabel={(p) => p.name}
          onReorder={(from, to) => setItems((l) => move(l, from, to))}
          renderItem={(p, s) => (
            <div className="flex items-center gap-2 rounded-ui border border-border bg-surface-opaque p-1">
              <SortableHandle handleProps={s.handleProps} />
              <span className="min-w-0 flex-1 truncate text-sm text-fg" title={p.name}>{p.name}</span>
              <Badge variant="neutral">{p.tracks}</Badge>
            </div>
          )}
        />
      </div>
      <div className="w-80">
        <SortableList
          label="Rows of mixed height"
          className="gap-3"
          dropIndicator={false}
          items={tall}
          getKey={(p) => p.id}
          getLabel={(p) => p.name}
          onReorder={(from, to) => setTall((l) => move(l, from, to))}
          renderItem={(p, s) => (
            <div className="flex items-start gap-2 rounded-ui border border-border bg-surface-opaque p-1">
              <SortableHandle handleProps={s.handleProps} />
              <span className="min-w-0 flex-1 py-1.5 text-sm text-fg wrap-anywhere">{p.name}</span>
            </div>
          )}
        />
      </div>
      <div className="w-80">
        <SortableList
          label="Empty (default state)"
          items={[] as Playlist[]}
          getKey={(p) => p.id}
          onReorder={() => undefined}
          renderItem={(p) => <span>{p.name}</span>}
        />
      </div>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "SortableList",
  group: "data",
  description: "A dependency-free reorderable list with pointer, touch and keyboard support and screen-reader announcements.",
  demos: [
    {
      name: "Playlists",
      description: "Drag a grip: an accent line shows the drop point. Or focus it, press Space, then the arrows.",
      render: () => <PlaylistsDemo />,
    },
    {
      name: "Whole-row drag",
      description: "dragFrom=\"row\": grab anywhere. Clicks still select; the trailing button never drags.",
      render: () => <WholeRowDemo />,
    },
    {
      name: "Clickable media rows",
      description: "dragFrom=\"row\" with MediaRow onSelect: a click opens the row, a drag reorders it (mouse and touch).",
      render: () => <MediaRowsDemo />,
    },
    {
      name: "Rows move aside",
      description: "dropIndicator={false}: rows make room by the dragged row's height. onSortStart closes editors.",
      render: () => <RowsMoveAsideDemo />,
    },
    {
      name: "Async save",
      description: "onReorder returns a promise: the new order holds while saving, a rejection restores it.",
      render: () => <AsyncSaveDemo />,
    },
    {
      name: "Custom indicator",
      description: "dropIndicator={false} with dropBefore / dropAfter from the item state: the app draws its own marker.",
      render: () => <CustomIndicatorDemo />,
    },
    { name: "Disabled", render: () => <PlaylistsDemo disabled /> }, { name: "Empty", render: () => <EmptyDemo /> },
    { name: "Stress", render: () => <StressDemo /> },
  ],
};
export default entry;
