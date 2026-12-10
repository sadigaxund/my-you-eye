import { Fragment } from "react";
import { cn } from "../../lib/cn";
import { MENU_LABEL, MENU_SEPARATOR } from "../dropdown-menu/DropdownMenu.styles";
import { OptionRow, ToggleRow } from "./Combobox.Item";
import type { NavItem, Section } from "./Combobox.model";

interface ListProps {
  id: string;
  sections: Section[];
  selected: string;
  activeKey: string | undefined;
  /** Key of the option whose action is the active descendant, if any. */
  actionKey: string | undefined;
  emptyText: string;
  /** Selected row's check in the accent colour. */
  accentMark?: boolean;
  onActivate: (key: string) => void;
  onPick: (nav: NavItem) => void;
}

/** Listbox body: sections as role=group, option rows, deliberate zero state. */
export function ComboboxList({ id, sections, selected, activeKey, actionKey, emptyText, accentMark, onActivate, onPick }: ListProps) {
  if (sections.length === 0) {
    return <p role="status" className="px-compact-x py-panel text-center text-sm text-muted">{emptyText}</p>;
  }
  // One list: if any option has an action, every row reserves its slot so the check column stays put.
  const reserveAction = sections.some((s) => s.options.some((o) => o.option.action));
  return (
    <div role="listbox" id={id} className="flex flex-col py-1">
      {sections.map((s) => {
        const labelId = `${id}-g${s.group}`;
        return (
          <Fragment key={s.group}>
          {s.rule && <div aria-hidden className={cn(MENU_SEPARATOR, "mx-0")} />}
          <div role="group" aria-labelledby={s.label ? labelId : undefined}>
            {s.toggle ? (
              <ToggleRow
                nav={s.toggle.nav}
                label={s.label ?? "More"}
                count={s.toggle.count}
                expanded={s.toggle.expanded}
                labelId={labelId}
                active={activeKey === s.toggle.nav.key}
                onActivate={() => onActivate(s.toggle!.nav.key)}
                onPick={() => onPick(s.toggle!.nav)}
              />
            ) : (
              s.label && (
                <div id={labelId} title={s.label} className={`truncate ${MENU_LABEL}`}>
                  {s.label}
                </div>
              )
            )}
            {s.options.map(({ option, nav }) => (
              <OptionRow
                key={nav.key}
                nav={nav}
                label={option.label}
                selected={option.value === selected}
                active={activeKey === nav.key}
                action={option.action}
                actionActive={actionKey === nav.key}
                reserveAction={reserveAction}
                accentMark={accentMark}
                onActivate={() => onActivate(nav.key)}
                onPick={() => onPick(nav)}
              />
            ))}
          </div>
          </Fragment>
        );
      })}
    </div>
  );
}
