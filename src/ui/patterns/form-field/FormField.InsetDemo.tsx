import { useState } from "react";
import { FormField } from ".";
import { AutocompleteInput } from "../../autocomplete-input";
import { Input } from "../../input";
import { TagInput } from "../../tag-input";

const ALBUMS = ["Drukqs", "Selected Ambient Works 85-92", "Syro", "Richard D. James Album"];
const GENRES = ["Ambient", "Drum and Bass", "Dream Pop", "Dub Techno", "IDM", "Post-Rock", "Shoegaze"];

// Fake async source: resolves after a short delay, like a server.
const fakeSuggest = (source: string[]) => (query: string): Promise<string[]> =>
  new Promise((resolve) => {
    setTimeout(() => resolve(source.filter((s) => s.toLowerCase().includes(query.toLowerCase()))), 250);
  });

const suggestAlbums = fakeSuggest(ALBUMS);
const suggestGenres = fakeSuggest(GENRES);

/** Metadata-editor row: Input, TagInput and AutocompleteInput side by side in one grid row. */
export function InsetGridDemo() {
  const [album, setAlbum] = useState("Drukqs");
  const [genres, setGenres] = useState<string[]>(["IDM"]);
  return (
    <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <FormField layout="inset" label="Title" required>
        <Input defaultValue="Avril 14th" />
      </FormField>
      <FormField layout="inset" label="Artist" required error="Artist is required">
        <Input invalid />
      </FormField>
      <FormField layout="inset" label="Album" hint="Pick a known release or type a new one">
        <AutocompleteInput value={album} onValueChange={setAlbum} suggest={suggestAlbums} />
      </FormField>
      <FormField layout="inset" label="Year">
        <Input defaultValue="2001" inputMode="numeric" />
      </FormField>
      <FormField layout="inset" label="Genre">
        <TagInput value={genres} onChange={setGenres} suggest={suggestGenres} />
      </FormField>
    </div>
  );
}
