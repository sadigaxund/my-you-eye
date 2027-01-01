import type { ShowcaseEntry } from "../../showcase/types";
import { Popover, PopoverTrigger, PopoverAnchor, PopoverContent, PopoverClose } from ".";
import { Button } from "../button";
import { Input } from "../input";
import { SecondWindowDemo } from "./Popover.window.demo";

const entry: ShowcaseEntry = {
  title: "Popover",
  group: "overlay",
  description: "A click-triggered floating panel for secondary controls, positioned by Radix and portalled above the page.",
  demos: [
    {
      name: "Anchored to a field",
      description: "PopoverAnchor positions the panel against an element that is not the trigger; focus stays in the field.",
      render: () => (
        <Popover>
          <div className="mx-auto flex w-96 max-w-full items-center gap-2">
            <PopoverAnchor asChild>
              <div className="min-w-0 flex-1">
                <Input placeholder="Search artists" aria-label="Search artists" />
              </div>
            </PopoverAnchor>
            <PopoverTrigger asChild>
              <Button variant="secondary">Filters</Button>
            </PopoverTrigger>
          </div>
          <PopoverContent
            align="start"
            className="w-[var(--radix-popover-trigger-width)] p-3"
            onOpenAutoFocus={(e) => e.preventDefault()}
          >
            <p className="text-sm text-muted">Opens under the field, as wide as the field, not under the button.</p>
          </PopoverContent>
        </Popover>
      ),
    },
    {
      name: "Default",
      render: () => (
        <div className="flex justify-center">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="secondary">Open popover</Button>
          </PopoverTrigger>
          <PopoverContent>
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium">Dimensions</p>
              <Input placeholder="Width" size="sm" />
              <Input placeholder="Height" size="sm" />
              <Button size="sm">Apply</Button>
            </div>
          </PopoverContent>
        </Popover>
        </div>
      ),
    },
    {
      name: "Hint",
      description: "kind=\"hint\" holds text alone: role tooltip, focus stays on the button it describes.",
      render: () => (
        <div className="flex justify-center">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="secondary">About offline storage</Button>
            </PopoverTrigger>
            <PopoverContent kind="hint" className="w-64">
              <p className="text-sm">Downloads pause while the phone has 1 GB free.</p>
            </PopoverContent>
          </Popover>
        </div>
      ),
    },
    {
      name: "Positioning",
      description: "side picks the edge and align picks where along it, and both forward straight to Radix.",
      render: () => (
        <div className="flex flex-wrap justify-center gap-3">
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary">Top</Button></PopoverTrigger>
            <PopoverContent side="top" className="w-56">
              <p className="text-sm text-fg">Opens above the trigger.</p>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary">Bottom</Button></PopoverTrigger>
            <PopoverContent side="bottom" className="w-56">
              <p className="text-sm text-fg">Opens below the trigger — the default side.</p>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary">Left</Button></PopoverTrigger>
            <PopoverContent side="left" className="w-56">
              <p className="text-sm text-fg">Opens to the left of the trigger.</p>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary">Right</Button></PopoverTrigger>
            <PopoverContent side="right" className="w-56">
              <p className="text-sm text-fg">Opens to the right of the trigger.</p>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary">Align start</Button></PopoverTrigger>
            <PopoverContent side="bottom" align="start" className="w-56">
              <p className="text-sm text-fg">Left edge flush with the trigger's left edge.</p>
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary">Align end</Button></PopoverTrigger>
            <PopoverContent side="bottom" align="end" className="w-56">
              <p className="text-sm text-fg">Right edge flush with the trigger's right edge.</p>
            </PopoverContent>
          </Popover>
        </div>
      ),
    },
    {
      name: "Close on scroll",
      description: "closeOnScroll closes the panel when an ancestor of its trigger scrolls.",
      render: () => (
        <div className="mx-auto h-40 w-72 overflow-auto rounded-ui border border-border p-3">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="secondary">Sleep timer</Button>
            </PopoverTrigger>
            <PopoverContent closeOnScroll>
              <p className="text-sm">Playback stops after 30 minutes.</p>
            </PopoverContent>
          </Popover>
          <div className="h-96 pt-3 text-sm text-muted">Scroll this panel while the popover is open.</div>
        </div>
      ),
    },
    {
      name: "Second window",
      description: "Portalled into another window, popups open there, beside their trigger.",
      render: () => <SecondWindowDemo />,
    },
    {
      name: "With close button",
      render: () => (
        <div className="flex justify-center">
          <Popover>
            <PopoverTrigger asChild><Button variant="secondary">Share link</Button></PopoverTrigger>
            <PopoverContent>
              <div className="flex flex-col gap-3">
                <p className="text-base font-medium">Anyone with the link can view</p>
                <Input defaultValue="https://my-you-eye.dev/p/9f2a41" readOnly />
                <div className="flex justify-end gap-2">
                  <PopoverClose asChild>
                    <Button variant="secondary">Cancel</Button>
                  </PopoverClose>
                  <Button>Copy</Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      ),
    },
  ],
};
export default entry;
