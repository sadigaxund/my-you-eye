import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { Button } from "../button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu";
import { ProgressRing } from "../progress-ring";
import { Badge } from "../badge";
import { ButtonGroup } from ".";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const };
const Shuffle = () => <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" {...stroke}><path d="M2 4h3l6 8h3M2 12h3l2-2.7M9 6.7L11 4h3M12 2l2 2-2 2M12 10l2 2-2 2" /></svg>;
const Download = () => <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" {...stroke}><path d="M8 2v8M4.5 6.5L8 10l3.5-3.5M3 13h10" /></svg>;
const More = () => <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-current"><circle cx="8" cy="3" r="1.2" /><circle cx="8" cy="8" r="1.2" /><circle cx="8" cy="13" r="1.2" /></svg>;
const long = "x".repeat(220);

function DownloadSwap() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex items-center justify-center gap-4">
      <ButtonGroup data-group="swap" size="sm" aria-label="Album actions">
        <Button variant="secondary" size="icon" aria-label="Shuffle"><Shuffle /></Button>
        <Button variant="secondary" size="icon" aria-label={busy ? "Downloading" : "Download"} onClick={() => setBusy((b) => !b)}>
          {busy ? <ProgressRing value={60} size="sm" label="Downloading" /> : <Download />}
        </Button>
        <Button variant="secondary" size="icon" aria-label="More"><More /></Button>
      </ButtonGroup>
      <Button size="sm" variant="ghost" onClick={() => setBusy((b) => !b)}>{busy ? "Finish" : "Start download"}</Button>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "ButtonGroup",
  group: "inputs",
  description: "A joined, fixed-height bar of Buttons with one border, dividers and outer radius only.",
  demos: [
    {
      name: "Icon actions",
      description: "size matches the Button tiers: sm is 32px, md is 40px. Any child may be a DropdownMenu trigger.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-6">
          <ButtonGroup data-group="sm" size="sm" aria-label="Playlist actions">
            <Button variant="secondary" size="icon" aria-label="Shuffle"><Shuffle /></Button>
            <Button variant="secondary" size="icon" aria-label="Download"><Download /></Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" aria-label="More actions"><More /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Add to queue</DropdownMenuItem>
                <DropdownMenuItem>Share</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </ButtonGroup>
          <ButtonGroup data-group="md" size="md" aria-label="Playlist actions (medium)">
            <Button variant="secondary" size="icon" aria-label="Shuffle"><Shuffle /></Button>
            <Button variant="secondary" size="icon" aria-label="Download"><Download /></Button>
            <Button variant="secondary" size="icon" aria-label="More actions"><More /></Button>
          </ButtonGroup>
        </div>
      ),
    },
    {
      name: "Text items",
      description: "Text Buttons join the same way. Use one Button variant for every item in a group.",
      render: () => (
        <div className="flex justify-center">
          <ButtonGroup size="sm" aria-label="Zoom">
            <Button variant="secondary" size="sm">Zoom out</Button>
            <Button variant="secondary" size="sm">Fit</Button>
            <Button variant="secondary" size="sm">Zoom in</Button>
          </ButtonGroup>
        </div>
      ),
    },
    {
      name: "On a tinted surface",
      description: "On a coloured or translucent header use ghost items: transparent at rest, so the surface shows through.",
      render: () => (
        <div className="flex items-center justify-center gap-4 rounded-ui bg-primary/15 p-4">
          <ButtonGroup size="sm" aria-label="Header actions">
            <Button variant="ghost" size="icon" aria-label="Shuffle"><Shuffle /></Button>
            <Button variant="ghost" size="icon" aria-label="Download"><Download /></Button>
            <Button variant="ghost" size="icon" aria-label="More actions"><More /></Button>
          </ButtonGroup>
        </div>
      ),
    },
    {
      name: "size=\"36\"",
      description: "A 36px bar (h-9), between the sm 32px and md 40px tiers; icon items are 36px squares.",
      render: () => (
        <div className="flex flex-wrap items-center justify-center gap-6">
          <ButtonGroup size="36" aria-label="Playlist actions (36px)">
            <Button variant="secondary" size="icon" aria-label="Shuffle"><Shuffle /></Button>
            <Button variant="secondary" size="icon" aria-label="Download"><Download /></Button>
            <Button variant="secondary" size="icon" aria-label="More actions"><More /></Button>
          </ButtonGroup>
          <ButtonGroup size="36" aria-label="Zoom (36px)">
            <Button variant="secondary" size="sm">Zoom out</Button>
            <Button variant="secondary" size="sm">Fit</Button>
            <Button variant="secondary" size="sm">Zoom in</Button>
          </ButtonGroup>
        </div>
      ),
    },
    {
      name: "variant=\"tint\" with corner count",
      description: "variant=\"tint\": fg at 5% fill, fg at 10% edge and dividers, no blur, for tinted surfaces. A corner count Badge on the last item is not clipped.",
      render: () => (
        <div className="flex items-center justify-center gap-6 rounded-ui bg-primary/15 p-6">
          <ButtonGroup size="36" variant="tint" aria-label="Queue actions">
            <Button variant="ghost" size="icon" aria-label="Shuffle"><Shuffle /></Button>
            <Button variant="ghost" size="icon" aria-label="Download"><Download /></Button>
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <More />
              <Badge size="count" variant="danger" className="absolute -end-2 -top-2" aria-hidden="true">3</Badge>
            </Button>
          </ButtonGroup>
          <ButtonGroup size="sm" variant="tint" aria-label="Zoom (tint)">
            <Button variant="ghost" size="sm">Zoom out</Button>
            <Button variant="ghost" size="sm">Fit</Button>
            <Button variant="ghost" size="sm">Zoom in</Button>
          </ButtonGroup>
        </div>
      ),
    },
    {
      name: "outline=\"group\"",
      description: "The group draws one border and the tint fill; items draw only a start divider. Four 40px items make a 162 x 36 bar.",
      render: () => (
        <div className="flex items-center justify-center gap-6 rounded-ui bg-primary/15 p-6">
          <ButtonGroup size="36" variant="tint" outline="group" aria-label="Playlist toolbar">
            <Button variant="ghost" className="w-10 px-0" aria-label="Shuffle"><Shuffle /></Button>
            <Button variant="ghost" className="w-10 px-0" aria-label="Keep offline"><Download /></Button>
            <Button variant="ghost" className="w-10 px-0" aria-label="Share"><More /></Button>
            <Button variant="ghost" className="w-10 px-0" aria-label="Notifications">
              <More />
              <Badge size="count" variant="danger" className="absolute -end-2 -top-2" aria-hidden="true">3</Badge>
            </Button>
          </ButtonGroup>
          <ButtonGroup size="sm" outline="group" aria-label="Zoom (group outline)">
            <Button variant="secondary" size="sm">Zoom out</Button>
            <Button variant="secondary" size="sm">Fit</Button>
            <Button variant="secondary" size="sm">Zoom in</Button>
          </ButtonGroup>
        </div>
      ),
    },
    {
      name: "Stable width",
      description: "Swapping an icon for a ProgressRing never changes the group's width: icon items are fixed squares.",
      render: () => <DownloadSwap />,
    },
    {
      name: "Stress",
      description: "A 220-character label and a long realistic label are contained at w-80; an empty group renders nothing visible.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col items-start gap-3">
          <ButtonGroup size="sm" aria-label="Unbroken token">
            <Button variant="secondary" size="sm">{long}</Button>
            <Button variant="secondary" size="icon" aria-label="Download"><Download /></Button>
          </ButtonGroup>
          <ButtonGroup size="md" aria-label="Long labels">
            <Button variant="secondary"><span className="min-w-0 truncate">Add every selected track to the queue</span></Button>
            <Button variant="secondary">Share</Button>
          </ButtonGroup>
          <ButtonGroup size="36" variant="tint" aria-label="Tint overlong">
            <Button variant="ghost" size="sm">{long}</Button>
            <Button variant="ghost" size="icon" aria-label="Download"><Download /></Button>
          </ButtonGroup>
          <ButtonGroup size="sm" aria-label="Single item">
            <Button variant="secondary" size="icon" aria-label="Shuffle"><Shuffle /></Button>
          </ButtonGroup>
          <ButtonGroup size="36" variant="tint" outline="group" aria-label="Group outline overlong">
            <Button variant="ghost" size="sm">{long}</Button>
            <Button variant="ghost" size="icon" aria-label="Download"><Download /></Button>
          </ButtonGroup>
          <p className="text-xs text-muted">Zero state: a group with no children draws nothing, so render it only when there are actions.</p>
          <ButtonGroup size="sm" aria-label="No actions" />
        </div>
      ),
    },
  ],
};
export default entry;
