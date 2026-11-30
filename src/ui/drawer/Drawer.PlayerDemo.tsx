import { useState } from "react";
import { Drawer, DrawerTrigger, DrawerClose, DrawerContent, DrawerTitle, DrawerBody } from ".";
import { Button } from "../button";
import { Image } from "../image";
import { SeekBar } from "../seek-bar";

// A real <img> (data: URI, no network): proves a press on an image still starts the swipe.
const ALBUM_ART =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" fill="#1e3a5f"/><circle cx="80" cy="80" r="56" fill="#2f6f9f"/><circle cx="80" cy="80" r="22" fill="#f2c14e"/></svg>',
  );

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Demo only: full-bleed cover, overlay grabber, swipe from anywhere, SeekBar that keeps its own drag. */
export function PlayerDemo() {
  const [pos, setPos] = useState(84);
  return (
    <div className="flex justify-center">
      <Drawer>
        <DrawerTrigger asChild>
          <Button>Open full-bleed player</Button>
        </DrawerTrigger>
        <DrawerContent side="bottom" size="full" showClose={false} grabber="overlay" dragArea="content">
          <DrawerTitle className="sr-only">Now playing: Blue in Green</DrawerTitle>
          <div className="relative flex h-72 shrink-0 items-center justify-center bg-gradient-to-b from-primary to-secondary">
            <Image src={ALBUM_ART} alt="Kind of Blue album cover" aspect="square" radius="md" shadowed className="size-44" />
          </div>
          <DrawerBody className="flex flex-col gap-panel">
            <div className="flex flex-col gap-1">
              <p className="wrap-anywhere text-lg font-semibold leading-tight">Blue in Green</p>
              <p className="wrap-anywhere text-sm text-muted">Miles Davis, Kind of Blue</p>
            </div>
            <SeekBar className="shrink-0" aria-label="Seek" min={0} max={338} value={pos} buffered={220} formatValue={clock} onValueCommit={setPos} />
            <p className="font-mono text-sm tabular-nums text-muted">{clock(pos)} / 5:38</p>
            <div className="flex justify-center gap-inline">
              <Button variant="ghost">Previous</Button>
              <Button>Play</Button>
              <Button variant="ghost">Next</Button>
            </div>
            <p className="text-sm text-muted">Up next</p>
            <ul className="flex flex-col gap-stack text-sm">
              <li>So What</li>
              <li>Freddie Freeloader</li>
              <li>All Blues</li>
              <li>Flamenco Sketches</li>
              <li>Blue in Green (alternate take)</li>
              <li>So What (alternate take)</li>
              <li>Freddie Freeloader (alternate take)</li>
              <li>All Blues (alternate take)</li>
              <li>Flamenco Sketches (alternate take)</li>
              <li>Blue in Green (live)</li>
              <li>So What (live)</li>
              <li>Freddie Freeloader (live)</li>
              <li>All Blues (live)</li>
            </ul>
            <DrawerClose asChild>
              <Button variant="secondary" className="shrink-0">Close player</Button>
            </DrawerClose>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
