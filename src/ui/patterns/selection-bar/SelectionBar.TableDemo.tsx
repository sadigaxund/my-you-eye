import { useState } from "react";
import { SelectionBar } from ".";
import { Checkbox } from "../../checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../table";
import { DownloadIcon, TrashIcon } from "./SelectionBar.icons";

const ROWS = [
  { id: "1", name: "Ada Lovelace", role: "Admin" },
  { id: "2", name: "Grace Hopper", role: "Editor" },
  { id: "3", name: "Alan Turing", role: "Viewer" },
];

/** Stateful demo: the bar driven by a table's row checkboxes. */
export function TableDemo() {
  const [picked, setPicked] = useState<Set<string>>(() => new Set(["2"]));
  const flip = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const all = picked.size === ROWS.length;
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-2">
      <SelectionBar
        count={picked.size}
        total={ROWS.length}
        escToClear
        onClear={() => setPicked(new Set())}
        onSelectAll={() => setPicked(new Set(ROWS.map((r) => r.id)))}
        label={(n) => (n === 0 ? "Pick users" : `${n} of ${ROWS.length} users`)}
        actions={[
          { icon: DownloadIcon, label: "Export", onSelect: () => {} },
          { icon: TrashIcon, label: "Delete", onSelect: () => setPicked(new Set()) },
        ]}
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10"><Checkbox size="sm" aria-label="Select all users" checked={all ? true : picked.size ? "indeterminate" : false} onCheckedChange={(v) => setPicked(v === true ? new Set(ROWS.map((r) => r.id)) : new Set())} /></TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow data-state={picked.has("1") ? "selected" : undefined}>
            <TableCell><Checkbox size="sm" aria-label="Select Ada Lovelace" checked={picked.has("1")} onCheckedChange={() => flip("1")} /></TableCell>
            <TableCell>Ada Lovelace</TableCell>
            <TableCell>Admin</TableCell>
          </TableRow>
          <TableRow data-state={picked.has("2") ? "selected" : undefined}>
            <TableCell><Checkbox size="sm" aria-label="Select Grace Hopper" checked={picked.has("2")} onCheckedChange={() => flip("2")} /></TableCell>
            <TableCell>Grace Hopper</TableCell>
            <TableCell>Editor</TableCell>
          </TableRow>
          <TableRow data-state={picked.has("3") ? "selected" : undefined}>
            <TableCell><Checkbox size="sm" aria-label="Select Alan Turing" checked={picked.has("3")} onCheckedChange={() => flip("3")} /></TableCell>
            <TableCell>Alan Turing</TableCell>
            <TableCell>Viewer</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}
