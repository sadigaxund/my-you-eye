import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from ".";
import { Button } from "../button";

/** `modal={false}` leaves the panel scrollable, and `closeOnScroll` closes the menu when it moves. */
export function ScrollCloseDemo() {
  return (
    <div className="mx-auto h-40 w-64 overflow-auto rounded-ui border border-border p-3">
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button variant="secondary">Track actions</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent closeOnScroll>
          <DropdownMenuItem>Add to queue</DropdownMenuItem>
          <DropdownMenuItem>Go to album</DropdownMenuItem>
          <DropdownMenuItem>Remove from playlist</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="h-96 pt-3 text-sm text-muted">Scroll this panel while the menu is open.</div>
    </div>
  );
}
