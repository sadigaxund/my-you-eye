import { useState, useCallback } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { CommandPalette } from ".";
import type { CommandAction } from ".";
import { Button } from "../button";
import { Kbd } from "../kbd";

const actions: CommandAction[] = [
  { id: "new-file", label: "New File", keywords: ["create", "document"], shortcut: "⌘N" },
  { id: "open", label: "Open...", keywords: ["load", "file"], shortcut: "⌘O" },
  { id: "save", label: "Save", keywords: ["write", "store"], shortcut: "⌘S" },
  { id: "save-as", label: "Save As...", keywords: ["rename", "duplicate"], shortcut: "⇧⌘S" },
  { id: "find", label: "Find", keywords: ["search", "locate"], shortcut: "⌘F" },
  { id: "replace", label: "Replace", keywords: ["search", "swap"], shortcut: "⌘H" },
  { id: "run", label: "Run Pipeline", keywords: ["execute", "start"], shortcut: "⌘⏎" },
  { id: "deploy", label: "Deploy", keywords: ["publish", "release"] },
];

const groups = [
  { label: "File", actionIds: ["new-file", "open", "save", "save-as"] },
  { label: "Edit", actionIds: ["find", "replace"] },
  { label: "Run", actionIds: ["run", "deploy"] },
];

function CommandPaletteBasicDemo() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState("");
  const handleSelect = useCallback((a: CommandAction) => setLog(`Selected: ${a.label}`), []);

  return (
    <div className="flex flex-col gap-3 max-w-xs mx-auto">
      <div className="flex justify-center">
      <Button onClick={() => setOpen(true)}>
        Open Palette <Kbd>⌘K</Kbd>
      </Button>
      </div>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        actions={actions}
        onSelect={handleSelect}
      />
      {log && <p className="text-xs text-muted text-center">{log}</p>}
    </div>
  );
}

function CommandPaletteGroupedDemo() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState("");
  const handleSelect = useCallback((a: CommandAction) => setLog(`Selected: ${a.label}`), []);

  return (
    <div className="flex flex-col gap-3 max-w-xs mx-auto">
      <div className="flex justify-center">
      <Button onClick={() => setOpen(true)} variant="secondary">
        Open Grouped <Kbd>⌘K</Kbd>
      </Button>
      </div>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        actions={actions}
        groups={groups}
        onSelect={handleSelect}
      />
      {log && <p className="text-xs text-muted text-center">{log}</p>}
    </div>
  );
}

const pages: CommandAction[] = [
  { id: "offline", label: "Listen Offline", description: "…downloads pause while the phone has 1 GB free…", href: "#commandpalette" },
  { id: "queue", label: "The Queue", description: "Reorder what plays next, or save it as a playlist.", href: "#commandpalette" },
  { id: "sleep", label: "Sleep Timer", description: "Stops playback after the time you pick.", href: "#commandpalette" },
];

function CommandPaletteSearchDemo() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  // Stands for a prepared search index: it also looks in the text under each title.
  const results = pages.filter((p) => `${p.label} ${String(p.description)}`.toLowerCase().includes(q));
  return (
    <div className="flex justify-center">
      <Button variant="secondary" onClick={() => setOpen(true)}>Search help</Button>
      <CommandPalette open={open} onOpenChange={setOpen} actions={results} filter={false} onQueryChange={setQuery} placeholder="Search help..." onSelect={(_, event) => event?.preventDefault()} />
    </div>
  );
}

const stressActions: CommandAction[] = [
  { id: "long", label: "Show the full release history for every recording that was remastered, reissued or re-sequenced since the original pressing", shortcut: "⌘⇧H" },
  { id: "token", label: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx", shortcut: "Ctrl+Alt+Shift+Backspace" },
  { id: "short", label: "Year" },
  { id: "described", label: "Show the full release history for every recording that was remastered, reissued or re-sequenced", description: "…downloads pause while the phone has 1 GB free, and start again on their own once there is room for the whole album, its artwork and its lyrics…", href: "#commandpalette" },
  { id: "token-description", label: "Year", description: "x".repeat(220) },
];

function CommandPaletteStressDemo() {
  const [open, setOpen] = useState(false);
  const [empty, setEmpty] = useState(false);
  return (
    <div className="mx-auto flex w-80 flex-col gap-3">
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={() => setOpen(true)}>Open stress palette</Button>
        <Button variant="secondary" onClick={() => setEmpty(true)}>Open empty palette</Button>
      </div>
      <CommandPalette open={open} onOpenChange={setOpen} actions={stressActions} onSelect={() => setOpen(false)} />
      <CommandPalette open={empty} onOpenChange={setEmpty} actions={[]} emptyText="No commands available" onSelect={() => setEmpty(false)} />
    </div>
  );
}

function CommandPaletteTranslatedDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex justify-center">
      <Button variant="secondary" onClick={() => setOpen(true)}>Befehle öffnen</Button>
      <CommandPalette open={open} onOpenChange={setOpen} actions={actions} label="Befehle" placeholder="Suchen..." emptyText="Nichts gefunden" resultsLabel={(count) => `${count} Treffer`} onSelect={() => {}} />
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "CommandPalette",
  group: "overlay",
  demos: [
    {
      name: "Basic",
      render: () => <CommandPaletteBasicDemo />,
    },
    {
      name: "With groups",
      render: () => <CommandPaletteGroupedDemo />,
    },
    {
      name: "Descriptions and links",
      description: "Results searched by the app: a second line each, and links that open in new tabs.",
      render: () => <CommandPaletteSearchDemo />,
    },
    {
      name: "Stress",
      description: "A long sentence and a 220-character token truncate in the list; the empty palette shows its empty text.",
      render: () => <CommandPaletteStressDemo />,
    },
    {
      name: "Translated",
      description: "label names the dialog and field; resultsLabel words the count read aloud.",
      render: () => <CommandPaletteTranslatedDemo />,
    },
  ],
};
export default entry;
