import { forwardRef } from "react";
import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../button";

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  /** The active page, starting at 1; controlled only. */
  currentPage: number;
  /** Number of the last page. */
  totalPages: number;
  /** Called with the page number to show next. */
  onPageChange: (page: number) => void;
  /** Text of the previous-page button. Default "Prev". */
  prevLabel?: string;
  /** Text of the next-page button. Default "Next". */
  nextLabel?: string;
  /** Accessible name of a page button. Default "Page {n}". */
  pageLabel?: (page: number) => string;
}

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "...")[] = [];
  if (current <= 3) {
    pages.push(1, 2, 3, "...", total);
  } else if (current >= total - 2) {
    pages.push(1, "...", total - 2, total - 1, total);
  } else {
    pages.push(1, "...", current - 1, current, current + 1, "...", total);
  }
  return pages;
}

const Pagination = forwardRef<HTMLElement, PaginationProps>(
  ({ currentPage, totalPages, onPageChange, prevLabel = "Prev", nextLabel = "Next", pageLabel = (page) => `Page ${page}`, className, ...props }, ref) => (
    <nav ref={ref} aria-label="Pagination" className={cn("flex items-center gap-tight", className)} {...props}>
      <Button
        variant="ghost"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        {prevLabel}
      </Button>
      {getPageNumbers(currentPage, totalPages).map((page, i) =>
        page === "..." ? (
          <span key={`ellipsis-${i}`} aria-hidden="true" className="px-2 text-muted text-sm">...</span>
        ) : (
          <Button
            key={page}
            variant={page === currentPage ? "primary" : "ghost"}
            size="sm"
            aria-label={pageLabel(page)}
            aria-current={page === currentPage ? "page" : undefined}
            onClick={() => onPageChange(page)}
          >
            {page}
          </Button>
        ),
      )}
      <Button
        variant="ghost"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        {nextLabel}
      </Button>
    </nav>
  ),
);
Pagination.displayName = "Pagination";

export { Pagination };
