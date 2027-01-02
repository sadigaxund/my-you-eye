import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { TagInput } from ".";
import { Input } from "../input";

const ARTISTS = ["Aphex Twin", "Boards of Canada", "Brian Eno", "Burial", "Four Tet", "Jon Hopkins", "Floating Points", "Autechre"];
const GENRES = ["Ambient", "Drum and Bass", "Dream Pop", "Dub Techno", "Electro Swing", "Post-Rock", "Shoegaze"];
const LONG_TOKEN = "x".repeat(220);

// Fake async source for the demos: resolves after a short delay, like a server.
const fakeSuggest = (source: string[]) => (query: string): Promise<string[]> =>
  new Promise((resolve) => {
    setTimeout(() => resolve(source.filter((s) => s.toLowerCase().includes(query.toLowerCase()))), 250);
  });

const suggestArtists = fakeSuggest(ARTISTS);
const suggestGenres = fakeSuggest(GENRES);

const titleCase = (v: string) => v.replace(/\b\w/g, (c) => c.toUpperCase());

function BasicDemo() {
  const [value, setValue] = useState<string[]>(["Burial", "Four Tet"]);
  return (
    <div className="mx-auto w-96 max-w-full space-y-2">
      <TagInput value={value} onChange={setValue} suggest={suggestArtists} placeholder="Add artists" aria-label="Artists" />
      <p className="text-xs text-muted">Enter, Tab or a comma adds. Backspace removes the last chip; click a chip to edit it.</p>
    </div>
  );
}

function RemoveTouchDemo() {
  const [value, setValue] = useState<string[]>(["Ambient"]);
  return (
    <div className="mx-auto w-96 max-w-full [--chip-remove-touch:var(--spacing-touch-target)]">
      <TagInput value={value} onChange={setValue} placeholder="Add a genre" aria-label="Genre" />
    </div>
  );
}

function SeparatorsDemo() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <div className="mx-auto w-96 max-w-full space-y-2">
      <TagInput
        value={value}
        onChange={setValue}
        separators={[",", ";"]}
        normalize={titleCase}
        placeholder="Paste: shoegaze, dream pop; post-rock"
        aria-label="Genres"
      />
      <p className="text-xs text-muted">Comma and semicolon split; values are Title Cased; duplicates ignored.</p>
    </div>
  );
}

function NotCreatableDemo() {
  const [value, setValue] = useState<string[]>(["Ambient"]);
  return (
    <div className="mx-auto w-96 max-w-full">
      <TagInput value={value} onChange={setValue} suggest={suggestGenres} creatable={false} placeholder="Pick from the list" aria-label="Genre" />
    </div>
  );
}

function SizesDemo() {
  const [a, setA] = useState<string[]>(["Shoegaze", "Dream Pop"]);
  const [b, setB] = useState<string[]>(["Ambient"]);
  const [c, setC] = useState<string[]>(["Burial"]);
  const [d, setD] = useState<string[]>(["Dub Techno"]);
  return (
    <div className="mx-auto w-96 max-w-full space-y-3">
      <Input size="sm" placeholder="Input, small (32px)" aria-label="Small input" />
      <TagInput size="sm" value={[]} onChange={() => {}} placeholder="Small, empty (32px)" aria-label="Small empty" />
      <TagInput size="sm" value={a} onChange={setA} placeholder="Small" aria-label="Small" />
      <TagInput size="md" value={b} onChange={setB} tone="primary" placeholder="Medium, primary" aria-label="Primary" />
      <TagInput size="md" value={c} onChange={setC} tone="success" aria-label="Success" />
      <TagInput size="md" value={d} onChange={setD} tone="warning" aria-label="Warning" aria-invalid />
    </div>
  );
}

function StressDemo() {
  const [a, setA] = useState<string[]>([LONG_TOKEN, "Boards of Canada", "A very long genre label that keeps going well past the width of the field"]);
  const [b, setB] = useState<string[]>(["Ambient", "Drum and Bass", "Dream Pop", "Dub Techno", "Electro Swing", "Post-Rock", "Shoegaze", "IDM", "Trip Hop", "Downtempo", "Glitch"]);
  const [c, setC] = useState<string[]>([]);
  return (
    <div className="mx-auto w-80 space-y-3">
      <TagInput value={a} onChange={setA} suggest={suggestGenres} aria-label="Long values" />
      <TagInput value={b} onChange={setB} size="sm" aria-label="Many chips" />
      <TagInput value={c} onChange={setC} placeholder="Empty" aria-label="Empty" />
      {/* Inset label (#96): 220-char unbroken label truncates with a title; long chips truncate. */}
      <TagInput label="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" value={a} onChange={setA} />
      <TagInput label="Genres" value={[]} onChange={setC} />
      <TagInput value={a} onChange={setA} enterHint trailing={<span className="text-xs text-muted">12 / 20</span>} aria-label="Hint and trailing" />
    </div>
  );
}

function EnterHintDemo() {
  const [a, setA] = useState<string[]>([]);
  const [b, setB] = useState<string[]>([]);
  const [c, setC] = useState<string[]>(["Burial", "Four Tet", "Jon Hopkins"]);
  const [d, setD] = useState<string[]>(["Ambient", "Dub Techno", "Shoegaze"]);
  return (
    <div className="mx-auto w-96 max-w-full space-y-3">
      <TagInput value={a} onChange={setA} enterHint placeholder="Type an artist, then Enter" aria-label="Artists" />
      <TagInput label="Genres" value={b} onChange={setB} enterHint aria-label="Genres" />
      {/* The cap overlays the end of the typing line: with chips already filling the row, typing never moves them or the height. */}
      <div className="w-72 max-w-full">
        <TagInput value={c} onChange={setC} enterHint trailing={<span className="text-xs text-muted">{c.length}/8</span>} aria-label="Artists with count" />
      </div>
      <div className="w-72 max-w-full">
        <TagInput label="Genres" value={d} onChange={setD} enterHint aria-label="Genres inset" />
      </div>
    </div>
  );
}

function DuplicatesDemo() {
  const [a, setA] = useState<string[]>(["Burial", "Four Tet", "Jon Hopkins"]);
  const [b, setB] = useState<string[]>(["Ambient", "Shoegaze"]);
  return (
    <div className="mx-auto w-96 max-w-full space-y-3">
      <TagInput value={a} onChange={setA} suggest={suggestArtists} enterHint placeholder="Try typing burial, then Enter" aria-label="Artists" />
      <TagInput label="Genres" value={b} onChange={setB} normalize={titleCase} enterHint aria-label="Genres" />
      <p className="text-xs text-muted">
        A value that is already a chip keeps its text, the existing chip is outlined for a moment and a screen reader hears it. Tab and blur
        move on and keep the text; the Enter cap is hidden.
      </p>
    </div>
  );
}

function TrailingDemo() {
  const [a, setA] = useState<string[]>(["Ambient"]);
  return (
    <div className="mx-auto w-96 max-w-full">
      <TagInput value={a} onChange={setA} aria-label="Genres with count" trailing={<span className="text-xs text-muted">{a.length}/5</span>} max={5} />
    </div>
  );
}

function InsetDemo() {
  const [a, setA] = useState<string[]>(["Ambient", "IDM"]);
  const [b, setB] = useState<string[]>([]);
  const [c, setC] = useState<string[]>(["Ambient", "Drum and Bass", "Dream Pop", "Dub Techno", "Electro Swing", "Post-Rock"]);
  return (
    <div className="mx-auto w-96 max-w-full space-y-3">
      <TagInput label="Genres" value={a} onChange={setA} suggest={suggestGenres} />
      <TagInput label="Genres, empty" value={b} onChange={setB} placeholder="Add a genre" suggest={suggestGenres} />
      <TagInput label="Genres, small" size="sm" value={a} onChange={setA} />
      <TagInput label="Many chips wrap and grow the box" value={c} onChange={setC} />
    </div>
  );
}

function InsetStatesDemo() {
  const [a, setA] = useState<string[]>([]);
  return (
    <div className="mx-auto w-96 max-w-full space-y-3">
      <TagInput label="Genres" value={a} onChange={setA} placeholder="Required" aria-invalid />
      <TagInput label="Genres" value={["Ambient", "Shoegaze"]} onChange={() => {}} disabled />
    </div>
  );
}

function TypedOnlyDemo() {
  const [artists, setArtists] = useState<string[]>(["Burial"]);
  const [genres, setGenres] = useState<string[]>([]);
  return (
    <div className="mx-auto w-96 max-w-full space-y-3">
      <TagInput label="Artist" value={artists} onChange={setArtists} suggest={suggestArtists} suggestOnEmpty={false} />
      <TagInput label="Genre" value={genres} onChange={setGenres} suggest={suggestGenres} suggestOnEmpty={false} />
    </div>
  );
}

function RestingDemo() {
  const [moods, setMoods] = useState(["Cheerful", "Elegant"]);
  const [keys, setKeys] = useState(["F major"]);
  return (
    <div className="mx-auto flex w-full max-w-md flex-wrap items-start gap-3">
      <div className="w-72 max-w-full">
        <TagInput size="sm" value={moods} onChange={setMoods} aria-label="Mood" />
      </div>
      <div className="w-40 max-w-full">
        <TagInput size="sm" value={keys} onChange={setKeys} aria-label="Key" />
      </div>
      <div className="w-72 max-w-full">
        <Input size="sm" defaultValue="Adagio" aria-label="Tempo marking" />
      </div>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "TagInput",
  group: "inputs",
  description: "Chip input with async suggestions, creation, paste splitting and edit-on-click.",
  demos: [
    { name: "Basic", render: () => <BasicDemo /> },
    { name: "Separators & paste", render: () => <SeparatorsDemo /> },
    { name: "Not creatable", render: () => <NotCreatableDemo /> },
    { name: "Sizes & tones", render: () => <SizesDemo /> },
    {
      name: "Disabled",
      render: () => (
        <div className="mx-auto w-96 max-w-full">
          <TagInput value={["Ambient", "Shoegaze"]} onChange={() => {}} disabled aria-label="Genres" />
        </div>
      ),
    },
    { name: "Inset label", description: "label puts a small muted line above the chips; one chip row keeps the same height as Input.", render: () => <InsetDemo /> },
    { name: "Inset label states", render: () => <InsetStatesDemo /> },
    { name: "Enter hint", description: "enterHint overlays an Enter key cap on the typing line while there is draft text; nothing moves.", render: () => <EnterHintDemo /> },
    { name: "Duplicate values", description: "Adding a value that is already a chip keeps the text and outlines the existing chip.", render: () => <DuplicatesDemo /> },
    {
      name: "Larger remove area on touch",
      description: "--chip-remove-touch lifts the 24px area of the x. It then takes presses beside the chip too.",
      render: () => <RemoveTouchDemo />,
    },
    { name: "Trailing slot", render: () => <TrailingDemo /> },
    {
      name: "suggestOnEmpty={false}",
      description: "Stacked fields: the list opens only while text is typed, or on ArrowDown, never on focus.",
      render: () => <TypedOnlyDemo />,
    },
    {
      name: "Beside other fields",
      description: "Without focus the typing input takes no room, so a filled TagInput is as high as an Input.",
      render: () => <RestingDemo />,
    },
    { name: "Stress", render: () => <StressDemo /> },
  ],
};
export default entry;
