import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { AutocompleteInput } from ".";
import { Input } from "../input";
import { Button } from "../button";
import { Popover, PopoverTrigger, PopoverContent } from "../popover";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../dialog";

const YEARS = ["1998", "1999", "2001", "2004", "2008", "2011", "2015", "2019", "2023"];
const GENRES = ["Ambient", "Drum and Bass", "Dream Pop", "Dub Techno", "Electro Swing", "Post-Rock", "Shoegaze"];
const LONG_TOKEN = "x".repeat(220);

// Fake async source for the demos: resolves after a short delay, like a server.
const fakeSuggest = (source: string[]) => (query: string): Promise<string[]> =>
  new Promise((resolve) => {
    setTimeout(() => resolve(source.filter((s) => s.toLowerCase().includes(query.toLowerCase()))), 250);
  });

const suggestGenres = fakeSuggest(GENRES);
const suggestYears = fakeSuggest(YEARS);
const suggestStress = fakeSuggest([
  LONG_TOKEN,
  "The longest realistic genre label anyone would ever type into a metadata field for a single track",
  "Ambient",
]);
const suggestNone = fakeSuggest([]);

function BasicDemo() {
  const [value, setValue] = useState("");
  return (
    <div className="mx-auto w-80 space-y-2">
      <AutocompleteInput
        value={value}
        onValueChange={setValue}
        suggest={suggestGenres}
        placeholder="Genre"
        aria-label="Genre"
      />
      <p className="text-xs text-muted">Value: {value || "(empty)"}. Free text stays valid when nothing matches.</p>
    </div>
  );
}

function DenseDemo() {
  const [year, setYear] = useState("");
  const [title, setTitle] = useState("");
  return (
    <div className="mx-auto flex w-96 max-w-full items-center gap-2">
      <Input size="sm" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" aria-label="Title" />
      <AutocompleteInput size="sm" value={year} onValueChange={setYear} suggest={suggestYears} placeholder="Year" aria-label="Year" inputMode="numeric" />
    </div>
  );
}

function DialogDemo() {
  const [value, setValue] = useState("");
  return (
    <Dialog>
      <div className="flex justify-center">
        <DialogTrigger asChild><Button variant="secondary">Edit genre</Button></DialogTrigger>
      </div>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Edit genre</DialogTitle>
          <DialogDescription>Escape closes the suggestions first, then the dialog.</DialogDescription>
        </DialogHeader>
        <AutocompleteInput value={value} onValueChange={setValue} suggest={suggestGenres} placeholder="Genre" aria-label="Genre" />
      </DialogContent>
    </Dialog>
  );
}

function PopoverDemo() {
  const [value, setValue] = useState("");
  return (
    <Popover>
      <div className="flex justify-center">
        <PopoverTrigger asChild><Button variant="secondary">Filter by genre</Button></PopoverTrigger>
      </div>
      <PopoverContent>
        <AutocompleteInput value={value} onValueChange={setValue} suggest={suggestGenres} placeholder="Genre" aria-label="Genre filter" />
      </PopoverContent>
    </Popover>
  );
}

function StressDemo() {
  const [a, setA] = useState("");
  const [b, setB] = useState(LONG_TOKEN);
  const [c, setC] = useState("");
  return (
    <div className="mx-auto w-80 space-y-3">
      {/* Long suggestions truncate; the field keeps the 220-character token inside its box. */}
      <AutocompleteInput value={a} onValueChange={setA} suggest={suggestStress} placeholder="Longest realistic label" aria-label="Long suggestions" />
      <AutocompleteInput value={b} onValueChange={setB} suggest={suggestStress} aria-label="Unbroken token" invalid />
      {/* Zero state: no suggestions means no popover at all. */}
      <AutocompleteInput value={c} onValueChange={setC} suggest={suggestNone} placeholder="No suggestions" aria-label="Empty source" />
      {/* Inset label (#96): the 220-char label truncates, the 220-char value scrolls inside the box. */}
      <AutocompleteInput label="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" value={b} onValueChange={setB} suggest={suggestStress} />
    </div>
  );
}

function InsetDemo() {
  const [a, setA] = useState("Ambient");
  const [b, setB] = useState("");
  const [c, setC] = useState("2001");
  return (
    <div className="mx-auto w-80 max-w-full space-y-3">
      <AutocompleteInput label="Genre" value={a} onValueChange={setA} suggest={suggestGenres} />
      <AutocompleteInput label="Genre, empty" value={b} onValueChange={setB} suggest={suggestGenres} placeholder="Start typing" />
      <AutocompleteInput label="Year" size="sm" value={c} onValueChange={setC} suggest={suggestYears} />
      <AutocompleteInput label="Genre, invalid" invalid value="" onValueChange={setB} suggest={suggestGenres} placeholder="Required" />
      <AutocompleteInput label="Genre, disabled" disabled value="Dub Techno" onValueChange={setB} />
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "AutocompleteInput",
  group: "inputs",
  description: "Free-text input with async suggestions; typed text stays valid even when nothing matches.",
  demos: [
    { name: "Basic", description: "Focus lists everything, typing filters, Enter picks the highlighted option.", render: () => <BasicDemo /> },
    { name: "Dense row", description: "size sm sits flush next to an Input size sm.", render: () => <DenseDemo /> },
    { name: "Inset label", description: "label sits inside the box above the value; suggestions open under the whole box.", render: () => <InsetDemo /> },
    { name: "In a Dialog", render: () => <DialogDemo /> },
    { name: "In a Popover", description: "Escape closes the suggestions first, then the popover.", render: () => <PopoverDemo /> },
    { name: "Stress", render: () => <StressDemo /> },
  ],
};
export default entry;
