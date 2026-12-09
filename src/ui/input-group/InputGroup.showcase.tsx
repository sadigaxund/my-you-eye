import type { ShowcaseEntry } from "../../showcase/types";
import { Button } from "../button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../dropdown-menu";
import { Input } from "../input";
import { InputGroup } from ".";

const chevron = <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 shrink-0 fill-none stroke-current" strokeWidth="1.5"><path d="M3 4.5l3 3 3-3" /></svg>;

const entry: ShowcaseEntry = {
  title: "InputGroup",
  parent: "Input",
  group: "inputs",
  description: "One bordered box with one focus ring: a field plus leading/trailing addons sized to their content.",
  demos: [
    {
      name: "Text addons",
      description: "A prefix and a unit share the field's border and height.",
      render: () => (
        <div className="mx-auto flex w-80 max-w-full flex-col gap-3">
          <InputGroup leading="https://">
            <Input variant="bare" defaultValue="example.com" aria-label="Website" />
          </InputGroup>
          <InputGroup trailing="kg">
            <Input variant="bare" defaultValue="72.5" aria-label="Weight" />
          </InputGroup>
        </div>
      ),
    },
    {
      name: "Menu and button addons",
      description: "A text menu trigger or a button as the addon; the field ends where it begins.",
      render: () => (
        <div className="mx-auto flex w-80 max-w-full flex-col gap-3">
          <InputGroup
            trailing={
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="compact" aria-label="Export format: FLAC">
                    <span>.flac</span>
                    {chevron}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>MP3</DropdownMenuItem>
                  <DropdownMenuItem>FLAC</DropdownMenuItem>
                  <DropdownMenuItem>WAV</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          >
            <Input variant="bare" defaultValue="Night Drive (extended mix)" aria-label="File name" />
          </InputGroup>
          <InputGroup trailing={<Button variant="ghost" size="compact">Find</Button>}>
            <Input variant="bare" placeholder="Search the library" aria-label="Search" />
          </InputGroup>
        </div>
      ),
    },
    {
      name: "Both sides",
      render: () => (
        <div className="mx-auto w-80 max-w-full">
          <InputGroup leading="$" trailing="USD">
            <Input variant="bare" defaultValue="1,250.00" aria-label="Amount" />
          </InputGroup>
        </div>
      ),
    },
    {
      name: "Sizes",
      render: () => (
        <div className="mx-auto flex w-80 max-w-full flex-col gap-3">
          <InputGroup size="sm" leading="https://" trailing="/feed">
            <Input variant="bare" size="sm" defaultValue="example.com" aria-label="Small" />
          </InputGroup>
          <InputGroup size="md" leading="https://" trailing="/feed">
            <Input variant="bare" defaultValue="example.com" aria-label="Medium" />
          </InputGroup>
        </div>
      ),
    },
    {
      name: "Filled",
      render: () => (
        <div className="mx-auto w-80 max-w-full">
          <InputGroup variant="filled" leading="https://">
            <Input variant="bare" defaultValue="example.com" aria-label="Filled" />
          </InputGroup>
        </div>
      ),
    },
    {
      name: "States",
      render: () => (
        <div className="mx-auto flex w-80 max-w-full flex-col gap-3">
          <InputGroup invalid leading="https://">
            <Input variant="bare" defaultValue="not a domain" aria-label="Invalid" aria-invalid />
          </InputGroup>
          <InputGroup disabled leading="https://">
            <Input variant="bare" defaultValue="example.com" disabled aria-label="Disabled" />
          </InputGroup>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A long value and a long text addon stay inside the box; an empty field; a w-80 container.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-3">
          <InputGroup leading="https://" trailing=".flac">
            <Input variant="bare" defaultValue={"x".repeat(220)} aria-label="Long value" />
          </InputGroup>
          <InputGroup leading={"https://" + "w".repeat(220)}>
            <Input variant="bare" defaultValue="example.com" aria-label="Long addon" />
          </InputGroup>
          <InputGroup size="sm" trailing={<Button variant="ghost" size="compact">An export format with a very long label</Button>}>
            <Input variant="bare" size="sm" placeholder="Empty" aria-label="Empty" />
          </InputGroup>
        </div>
      ),
    },
  ],
};
export default entry;
