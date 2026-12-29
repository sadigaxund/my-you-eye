// The page `scripts/check-placement.mjs` measures: every fixed-height control, knob and track.
// Served by the Vite dev server only; it is not part of the showcase or of any build.
// Each <Case> names a control; the script reads its box, hides its text or thumb, and compares pixels.
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import "../../src/styles/globals.css";
import {
  AutocompleteInput, Avatar, Badge, Button, Checkbox, ColorField, FieldTrigger, FindWidget, Input, InputGroup,
  Kbd, KeyValueEditor, LevelMeter, Meter, NumberStepper, Pagination, Progress, RadioGroup, RadioGroupItem, RangeSlider,
  SeekBar, SegmentedControl, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Slider, Stepper,
  StepperList, Switch, Tabs, TabsList, TabsTrigger, TagInput,
} from "../../src";
import { ComboboxSearch } from "../../src/ui/combobox/Combobox.Search";

const q = new URLSearchParams(location.search);
const html = document.documentElement;
html.style.fontSize = `${q.get("root") ?? 16}px`;
if (q.get("font")) html.dataset.font = q.get("font")!;
if (q.get("theme")) html.dataset.theme = q.get("theme")!;
if (q.has("dark")) html.classList.add("dark");

const noop = () => {};

interface CaseProps {
  name: string;
  /** text: capitals against the box middle. inset: capitals from the box top, compared within `group`.
   *  baseline: the text's bottom from the box top, compared within `group`.
   *  gaps: the knob's gaps in its box. centre: a mark in the middle. thumb: thumb ink at a track end.
   *  knob: thumb element against its box. ends: track ends against the column. */
  kind: "text" | "inset" | "baseline" | "gaps" | "centre" | "thumb" | "knob" | "ends";
  /** Selector of the measured box (default: the case's first element). */
  box?: string;
  /** Selector of the text holder, knob, mark or track inside the case (default: the box). */
  part?: string;
  /** Replacement text for short slots. */
  text?: string;
  group?: string;
  children: ReactNode;
}

function Case({ name, kind, box, part, text, group, children }: CaseProps) {
  return (
    <div data-case={name} data-kind={kind} data-box={box} data-part={part} data-text={text} data-group={group} className={kind === "thumb" ? "w-64 py-4" : "w-64 py-1"}>
      {children}
    </div>
  );
}

function Fixture() {
  return (
    <div className="flex flex-wrap items-start gap-x-6 p-4">
      <Case name="Input sm" kind="text" group="field"><Input size="sm" aria-label="a" /></Case>
      <Case name="Input md" kind="text" group="field"><Input aria-label="a" /></Case>
      <Case name="Input filled" kind="text"><Input variant="filled" aria-label="a" /></Case>
      <Case name="Input placeholder" kind="text"><Input data-placeholder aria-label="a" /></Case>
      <Case name="Input search" kind="text"><Input type="search" aria-label="a" /></Case>
      <Case name="Input number" kind="text" text="00000"><Input type="number" aria-label="a" /></Case>
      <Case name="Input h-12 bare" kind="text"><Input variant="bare" className="h-12" aria-label="a" /></Case>
      <Case name="Input h-7" kind="text"><Input size="sm" className="h-7" aria-label="a" /></Case>
      <Case name="Input rename h-6" kind="text"><Input size="sm" className="h-6 py-0" aria-label="a" /></Case>
      <Case name="Input with slots" kind="text" part="input"><Input aria-label="a" leading={<span>$</span>} trailing={<span>px</span>} /></Case>
      <Case name="Slot baseline: field" kind="baseline" box="input" group="slots"><Input aria-label="a" leading={<span>$</span>} /></Case>
      <Case name="Slot baseline: slot" kind="baseline" box="input" part="span > span > span" group="slots"><Input aria-label="a" leading={<span>$</span>} /></Case>
      <Case name="Addon baseline: field" kind="baseline" box="[role=group]" part="input" group="addon"><InputGroup leading="https://"><Input variant="bare" aria-label="a" /></InputGroup></Case>
      <Case name="Addon baseline: addon" kind="baseline" box="[role=group]" part="[data-addon]" group="addon"><InputGroup leading="https://"><Input variant="bare" aria-label="a" /></InputGroup></Case>
      <Case name="InputGroup sm" kind="text" part="input"><InputGroup size="sm" leading="https://"><Input variant="bare" size="sm" aria-label="a" /></InputGroup></Case>
      <Case name="InputGroup md" kind="text" part="input"><InputGroup leading="https://"><Input variant="bare" aria-label="a" /></InputGroup></Case>
      <Case name="Inset Input sm" kind="inset" part="input" group="inset sm"><Input size="sm" label="Title" /></Case>
      <Case name="Inset Input md" kind="inset" part="input" group="inset md"><Input label="Title" /></Case>
      <Case name="Inset TagInput sm" kind="inset" part="input" group="inset sm"><TagInput size="sm" label="Tags" value={[]} onChange={noop} placeholder="HHHHH" /></Case>
      <Case name="Inset TagInput md" kind="inset" part="input" group="inset md"><TagInput label="Tags" value={[]} onChange={noop} placeholder="HHHHH" /></Case>
      <Case name="Inset Autocomplete md" kind="inset" part="input" group="inset md"><AutocompleteInput label="Artist" value="HHHHH" onValueChange={noop} /></Case>
      <Case name="TagInput sm" kind="text" box=".rounded-ui" part="input"><TagInput size="sm" value={[]} onChange={noop} placeholder="HHHHH" aria-label="a" /></Case>
      <Case name="TagInput md" kind="text" box=".rounded-ui" part="input"><TagInput value={[]} onChange={noop} placeholder="HHHHH" aria-label="a" /></Case>
      <Case name="Autocomplete md" kind="text" box="input" part="input"><AutocompleteInput value="HHHHH" onValueChange={noop} aria-label="a" /></Case>
      <Case name="ColorField hex" kind="text" box="input[type=text], input:not([type])" part="input:not([type=color])"><ColorField value="#336699" onChange={noop} /></Case>
      <Case name="KeyValueEditor" kind="text" box="input" part="input"><KeyValueEditor rows={[{ name: "Name", value: "Value" }]} onChange={noop} /></Case>
      <Case name="FindWidget" kind="text" box="input" part="input"><div className="relative h-12"><FindWidget query="" onQueryChange={noop} options={{}} onClose={noop} /></div></Case>
      <Case name="Combobox search bare" kind="text" box="input" part="input"><ComboboxSearch aria-label="a" /></Case>
      <Case name="Combobox search boxed" kind="text" box="input" part="input"><ComboboxSearch searchVariant="boxed" aria-label="a" /></Case>
      <Case name="Select sm" kind="text" box="button"><Select value="a"><SelectTrigger size="sm"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="a">Alpha</SelectItem></SelectContent></Select></Case>
      <Case name="Select md" kind="text" box="button"><Select value="a"><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="a">Alpha</SelectItem></SelectContent></Select></Case>
      <Case name="Select placeholder" kind="text" box="button"><Select><SelectTrigger><SelectValue placeholder="Pick" /></SelectTrigger><SelectContent><SelectItem value="a">Alpha</SelectItem></SelectContent></Select></Case>
      <Case name="FieldTrigger" kind="text" box="button"><FieldTrigger value="Alpha" /></Case>
      <Case name="Button compact" kind="text" group="button"><Button size="compact">Save</Button></Case>
      <Case name="Button sm" kind="text" group="button"><Button size="sm">Save</Button></Case>
      <Case name="Button row" kind="text" group="button"><Button size="row">Save</Button></Case>
      <Case name="Button md" kind="text" group="button"><Button>Save</Button></Case>
      <Case name="Button lg" kind="text" group="button"><Button size="lg">Save</Button></Case>
      <Case name="Segmented xs" kind="text" box="label" part="label"><SegmentedControl size="xs" options={[{ value: "a", label: "One" }]} value="a" /></Case>
      <Case name="Segmented sm" kind="text" box="label" part="label"><SegmentedControl size="sm" options={[{ value: "a", label: "One" }]} value="a" /></Case>
      <Case name="Segmented md" kind="text" box="label" part="label"><SegmentedControl options={[{ value: "a", label: "One" }]} value="a" /></Case>
      <Case name="Segmented lg" kind="text" box="label" part="label"><SegmentedControl size="lg" options={[{ value: "a", label: "One" }]} value="a" /></Case>
      <Case name="Tabs underline" kind="text" box="[role=tab]"><Tabs defaultValue="a"><TabsList><TabsTrigger value="a">One</TabsTrigger></TabsList></Tabs></Case>
      <Case name="Tabs pills" kind="text" box="[role=tab]"><Tabs defaultValue="a" variant="pills"><TabsList><TabsTrigger value="a">One</TabsTrigger></TabsList></Tabs></Case>
      <Case name="Tabs filing" kind="text" box="[role=tab]"><Tabs defaultValue="a" variant="filing"><TabsList><TabsTrigger value="a">One</TabsTrigger></TabsList></Tabs></Case>
      <Case name="Pagination word" kind="text" box="button"><Pagination currentPage={2} totalPages={3} onPageChange={noop} /></Case>
      <Case name="Pagination number" kind="text" box="button:nth-of-type(2)" text="0"><Pagination currentPage={1} totalPages={3} onPageChange={noop} /></Case>
      <Case name="Stepper marker" kind="text" box="ol button span.rounded-full" text="0"><Stepper steps={[{ id: "a", label: "First" }, { id: "b", label: "Next" }]} current="a" onCurrentChange={noop}><StepperList /></Stepper></Case>
      <Case name="Kbd" kind="text" box="kbd" text="H"><Kbd>K</Kbd></Case>
      <Case name="Badge sm" kind="text"><Badge size="sm">Viewer</Badge></Case>
      <Case name="Badge md" kind="text"><Badge>Viewer</Badge></Case>
      <Case name="Badge control" kind="text"><Badge size="control">Viewer</Badge></Case>
      <Case name="Badge count" kind="text" text="0"><Badge size="count">8</Badge></Case>
      <Case name="Avatar sm" kind="text" text="HH"><Avatar size="sm" fallback="AB" /></Case>
      <Case name="Avatar md" kind="text" text="HH"><Avatar fallback="AB" /></Case>
      <Case name="Avatar lg" kind="text" text="HH"><Avatar size="lg" fallback="AB" /></Case>

      <Case name="NumberStepper sm" kind="text" box="[role=spinbutton]" text="00"><NumberStepper label="a" defaultValue={25} /></Case>
      <Case name="NumberStepper md" kind="text" box="[role=spinbutton]" text="00"><NumberStepper size="md" label="a" defaultValue={25} /></Case>
      <Case name="NumberStepper sm icon" kind="centre" box="button" part="svg"><NumberStepper label="a" defaultValue={25} /></Case>
      <Case name="NumberStepper md icon" kind="centre" box="button" part="svg"><NumberStepper size="md" label="a" defaultValue={25} /></Case>
      <Case name="Switch sm off" kind="gaps" part="button > span"><Switch size="sm" aria-label="a" /></Case>
      <Case name="Switch sm on" kind="gaps" part="button > span"><Switch size="sm" checked aria-label="a" /></Case>
      <Case name="Switch md off" kind="gaps" part="button > span"><Switch aria-label="a" /></Case>
      <Case name="Switch md on" kind="gaps" part="button > span"><Switch checked aria-label="a" /></Case>
      <Case name="Checkbox sm" kind="centre" part="svg"><Checkbox size="sm" checked aria-label="a" /></Case>
      <Case name="Checkbox md" kind="centre" part="svg"><Checkbox checked aria-label="a" /></Case>
      <Case name="RadioGroup" kind="centre" box="[role=radio]" part="[role=radio] span span"><RadioGroup value="a"><RadioGroupItem value="a" aria-label="a" /></RadioGroup></Case>
      <Case name="Slider sm start" kind="thumb" box="input"><Slider size="sm" value={0} aria-label="a" /></Case>
      <Case name="Slider md start" kind="thumb" box="input"><Slider value={0} aria-label="a" /></Case>
      <Case name="Slider md end" kind="thumb" box="input"><Slider value={100} aria-label="a" /></Case>
      <Case name="RangeSlider sm knobs" kind="knob" box="[role=group] > div > div:first-child" part="[data-thumb]"><RangeSlider size="sm" min={0} max={100} value={[0, 100]} onValueChange={noop} /></Case>
      <Case name="RangeSlider md knobs" kind="knob" box="[role=group] > div > div:first-child" part="[data-thumb]"><RangeSlider min={0} max={100} value={[0, 100]} onValueChange={noop} /></Case>
      <Case name="SeekBar sm knob 0" kind="knob" box="[role=group] > div > div:first-child" part="[data-marker-handle]"><SeekBar size="sm" value={0} /></Case>
      <Case name="SeekBar sm knob 100" kind="knob" box="[role=group] > div > div:first-child" part="[data-marker-handle]"><SeekBar size="sm" value={100} /></Case>
      <Case name="SeekBar md knob 0" kind="knob" box="[role=group] > div > div:first-child" part="[data-marker-handle]"><SeekBar value={0} /></Case>
      <Case name="SeekBar md knob 100" kind="knob" box="[role=group] > div > div:first-child" part="[data-marker-handle]"><SeekBar value={100} /></Case>
      <Case name="SeekBar sm ends" kind="ends" part="[role=group] > div > div:first-child"><SeekBar size="sm" value={40} /></Case>
      <Case name="SeekBar md ends" kind="ends" part="[role=group] > div > div:first-child"><SeekBar value={40} /></Case>
      <Case name="RangeSlider sm ends" kind="ends" part="[role=group] > div > div:first-child"><RangeSlider size="sm" min={0} max={100} value={[20, 60]} onValueChange={noop} /></Case>
      <Case name="RangeSlider md ends" kind="ends" part="[role=group] > div > div:first-child"><RangeSlider min={0} max={100} value={[20, 60]} onValueChange={noop} /></Case>
      <Case name="Slider ends" kind="ends" part="input"><Slider value={40} aria-label="a" /></Case>
      <Case name="Progress ends" kind="ends" part="[role=progressbar]"><Progress value={40} /></Case>
      <Case name="Meter ends" kind="ends" part="[role=meter]"><Meter items={[{ label: "Used", value: 4 }]} max={10} label="Disk" /></Case>
      <Case name="LevelMeter ends" kind="ends" part="[aria-hidden]"><LevelMeter /></Case>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
