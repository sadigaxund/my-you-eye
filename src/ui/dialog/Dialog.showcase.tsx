import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose, DialogBody } from ".";
import { Button } from "../button";
import { Input } from "../input";
import { SegmentedControl } from "../segmented-control";

function ShareDemo() {
  const [duration, setDuration] = useState("24h");
  return (
    <div className="flex justify-center">
      <Dialog>
        <DialogTrigger asChild>
          <Button>Share</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share the playlist</DialogTitle>
            <DialogDescription>How long the link should work.</DialogDescription>
          </DialogHeader>
          <SegmentedControl
            aria-label="Duration"
            value={duration}
            onValueChange={setDuration}
            options={[
              { value: "once", label: "Once" },
              { value: "1h", label: "1 h" },
              { value: "24h", label: "24 h" },
              { value: "7d", label: "7 days" },
            ]}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "Dialog",
  group: "overlay",
  description: "A modal overlay for focused tasks like forms and confirmations, in small, medium, and large sizes.",
  demos: [
    {
      name: "Sizes",
      render: () => (
        <div className="flex flex-wrap justify-center gap-3">
          <Dialog>
            <DialogTrigger asChild><Button size="sm">Small</Button></DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader><DialogTitle>Small dialog</DialogTitle></DialogHeader>
              <p className="text-sm text-muted">Compact dialog for quick actions.</p>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild><Button>Medium</Button></DialogTrigger>
            <DialogContent size="md">
              <DialogHeader><DialogTitle>Medium dialog</DialogTitle></DialogHeader>
              <p className="text-sm text-muted">Standard dialog size.</p>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild><Button>Large</Button></DialogTrigger>
            <DialogContent size="lg">
              <DialogHeader><DialogTitle>Large dialog</DialogTitle></DialogHeader>
              <p className="text-sm text-muted">Spacious dialog for forms.</p>
              <div className="space-y-3 mt-4">
                <Input placeholder="Field 1" />
                <Input placeholder="Field 2" />
              </div>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild><Button variant="secondary">Extra large</Button></DialogTrigger>
            <DialogContent size="xl">
              <DialogHeader><DialogTitle>Compare two versions</DialogTitle></DialogHeader>
              <p className="text-sm text-muted">48rem wide, for side-by-side content.</p>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild><Button variant="secondary">Full width</Button></DialogTrigger>
            <DialogContent size="full">
              <DialogHeader><DialogTitle>Review the whole timeline</DialogTitle></DialogHeader>
              <p className="text-sm text-muted">The viewport less its side margins; the height still follows the content.</p>
            </DialogContent>
          </Dialog>
        </div>
      ),
    },
    {
      name: "Edge to edge on a phone",
      description: "--dialog-margin-inline: 0px takes the margin at the sides away; above and below it stays.",
      render: () => (
        <Dialog>
          <DialogTrigger asChild><Button variant="secondary">Open queue</Button></DialogTrigger>
          <DialogContent className="max-sm:[--dialog-margin-inline:0px]">
            <DialogHeader>
              <DialogTitle>Queue</DialogTitle>
              <DialogDescription>Twelve tracks, 48 minutes.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      ),
    },
    {
      name: "Form example",
      render: () => (
        <div className="flex justify-center">
        <Dialog>
          <DialogTrigger asChild><Button>Edit profile</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>Make changes to your profile here.</DialogDescription>
            </DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Name" />
              <Input placeholder="Email" />
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
              <Button>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        </div>
      ),
    },
    {
      name: "Scrolling body",
      description: "Content taller than the window: header and footer stay put, DialogBody scrolls.",
      render: () => (
        <div className="flex justify-center">
          <Dialog>
            <DialogTrigger asChild><Button>Open settings</Button></DialogTrigger>
            <DialogContent size="lg">
              <DialogHeader>
                <DialogTitle>Settings</DialogTitle>
                <DialogDescription>Everything here is saved when you press Save.</DialogDescription>
              </DialogHeader>
              <DialogBody fade className="space-y-3">
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">Library location</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how library location behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">Audio quality</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how audio quality behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">Playback gap</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how playback gap behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">Crossfade length</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how crossfade length behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">Normalise volume</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how normalise volume behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">Download folder</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how download folder behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">File naming</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how file naming behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">Cover art size</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how cover art size behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">Language</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how language behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
                <section className="rounded-ui border border-border-subtle p-panel-sm">
                  <h3 className="text-sm font-medium">Time zone</h3>
                  <p className="mt-1 h-40 text-sm text-muted">Choose how time zone behaves across every device signed in to this account. Changes apply the next time a session starts.</p>
                </section>
              </DialogBody>
              <DialogFooter>
                <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                <Button>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      ),
    },
    {
      name: "Without DialogBody",
      description: "Long content with no body wrapper: the whole dialog scrolls, so the footer stays reachable.",
      render: () => (
        <div className="flex justify-center">
          <Dialog>
            <DialogTrigger asChild><Button variant="secondary">Open long dialog</Button></DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Release notes</DialogTitle></DialogHeader>
              <div className="h-[1500px] rounded-ui border border-border-subtle p-panel-sm text-sm text-muted">Scroll down to find the buttons.</div>
              <DialogFooter>
                <DialogClose asChild><Button>Done</Button></DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      ),
    },
    {
      name: "Without close button",
      description: "showClose={false} drops the corner ×; Escape and outside click still close.",
      render: () => (
        <div className="flex justify-center">
          <Dialog>
            <DialogTrigger asChild><Button variant="secondary">No close button</Button></DialogTrigger>
            <DialogContent size="sm" showClose={false}>
              <DialogHeader><DialogTitle>Sign out?</DialogTitle></DialogHeader>
              <DialogFooter>
                <DialogClose asChild><Button variant="ghost">Stay</Button></DialogClose>
                <Button>Sign out</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      ),
    },
    {
      name: "Starts with a picked segment",
      description: "The first focus lands on the picked segment (24 h), not on the first one.",
      render: () => <ShareDemo />,
    },
    {
      name: "Stress",
      description: "Long title, unbroken token and the dialog in a narrow container.",
      render: () => (
        <div className="mx-auto w-80">
          <Dialog>
            <DialogTrigger asChild><Button className="w-full">Open stress dialog</Button></DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader>
                <DialogTitle className="wrap-anywhere">Reconfigure the quarterly planning workspace and every attached revision history</DialogTitle>
              </DialogHeader>
              <DialogBody>
                <p className="wrap-anywhere text-sm text-muted">AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA</p>
                <div className="mt-3 h-[1200px] rounded-ui border border-border-subtle" />
              </DialogBody>
              <DialogFooter>
                <DialogClose asChild><Button variant="ghost">Discard the changes</Button></DialogClose>
                <Button variant="secondary">Save as a copy</Button>
                <Button>Apply to all workspaces</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      ),
    },
  ],
};
export default entry;
