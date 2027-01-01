import type { ShowcaseEntry } from "../../../showcase/types";
import { SelectionBar } from ".";
import { DropdownMenuItem } from "../../dropdown-menu";
import { AddIcon, CrossIcon, DownloadIcon, EllipsisIcon, HeartIcon, QueueIcon, SelectAllIcon, ShareIcon, TrashIcon } from "./SelectionBar.icons";
import { TopBarDemo } from "./SelectionBar.TopBarDemo";
import { ListDemo } from "./SelectionBar.ListDemo";
import { TableDemo } from "./SelectionBar.TableDemo";

const LONG = "x".repeat(220);

const entry: ShowcaseEntry = {
  title: "SelectionBar",
  group: "patterns",
  description: "Contextual action bar for picked items: count, close, icon actions that overflow into a menu, Select all.",
  demos: [
    { name: "Top bar", description: "Replaces a page's top bar; Esc clears from anywhere (escToClear).", render: () => <TopBarDemo /> },
    { name: "Inline above a list", description: "Sits in a panel heading; driven by useRowSelection on a MediaRow list.", render: () => <ListDemo /> },
    { name: "With a table", description: "Fed by a table's row checkboxes.", render: () => <TableDemo /> },
    {
      name: "Overflow",
      description: "Actions fold into the menu when the bar is too narrow, measured; the same bar at three widths.",
      render: () => {
        const actions = [
          { icon: AddIcon, label: "Add to playlist", onSelect: () => {} },
          { icon: QueueIcon, label: "Play next", onSelect: () => {} },
          { icon: HeartIcon, label: "Like", onSelect: () => {} },
          { icon: DownloadIcon, label: "Download", onSelect: () => {} },
          { icon: ShareIcon, label: "Share", onSelect: () => {} },
          { icon: TrashIcon, label: "Remove", onSelect: () => {} },
        ];
        return (
          <div className="mx-auto flex w-full flex-col items-center gap-3">
            <div className="w-[34rem] max-w-full"><SelectionBar count={4} total={20} onClear={() => {}} onSelectAll={() => {}} actions={actions} /></div>
            <div className="w-[20rem] max-w-full"><SelectionBar count={4} total={20} onClear={() => {}} onSelectAll={() => {}} actions={actions} /></div>
            <div className="w-[14rem] max-w-full"><SelectionBar size="sm" count={4} total={20} onClear={() => {}} onSelectAll={() => {}} actions={actions} /></div>
          </div>
        );
      },
    },
    {
      name: "Custom label",
      description: "label(count, total) for i18n or other nouns; clear/select-all/more labels are props too.",
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <SelectionBar count={1} total={9} label={(n) => (n === 1 ? "1 photo" : `${n} photos`)} clearLabel="Deselect" selectAllLabel="Pick all" onClear={() => {}} onSelectAll={() => {}}
            actions={[{ icon: ShareIcon, label: "Share", onSelect: () => {} }]} menu={<DropdownMenuItem onSelect={() => {}}>Move to album</DropdownMenuItem>} />
        </div>
      ),
    },
    {
      name: "Menu action, Select all icon, semibold count",
      description: "An action with `menu` opens a DropdownMenu (\"Add to\"); selectAllIcon shows Select all; countWeight, closeIcon, moreIcon restyle the rest.",
      render: () => (
        <div className="mx-auto flex w-full max-w-md flex-col gap-3">
          <SelectionBar count={3} total={12} countWeight="semibold" selectAllIcon={SelectAllIcon} closeIcon={CrossIcon} moreIcon={EllipsisIcon} onClear={() => {}} onSelectAll={() => {}}
            actions={[
              { icon: AddIcon, label: "Add to", menu: <><DropdownMenuItem onSelect={() => {}}>Road trip</DropdownMenuItem><DropdownMenuItem onSelect={() => {}}>Focus</DropdownMenuItem><DropdownMenuItem onSelect={() => {}}>New playlist</DropdownMenuItem></> },
              { icon: DownloadIcon, label: "Download", onSelect: () => {} },
              { icon: TrashIcon, label: "Remove", onSelect: () => {} },
            ]}
            menu={<DropdownMenuItem onSelect={() => {}}>Invert selection</DropdownMenuItem>} />
          <div className="w-[12rem] max-w-full self-center"><SelectionBar count={3} total={12} countWeight="semibold" selectAllIcon={SelectAllIcon} onClear={() => {}} onSelectAll={() => {}}
            actions={[{ icon: AddIcon, label: "Add to", menu: <DropdownMenuItem onSelect={() => {}}>Road trip</DropdownMenuItem> }, { icon: TrashIcon, label: "Remove", onSelect: () => {} }]} /></div>
          <SelectionBar count={0} total={12} selectAllIcon={SelectAllIcon} onClear={() => {}} onSelectAll={() => {}} actions={[{ icon: TrashIcon, label: "Remove", onSelect: () => {} }]} />
        </div>
      ),
    },
    {
      name: "gap=\"responsive\" and countMaxWidth=\"none\"",
      description: "Inside a header: 4px gaps while the bar is narrow, 8px from 24rem; the count takes the free width and the actions fold before it shrinks.",
      render: () => {
        const actions = [
          { icon: AddIcon, label: "Add to", menu: <DropdownMenuItem onSelect={() => {}}>Road trip</DropdownMenuItem> },
          { icon: QueueIcon, label: "Play next", onSelect: () => {} },
          { icon: HeartIcon, label: "Like", onSelect: () => {} },
          { icon: TrashIcon, label: "Remove", onSelect: () => {} },
        ];
        return (
          <div className="mx-auto flex w-full flex-col items-center gap-3">
            <div className="w-[34rem] max-w-full"><SelectionBar variant="plain" size="sm" gap="responsive" countMaxWidth="none" countWeight="semibold" count={3} total={20} onClear={() => {}} onSelectAll={() => {}} actions={actions} /></div>
            <div className="w-[20rem] max-w-full"><SelectionBar variant="plain" size="sm" gap="responsive" countMaxWidth="none" countWeight="semibold" count={3} total={20} onClear={() => {}} onSelectAll={() => {}} actions={actions} /></div>
            <div className="w-[13rem] max-w-full"><SelectionBar variant="plain" size="sm" gap="responsive" countMaxWidth="none" countWeight="semibold" count={3} total={20} onClear={() => {}} onSelectAll={() => {}} actions={actions} /></div>
          </div>
        );
      },
    },
    {
      name: "Stress",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-3">
          <SelectionBar count={0} total={12} onClear={() => {}} onSelectAll={() => {}} actions={[{ icon: TrashIcon, label: "Remove", onSelect: () => {} }, { icon: ShareIcon, label: "Share", onSelect: () => {} }]} />
          <SelectionBar count={1234567} total={9876543} onClear={() => {}} onSelectAll={() => {}}
            actions={[{ icon: AddIcon, label: "Add to playlist", onSelect: () => {} }, { icon: DownloadIcon, label: "Download", onSelect: () => {} }, { icon: TrashIcon, label: "Remove", onSelect: () => {}, disabled: true }]} />
          <SelectionBar count={3} label={() => LONG} onClear={() => {}}
            actions={[{ icon: AddIcon, label: LONG, onSelect: () => {} }, { icon: ShareIcon, label: "An action label that is long enough to need the menu's truncation", onSelect: () => {} }, { icon: TrashIcon, label: "Remove", onSelect: () => {} }, { icon: HeartIcon, label: "Like", onSelect: () => {} }, { icon: QueueIcon, label: "Play next", onSelect: () => {} }, { icon: DownloadIcon, label: "Download", onSelect: () => {} }]} />
          <SelectionBar count={3} total={12} countWeight="semibold" selectAllIcon={SelectAllIcon} onClear={() => {}} onSelectAll={() => {}}
            actions={[{ icon: AddIcon, label: LONG, menu: <DropdownMenuItem onSelect={() => {}}>{LONG}</DropdownMenuItem> }, { icon: TrashIcon, label: "Remove", onSelect: () => {} }, { icon: HeartIcon, label: "Like", onSelect: () => {} }]} />
          <SelectionBar variant="plain" count={2} onClear={() => {}} />
          <SelectionBar variant="plain" size="sm" gap="responsive" countMaxWidth="none" count={3} label={() => LONG} onClear={() => {}}
            actions={[{ icon: AddIcon, label: "Add to", onSelect: () => {} }, { icon: TrashIcon, label: "Remove", onSelect: () => {} }, { icon: HeartIcon, label: "Like", onSelect: () => {} }]} />
        </div>
      ),
    },
    {
      name: "Translated",
      description: "actionsLabel names the toolbar itself.",
      render: () => (
        <div className="mx-auto w-full max-w-md">
          <SelectionBar count={2} actionsLabel="Auswahlaktionen" label={(n) => `${n} ausgewählt`} clearLabel="Auswahl aufheben" moreLabel="Weitere Aktionen" onClear={() => {}} />
        </div>
      ),
    },
  ],
};
export default entry;
