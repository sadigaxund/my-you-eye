import { forwardRef } from "react";
import type { ReactNode, HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps extends HTMLAttributes<HTMLElement> {
  /** Crumbs from root to current page; the last one is marked as current. */
  items: BreadcrumbItem[];
  /** Shown between crumbs; default "/". */
  separator?: ReactNode;
  /** Optional cap on each crumb's label width (any CSS length, e.g. "10rem"). A longer label
   *  truncates with an ellipsis and shows the full text on hover (`title`). The row then never
   *  wraps; crumbs shrink-fit and the separators stay visible. Default: no cap. */
  itemMaxWidth?: string;
}

const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(
  ({ items, separator = "/", itemMaxWidth, className, ...props }, ref) => (
    <nav ref={ref} aria-label="Breadcrumb" className={cn("flex items-center gap-tight text-sm", className)} {...props}>
      <ol className={cn("flex items-center gap-tight", itemMaxWidth && "min-w-0")}>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          // Capped crumb: truncate inside the caller's max width; full text in title.
          // text-trim-line: capitals on the row's middle; the box keeps its line height.
          const cap = cn("text-trim-line", itemMaxWidth && "min-w-0 truncate whitespace-nowrap");
          const capStyle = itemMaxWidth ? { maxWidth: itemMaxWidth } : undefined;
          return (
            <li key={i} className={cn("flex items-center gap-tight", itemMaxWidth && "min-w-0")}>
              {i > 0 && <span aria-hidden="true" className={cn("text-muted", typeof separator === "string" && "text-trim-line", itemMaxWidth && "shrink-0")}>{separator}</span>}
              {item.href && !isLast ? (
                <a href={item.href} className={cn("text-muted hover:text-fg transition-colors", cap)} style={capStyle} title={itemMaxWidth ? item.label : undefined}>
                  {item.label}
                </a>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className={cn(isLast ? "text-fg font-medium" : "text-muted", cap)} style={capStyle} title={itemMaxWidth ? item.label : undefined}>{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  ),
);
Breadcrumbs.displayName = "Breadcrumbs";

export { Breadcrumbs };
