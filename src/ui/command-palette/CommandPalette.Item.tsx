import { cn } from "../../lib/cn";
import type { CommandAction } from "./CommandPalette";

/** `href`, unless it is a `javascript:` one (the browser ignores spaces and control characters in it). */
const safeHref = (href: string | undefined) =>
  href && !Array.from(href).filter((c) => c > " ").join("").toLowerCase().startsWith("javascript:") ? href : undefined;

export function CommandItem({
  action,
  active,
  onActivate,
  onMouseEnter,
}: {
  action: CommandAction;
  active: boolean;
  /** `link`: the row is a real `<a>`, which the browser follows unless the event is prevented. */
  onActivate: (event: React.MouseEvent, link: boolean) => void;
  onMouseEnter: () => void;
}) {
  const href = safeHref(action.href);
  const { description } = action;
  const label = <span className={cn("truncate text-trim-line", description ? "block" : "flex-1")}>{action.label}</span>;
  const row = {
    "data-active": active ? "true" : undefined,
    className: cn(
      "flex min-h-8 w-full items-center gap-3 rounded-ui-sm px-2 py-1.5 text-sm text-left",
      active ? "bg-secondary text-secondary-fg" : "text-fg",
    ),
    onClick: (e: React.MouseEvent) => onActivate(e, !!href),
    onMouseEnter,
  };
  const content = (
    <>
      {action.icon && <span className="shrink-0 size-4 text-muted">{action.icon}</span>}
      {description ? (
        <span className="min-w-0 flex-1">
          {label}
          <span className="block truncate text-xs text-muted text-trim-line" title={typeof description === "string" ? description : undefined}>
            {description}
          </span>
        </span>
      ) : (
        label
      )}
      {action.shortcut && (
        <span className="shrink-0 text-xs text-muted text-trim-line">{action.shortcut}</span>
      )}
    </>
  );
  return href ? (
    <a href={href} rel="noopener" {...row}>{content}</a>
  ) : (
    <button type="button" {...row}>{content}</button>
  );
}
