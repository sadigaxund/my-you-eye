import type { ReactNode } from "react";
import { Button } from "../../button";
import { Tooltip } from "../../tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownSubmenu, DropdownSubmenuContent, DropdownSubmenuTrigger } from "../../dropdown-menu";

/** One main action of a SelectionBar. */
export interface SelectionBarAction {
  /** Stable key; defaults to the label. */
  key?: string;
  /** Icon shown on the button (and in the overflow menu). */
  icon: ReactNode;
  /** Tooltip, accessible name and overflow-menu text. */
  label: string;
  /** Runs on click. Ignored when `menu` is given (the action then opens that menu instead). */
  onSelect?: () => void;
  /**
   * Turns the action into a menu opener: `DropdownMenuItem`s (or any DropdownMenu content, e.g. a
   * list of playlists for "Add to"). On the bar the button opens a DropdownMenu; folded into the
   * overflow menu it becomes a submenu with the same items.
   */
  menu?: ReactNode;
  disabled?: boolean;
  /** Stay enabled while `count` is 0 (the bar disables every action then). Default false. */
  enabledWhenEmpty?: boolean;
}

interface BarActionProps {
  action: SelectionBarAction;
  btnSize: "icon" | "icon-sm";
  empty: boolean;
}

/** A visible action button: plain, or the trigger of its menu. */
export function BarAction({ action: a, btnSize, empty }: BarActionProps) {
  const button = (
    <Button type="button" variant="ghost" size={btnSize} aria-label={a.label} data-selection-bar-action="" data-selection-bar-item="" className="shrink-0"
      disabled={a.disabled || (empty && !a.enabledWhenEmpty)} onClick={a.menu == null ? a.onSelect : undefined}>{a.icon}</Button>
  );
  if (a.menu == null) return <Tooltip content={a.label}>{button}</Tooltip>;
  return (
    <DropdownMenu>
      <Tooltip content={a.label}><DropdownMenuTrigger asChild>{button}</DropdownMenuTrigger></Tooltip>
      <DropdownMenuContent align="end">{a.menu}</DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A folded action inside the overflow menu: an item, or a submenu when it has `menu`. */
export function FoldedAction({ action: a, empty }: { action: SelectionBarAction; empty: boolean }) {
  const disabled = a.disabled || (empty && !a.enabledWhenEmpty);
  const content = (
    <>
      <span className="flex size-4 shrink-0 items-center justify-center" aria-hidden="true">{a.icon}</span>
      <span className="min-w-0 flex-1 truncate" title={a.label}>{a.label}</span>
    </>
  );
  if (a.menu == null) return <DropdownMenuItem disabled={disabled} onSelect={a.onSelect}>{content}</DropdownMenuItem>;
  return (
    <DropdownSubmenu>
      <DropdownSubmenuTrigger disabled={disabled}>{content}</DropdownSubmenuTrigger>
      <DropdownSubmenuContent>{a.menu}</DropdownSubmenuContent>
    </DropdownSubmenu>
  );
}
