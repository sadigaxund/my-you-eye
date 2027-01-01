import { cn } from "../../lib/cn";
import { appHref } from "../../lib/safe-href";
import type { CommandAction } from "./CommandPalette";

export function CommandItem({
  id,
  action,
  active,
  onActivate,
  onMouseEnter,
}: {
  id: string;
  action: CommandAction;
  active: boolean;
  /** `link`: the row is a real `<a>`, which the browser follows unless the event is prevented. */
  onActivate: (event: React.MouseEvent, link: boolean) => void;
  onMouseEnter: () => void;
}) {
  const href = action.href ? appHref(action.href) : undefined;
  const { description } = action;
  const label = <span className={cn("truncate text-trim-line", description ? "block" : "flex-1")}>{action.label}</span>;
  // An option of the field's listbox: reached with the arrows, never by Tab.
  const row = {
    id,
    role: "option",
    "aria-selected": active,
    tabIndex: -1,
    "data-active": active ? "true" : undefined,
    className: cn(
      "flex min-h-8 w-full items-center gap-3 rounded-ui-sm px-2 py-1.5 text-sm text-start",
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
