import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Popover, PopoverTrigger, PopoverContent } from ".";
import { Button } from "../button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "../dropdown-menu";
import { TooltipProvider, Tooltip } from "../tooltip";

/** A second window needs the app's styles and theme: copying them is the app's job, not the library's. */
function openStyled(): Window | null {
  const view = window.open("", "", "width=360,height=360");
  if (!view) return null;
  const root = document.documentElement;
  for (const { name, value } of Array.from(root.attributes)) view.document.documentElement.setAttribute(name, value);
  for (const sheet of Array.from(document.querySelectorAll("style, link[rel=stylesheet]"))) view.document.head.append(view.document.importNode(sheet, true));
  return view;
}

/** Portalled into `window.open`: the popups open there with no prop. */
export function SecondWindowDemo() {
  const [view, setView] = useState<Window | null>(null);
  useEffect(() => {
    if (!view) return;
    const closed = () => setView(null);
    view.addEventListener("pagehide", closed);
    window.addEventListener("pagehide", closed);
    return () => {
      window.removeEventListener("pagehide", closed);
      view.removeEventListener("pagehide", closed);
      view.close();
    };
  }, [view]);
  return (
    <div className="flex justify-center">
      <Button variant="secondary" onClick={() => (view ? view.focus() : setView(openStyled()))}>
        Open a second window
      </Button>
      {view &&
        createPortal(
          <TooltipProvider>
            <div className="flex flex-wrap items-start justify-center gap-3 p-panel">
              <Tooltip content="Plays in this window">
                <Button variant="secondary">Play</Button>
              </Tooltip>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary">Queue</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>Play next</DropdownMenuItem>
                  <DropdownMenuItem>Add to queue</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="secondary">Sleep timer</Button>
                </PopoverTrigger>
                <PopoverContent className="w-64">
                  <p className="text-sm">Playback stops after 30 minutes.</p>
                </PopoverContent>
              </Popover>
            </div>
          </TooltipProvider>,
          view.document.body,
        )}
    </div>
  );
}
