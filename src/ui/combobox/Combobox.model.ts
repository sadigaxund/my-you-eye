export interface ComboboxOption {
  value: string;
  label: string;
}

export interface ComboboxGroup {
  /** Small muted heading above the group (or the collapsed row's name). */
  label?: string;
  options: ComboboxOption[];
  /** Shows the group as one "Label  count ⌄" row until it is opened. */
  collapsible?: boolean;
  /** Collapsible groups only: start expanded. */
  defaultOpen?: boolean;
}

/** One keyboard-reachable stop: an option or a collapsible group's row. */
export interface NavItem {
  key: string;
  id: string;
  kind: "option" | "toggle";
  group: number;
  value?: string;
}

export interface SectionOption {
  option: ComboboxOption;
  nav: NavItem;
}

export interface Section {
  group: number;
  label?: string;
  /** Present when the group is collapsible and not forced open by a search. */
  toggle?: { nav: NavItem; expanded: boolean; count: number };
  options: SectionOption[];
  /** Draw the separating top border (not the first visible section). */
  rule: boolean;
}

export const optionKey = (group: number, value: string): string => `o:${group}:${value}`;
export const toggleKey = (group: number): string => `t:${group}`;

/** Resolve groups + search text + expansion state into render sections and
 * the flat list of keyboard stops. Labels are not stops. */
export function buildSections(
  groups: ComboboxGroup[],
  query: string,
  expanded: Record<number, boolean>,
  idPrefix: string,
): { sections: Section[]; nav: NavItem[] } {
  const q = query.trim().toLowerCase();
  const sections: Section[] = [];
  const nav: NavItem[] = [];
  const mk = (kind: NavItem["kind"], group: number, key: string, value?: string): NavItem => {
    const item: NavItem = { key, id: `${idPrefix}-n${nav.length}`, kind, group, value };
    nav.push(item);
    return item;
  };
  groups.forEach((g, gi) => {
    const matches = q ? g.options.filter((o) => o.label.toLowerCase().includes(q)) : g.options;
    if (matches.length === 0) return;
    const rule = sections.length > 0;
    const isOpen = expanded[gi] ?? g.defaultOpen ?? false;
    // A search opens any collapsible group that has a match, showing only matches.
    if (g.collapsible && !q) {
      const toggle = { nav: mk("toggle", gi, toggleKey(gi)), expanded: isOpen, count: g.options.length };
      const options = isOpen
        ? matches.map((option) => ({ option, nav: mk("option", gi, optionKey(gi, option.value), option.value) }))
        : [];
      sections.push({ group: gi, label: g.label, toggle, options, rule });
      return;
    }
    const options = matches.map((option) => ({ option, nav: mk("option", gi, optionKey(gi, option.value), option.value) }));
    sections.push({ group: gi, label: g.label, options, rule });
  });
  return { sections, nav };
}
