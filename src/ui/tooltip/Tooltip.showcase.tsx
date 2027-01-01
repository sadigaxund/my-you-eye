import type { ShowcaseEntry } from "../../showcase/types";
import { TooltipProvider, Tooltip } from ".";
import { Button } from "../button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../dialog";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "../dropdown-menu";

const entry: ShowcaseEntry = {
  title: "Tooltip",
  group: "overlay",
  demos: [
    {
      name: "Directions",
      render: () => (
        <TooltipProvider>
          <div className="flex flex-wrap justify-center gap-3">
            <Tooltip content="Top tooltip" side="top">
              <Button variant="secondary">Top</Button>
            </Tooltip>
            <Tooltip content="Bottom tooltip" side="bottom">
              <Button variant="secondary">Bottom</Button>
            </Tooltip>
            <Tooltip content="Left tooltip" side="left">
              <Button variant="secondary">Left</Button>
            </Tooltip>
            <Tooltip content="Right tooltip" side="right">
              <Button variant="secondary">Right</Button>
            </Tooltip>
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Alignment",
      description: "align lines the bubble up with an edge; collisionPadding keeps it off the window's edge.",
      render: () => (
        <TooltipProvider>
          <div className="flex flex-wrap justify-center gap-3">
            <Tooltip content="Downloads pause below 1 GB of free space" align="start" collisionPadding={12}>
              <Button variant="secondary">Offline storage</Button>
            </Tooltip>
            <Tooltip content="Downloads pause below 1 GB of free space" align="end" collisionPadding={12}>
              <Button variant="secondary">Offline storage</Button>
            </Tooltip>
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "On a menu trigger",
      description: "Stays shut after the menu closes, until the pointer leaves and returns; keyboard focus still shows it.",
      render: () => (
        <TooltipProvider>
          <div className="flex justify-center">
            <DropdownMenu>
              <Tooltip content="More actions">
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary">Actions</Button>
                </DropdownMenuTrigger>
              </Tooltip>
              <DropdownMenuContent>
                <DropdownMenuItem>Rename playlist</DropdownMenuItem>
                <DropdownMenuItem>Duplicate</DropdownMenuItem>
                <DropdownMenuItem>Export as M3U</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Inside a dialog",
      description: "One Esc closes the tooltip and the dialog; a tooltip never uses it up.",
      render: () => (
        <TooltipProvider>
          <div className="flex justify-center">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="secondary">Edit playlist</Button>
              </DialogTrigger>
              <DialogContent aria-describedby={undefined}>
                <DialogTitle>Edit playlist</DialogTitle>
                <Tooltip content="Shuffle the track order">
                  <Button variant="secondary">Shuffle</Button>
                </Tooltip>
              </DialogContent>
            </Dialog>
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Long help text",
      description: "Wraps at a reading width, never wider than the viewport minus a margin.",
      render: () => (
        <TooltipProvider>
          <div className="flex justify-center">
            <Tooltip content="Normalisation lowers loud tracks and raises quiet ones so every song plays at a similar perceived volume. It never changes your files; it only adjusts playback gain, and it is skipped for lossless exports.">
              <Button variant="secondary">Normalise volume</Button>
            </Tooltip>
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Line breaks",
      description: "A newline in content starts a new line; text without one is unchanged.",
      render: () => (
        <TooltipProvider>
          <div className="flex justify-center">
            <Tooltip content={"Fill: scale the image until it covers the frame.\nWhole image: fit the image inside the frame.\nStretch: ignore the aspect ratio."}>
              <Button variant="secondary">Image fit</Button>
            </Tooltip>
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Stress",
      description: "Unbroken 220-character token, a long label and a w-80 container.",
      render: () => (
        <TooltipProvider>
          <div className="mx-auto flex w-80 flex-col items-center gap-3">
            <Tooltip content="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA">
              <Button variant="secondary">Unbroken token</Button>
            </Tooltip>
            <Tooltip content="">
              <Button variant="secondary">Empty content</Button>
            </Tooltip>
          </div>
        </TooltipProvider>
      ),
    },
  ],
};
export default entry;
