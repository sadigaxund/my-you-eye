import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Pagination } from ".";

function PaginationDemo() {
  const [page, setPage] = useState(1);
  return (
    <Pagination currentPage={page} totalPages={10} onPageChange={setPage} />
  );
}

const entry: ShowcaseEntry = {
  title: "Pagination",
  group: "navigation",
  demos: [
    {
      name: "Default (10 pages)",
      render: () => <div className="flex justify-center"><PaginationDemo /></div>,
    },
    {
      name: "Few pages",
      render: () => (
<div className="flex justify-center">
        <Pagination currentPage={2} totalPages={3} onPageChange={() => {}} />
      </div>
),
    },
    {
      name: "Translated",
      description: "prevLabel, nextLabel and pageLabel word the buttons and their accessible names.",
      render: () => (
        <div className="flex justify-center">
          <Pagination aria-label="Seiten" prevLabel="Zurück" nextLabel="Weiter" pageLabel={(page) => `Seite ${page}`} currentPage={2} totalPages={3} onPageChange={() => {}} />
        </div>
      ),
    },
  ],
};
export default entry;
