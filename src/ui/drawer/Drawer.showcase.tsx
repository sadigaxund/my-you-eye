import type { ShowcaseEntry } from "../../showcase/types";
import { Drawer, DrawerTrigger, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody, DrawerFooter } from ".";
import { Button } from "../button";
import { PlayerDemo } from "./Drawer.PlayerDemo";

const entry: ShowcaseEntry = {
  title: "Drawer",
  group: "overlay",
  demos: [
    {
      name: "Left & Right",
      render: () => (
        <div className="flex justify-center gap-3">
          <Drawer>
            <DrawerTrigger asChild>
              <Button>Open Left</Button>
            </DrawerTrigger>
            <DrawerContent side="left" size="sm">
              <DrawerHeader>
                <DrawerTitle>Left Drawer</DrawerTitle>
                <DrawerDescription>Slides in from the left.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <p className="text-sm text-muted">Content goes here.</p>
              </DrawerBody>
              <DrawerFooter>
                <DrawerTrigger asChild>
                  <Button variant="secondary">Close</Button>
                </DrawerTrigger>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <Drawer>
            <DrawerTrigger asChild>
              <Button>Open Right</Button>
            </DrawerTrigger>
            <DrawerContent side="right" size="md">
              <DrawerHeader>
                <DrawerTitle>Right Drawer</DrawerTitle>
                <DrawerDescription>Slides in from the right.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <p className="text-sm text-muted">Content goes here.</p>
              </DrawerBody>
              <DrawerFooter>
                <DrawerTrigger asChild>
                  <Button variant="secondary">Close</Button>
                </DrawerTrigger>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
    {
      name: "Sizes",
      render: () => (
        <div className="flex flex-wrap justify-center gap-3">
          <Drawer>
            <DrawerTrigger asChild><Button size="sm">Small</Button></DrawerTrigger>
            <DrawerContent size="sm">
              <DrawerHeader>
                <DrawerTitle>Filters</DrawerTitle>
                <DrawerDescription>A narrow panel for a short control list.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <p className="text-sm text-muted">288px wide — status, owner, date range.</p>
              </DrawerBody>
            </DrawerContent>
          </Drawer>
          <Drawer>
            <DrawerTrigger asChild><Button>Medium</Button></DrawerTrigger>
            <DrawerContent size="md">
              <DrawerHeader>
                <DrawerTitle>Deployment details</DrawerTitle>
                <DrawerDescription>The default width for record detail panels.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <p className="text-sm text-muted">384px wide — labelled fields and a log excerpt.</p>
              </DrawerBody>
            </DrawerContent>
          </Drawer>
          <Drawer>
            <DrawerTrigger asChild><Button>Large</Button></DrawerTrigger>
            <DrawerContent size="lg">
              <DrawerHeader>
                <DrawerTitle>Edit pipeline</DrawerTitle>
                <DrawerDescription>Room for a full form without cramping labels.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <p className="text-sm text-muted">480px wide — multi-column forms and tables fit here.</p>
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DrawerClose>
                <Button>Save changes</Button>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
    {
      name: "Bottom sheet",
      description: "side=\"bottom\" hugs content; drag the handle or header down to dismiss.",
      render: () => (
        <div className="flex justify-center">
          <Drawer>
            <DrawerTrigger asChild>
              <Button>Add to playlist</Button>
            </DrawerTrigger>
            <DrawerContent side="bottom" size="auto">
              <DrawerHeader>
                <DrawerTitle>Add to playlist</DrawerTitle>
                <DrawerDescription>Choose where to save this track.</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <ul className="flex flex-col gap-stack text-sm">
                  <li>Morning focus</li>
                  <li>Road trip 2026</li>
                  <li>Late night jazz</li>
                  <li>Workout mix</li>
                </ul>
              </DrawerBody>
              <DrawerFooter>
                <DrawerClose asChild>
                  <Button variant="secondary">Cancel</Button>
                </DrawerClose>
                <Button>Create new playlist</Button>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
    {
      name: "Full-height sheet",
      description: "size=\"full\" fills the viewport below the top safe-area inset; the body scrolls.",
      render: () => (
        <div className="flex justify-center">
          <Drawer>
            <DrawerTrigger asChild>
              <Button>Open player</Button>
            </DrawerTrigger>
            <DrawerContent side="bottom" size="full" showClose={false}>
              <DrawerHeader className="flex-row items-center justify-between">
                <DrawerTitle>Now playing</DrawerTitle>
                <DrawerClose asChild>
                  <Button variant="ghost" size="sm">Done</Button>
                </DrawerClose>
              </DrawerHeader>
              <DrawerBody>
                <div className="flex flex-col gap-stack text-sm">
                  <p>Blue in Green, Miles Davis, Kind of Blue (1959).</p>
                  <p className="text-muted">Up next</p>
                  <p>So What</p>
                  <p>Freddie Freeloader</p>
                  <p>All Blues</p>
                  <p>Flamenco Sketches</p>
                  <p>Blue in Green</p>
                  <p>So What</p>
                  <p>Freddie Freeloader</p>
                  <p>All Blues</p>
                  <p>Flamenco Sketches</p>
                  <p>Blue in Green</p>
                  <p>So What</p>
                  <p>Freddie Freeloader</p>
                  <p>All Blues</p>
                  <p>Flamenco Sketches</p>
                  <p>Blue in Green</p>
                  <p>So What</p>
                  <p>Freddie Freeloader</p>
                  <p>All Blues</p>
                  <p>Flamenco Sketches</p>
                </div>
              </DrawerBody>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
    {
      name: "Full-bleed player",
      description: "grabber=\"overlay\" floats over the cover; dragArea=\"content\" lets a downward drag on the cover close the sheet. The seek bar keeps its own drag.",
      render: () => <PlayerDemo />,
    },
    {
      name: "Drag from buttons",
      description: "dragArea=\"content\": a downward drag that starts on a button closes the sheet without pressing it; a tap still presses.",
      render: () => (
        <div className="flex justify-center">
          <Drawer>
            <DrawerTrigger asChild><Button variant="secondary">Track actions</Button></DrawerTrigger>
            <DrawerContent side="bottom" size="auto" dragArea="content" showClose={false}>
              <DrawerHeader><DrawerTitle>Flamenco Sketches</DrawerTitle></DrawerHeader>
              <DrawerBody className="flex flex-col gap-2">
                <Button variant="secondary">Add to playlist</Button>
                <Button variant="secondary">Share</Button>              </DrawerBody>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
    {
      name: "Close label",
      description: "The built-in close button is named \"Close\"; closeLabel renames it for screen readers.",
      render: () => (
        <div className="flex justify-center">
          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="secondary">Open queue</Button>
            </DrawerTrigger>
            <DrawerContent side="right" closeLabel="Close queue">
              <DrawerHeader>
                <DrawerTitle>Up next</DrawerTitle>
                <DrawerDescription>The close button announces as "Close queue".</DrawerDescription>
              </DrawerHeader>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
    {
      name: "Whole window",
      description: "size=\"screen\" covers the window edge to edge; divider={false} leaves out the header's line.",
      render: () => (
        <div className="flex justify-center">
          <Drawer>
            <DrawerTrigger asChild>
              <Button>Open full window</Button>
            </DrawerTrigger>
            <DrawerContent side="bottom" size="screen">
              <DrawerHeader divider={false}>
                <DrawerTitle>Now playing</DrawerTitle>
                <DrawerDescription>Blue in Green, Miles Davis</DrawerDescription>
              </DrawerHeader>
              <DrawerBody>
                <div className="grid grid-cols-2 gap-inline">
                  <Button variant="secondary">Play</Button>
                  <Button variant="secondary">Add to queue</Button>
                </div>
              </DrawerBody>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
    {
      name: "Without outline",
      description: "bordered={false} leaves out the sheet's outline; the corners stay.",
      render: () => (
        <div className="flex justify-center">
          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="secondary">Open borderless sheet</Button>
            </DrawerTrigger>
            <DrawerContent side="bottom" bordered={false}>
              <DrawerHeader divider={false}>
                <DrawerTitle>Sleep timer</DrawerTitle>
              </DrawerHeader>
              <DrawerBody>
                <p className="text-sm text-muted">The music stops after 30 minutes.</p>
              </DrawerBody>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
    {
      name: "Full width",
      description: "size=\"full\" stops at 42rem; width=\"full\" also fills a wider window.",
      render: () => (
        <div className="flex justify-center">
          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="secondary">Open full-width sheet</Button>
            </DrawerTrigger>
            <DrawerContent side="bottom" size="full" width="full">
              <DrawerHeader divider={false}>
                <DrawerTitle>Route overview</DrawerTitle>
              </DrawerHeader>
              <DrawerBody>
                <p className="text-sm text-muted">12.4 km along the river, two stops.</p>
              </DrawerBody>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Long title, unbroken token and empty body in a full-width, borderless bottom sheet.",
      render: () => (
        <div className="mx-auto w-80">
          <Drawer>
            <DrawerTrigger asChild>
              <Button className="w-full">Open stress sheet</Button>
            </DrawerTrigger>
            <DrawerContent side="bottom" size="auto" width="full" bordered={false}>
              <DrawerHeader>
                <DrawerTitle className="wrap-anywhere pe-8">
                  Add this extraordinarily long track title to one of your many playlists right now
                </DrawerTitle>
                <DrawerDescription className="wrap-anywhere">
                  TOKEN_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
                </DrawerDescription>
              </DrawerHeader>
              <DrawerBody />
              <DrawerFooter>
                <DrawerClose asChild><Button variant="ghost">Discard the changes</Button></DrawerClose>
                <Button variant="secondary">Save as a copy</Button>
                <Button>Save and close</Button>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </div>
      ),
    },
  ],
};
export default entry;
