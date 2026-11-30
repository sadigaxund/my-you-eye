import { cn } from "../../lib/cn";
import { OptionRow, ToggleRow } from "./Combobox.Item";
import type { NavItem, Section } from "./Combobox.model";

interface ListProps {
  id: string;
  sections: Section[];
  selected: string;
  activeKey: string | undefined;
  emptyText: string;
  onActivate: (key: string) => void;
  onPick: (nav: NavItem) => void;
}

/** Listbox body: sections as role=group, option rows, deliberate zero state. */
export function ComboboxList({ id, sections, selected, activeKey, emptyText, onActivate, onPick }: ListProps) {
  if (sections.length === 0) {
    return <p role="status" className="px-compact-x py-panel text-center text-sm text-muted">{emptyText}</p>;
  }
  return (
    <div role="listbox" id={id} className="flex flex-col p-1">
      {sections.map((s) => {
        const labelId = `${id}-g${s.group}`;
        return (
          <div
            key={s.group}
            role="group"
            aria-labelledby={s.label ? labelId : undefined}
            className={cn(s.rule && "mt-1 border-t border-border-subtle pt-1")}
          >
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
                <div id={labelId} title={s.label} className="truncate px-compact-x pb-1 pt-1.5 text-xs text-muted">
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
                onActivate={() => onActivate(nav.key)}
                onPick={() => onPick(nav)}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
