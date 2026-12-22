import type { ShowcaseEntry } from "../../showcase/types";
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from ".";
import { Card } from "../card";

const entry: ShowcaseEntry = {
  title: "ContextMenu",
  group: "overlay",
  parent: "DropdownMenu",
  description:
    "Right-click (or long-press) menu at the pointer position — DropdownMenu's sibling with identical styling and keyboard contract.",
  demos: [
    {
      name: "Row menu",
      description:
        "The file-tree pattern: trigger wraps the row via asChild, destructive items tint danger on focus.",
      render: () => (
        <div className="flex justify-center">
          <ContextMenu>
            <ContextMenuTrigger asChild>
              <Card className="w-64 cursor-default select-none px-4 py-3 text-sm">
                <span className="font-mono">notes/architecture.md</span>
              </Card>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>New file</ContextMenuItem>
              <ContextMenuItem>New folder</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem>Rename</ContextMenuItem>
              <ContextMenuItem>Copy path</ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem destructive>Delete</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </div>
      ),
    },
    {
      name: "Icon sizing",
      description: "A bare svg is 16px and never shrinks; an icon with its own size class keeps it; sizeIcons={false} opts out.",
      render: () => (
        <div className="flex justify-center">
          <ContextMenu>
            <ContextMenuTrigger asChild>
              <Card className="w-64 cursor-default select-none px-4 py-3 text-sm">
                <span className="font-mono">notes/roadmap.md</span>
              </Card>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 3v10M3 8h10" /></svg>
                New file
              </ContextMenuItem>
              <ContextMenuItem>
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 8h10" /></svg>
                Collapse
              </ContextMenuItem>
              <ContextMenuItem>
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5"><circle cx="8" cy="8" r="5" /></svg>
                Own size-5 icon
              </ContextMenuItem>
              <ContextMenuItem sizeIcons={false}>
                <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6"><path d="M3 8h10" /></svg>
                sizeIcons off
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </div>
      ),
    },
    {
      name: "Close on scroll",
      description: "A non-modal menu that closes when the list under it scrolls.",
      render: () => (
        <div className="mx-auto h-40 w-72 overflow-auto rounded-ui border border-border p-3">
          <ContextMenu modal={false}>
            <ContextMenuTrigger asChild>
              <Card className="p-3 text-sm">Right-click this playlist</Card>
            </ContextMenuTrigger>
            <ContextMenuContent closeOnScroll>
              <ContextMenuItem>Play next</ContextMenuItem>
              <ContextMenuItem>Rename playlist</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
          <div className="h-96 pt-3 text-sm text-muted">Scroll this panel while the menu is open.</div>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A 220-character token and a long sentence truncate inside a 20rem menu; a menu with no items renders nothing.",
      render: () => (
        <div className="flex justify-center">
          <ContextMenu>
            <ContextMenuTrigger asChild>
              <Card className="w-80 cursor-default select-none px-4 py-3 text-sm">
                <span className="font-mono">Right-click for the stress menu</span>
              </Card>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-80">
              <ContextMenuItem>AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA</ContextMenuItem>
              <ContextMenuItem>Show the full release history for every recording that was remastered, reissued or re-sequenced since the original pressing</ContextMenuItem>
              <ContextMenuItem destructive>Delete</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        </div>
      ),
    },
  ],
};
export default entry;
