import { useState } from "react";
import { DataTable } from ".";
import type { DataTableSort } from ".";

const users = [
  { name: "Alice", role: "Admin", sessions: 1245 },
  { name: "Bob", role: "Editor", sessions: 892 },
  { name: "Charlie", role: "Viewer", sessions: 45 },
  { name: "Diana", role: "Editor", sessions: 2341 },
  { name: "Eve", role: "Admin", sessions: 3102 },
];

export function SortingDemo() {
  const [sort, setSort] = useState<DataTableSort | null>({ key: "name", direction: "asc" });
  const rows = users.slice();
  if (sort) {
    rows.sort((a, b) => {
      const order = sort.key === "sessions" ? a.sessions - b.sessions : a.name.localeCompare(b.name);
      return sort.direction === "asc" ? order : -order;
    });
  }
  return (
    <DataTable
      sort={sort}
      onSortChange={setSort}
      rowKey={(row) => String(row.name)}
      columns={[
        { key: "name", header: "Name", sortable: true },
        { key: "role", header: "Role" },
        { key: "sessions", header: "Sessions", type: "number", align: "right", sortable: true },
      ]}
      rows={rows}
    />
  );
}
