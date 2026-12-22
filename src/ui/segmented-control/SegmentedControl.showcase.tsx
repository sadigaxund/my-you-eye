import { useState } from "react";
import type { ShowcaseEntry } from "../../showcase/types";
import { SegmentedControl } from ".";
import { TooltipProvider } from "../tooltip";

const modes = [
  { value: "rendered", label: "Rendered" },
  { value: "source", label: "Source" },
  { value: "diff", label: "Diff" },
] as const;

const layouts = [
  {
    value: "unified",
    label: "Unified",
    icon: (
      <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M2 4h10M2 7h10M2 10h6" />
      </svg>
    ),
  },
  {
    value: "split",
    label: "Split",
    icon: (
      <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M2 3h4v8H2zM8 3h4v8H8z" />
      </svg>
    ),
  },
] as const;

const PlusIcon = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 3v10M3 8h10" />
  </svg>
);

const months = [
  { value: "jan", label: "January" }, { value: "feb", label: "February" }, { value: "mar", label: "March" },
  { value: "apr", label: "April" }, { value: "may", label: "May" }, { value: "jun", label: "June" },
  { value: "jul", label: "July" }, { value: "aug", label: "August" }, { value: "sep", label: "September" },
  { value: "oct", label: "October" }, { value: "nov", label: "November" }, { value: "dec", label: "December" },
] as const;

function ScrollableDemo() {
  const [month, setMonth] = useState<(typeof months)[number]["value"]>("jul");
  return (
    <div className="flex w-80 flex-col gap-3">
      <SegmentedControl scrollable options={months} value={month} onValueChange={setMonth} aria-label="Month" />
      <SegmentedControl scrollable size="md" options={months.slice(0, 2)} value={month} onValueChange={setMonth} aria-label="Two options, no overflow" />
      <SegmentedControl scrollable fade={false} options={months} value={month} onValueChange={setMonth} aria-label="Month, no fade" />
      <p className="text-xs text-muted">Month: {month}</p>
    </div>
  );
}

function ControlledDemo() {
  const [mode, setMode] = useState<(typeof modes)[number]["value"]>("source");
  return (
    <div className="flex flex-col items-center gap-3">
      <SegmentedControl options={modes} value={mode} onValueChange={setMode} aria-label="Editor mode" />
      <p className="text-xs text-muted">Mode: {mode}</p>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "SegmentedControl",
  group: "inputs",
  description:
    "A single-choice segmented toggle built on native radios — a form control, not navigation. Use it instead of Tabs when the choice sets a value rather than switching panels.",
  demos: [
    {
      name: "Sizes",
      render: () => (
        <div className="flex flex-col items-center gap-3">
          <SegmentedControl options={modes} value="diff" size="xs" aria-label="Editor mode" />
          <SegmentedControl options={modes} value="diff" size="sm" aria-label="Editor mode" />
          <SegmentedControl options={modes} value="diff" size="md" aria-label="Editor mode" />
          <SegmentedControl options={modes} value="diff" size="lg" aria-label="Editor mode" />
        </div>
      ),
    },
    {
      name: "Disabled segment",
      description:
        "Per-segment disabled is real: a disabled option stays visible, drops to 40% opacity, and is skipped by arrow keys.",
      render: () => (
        <div className="flex justify-center">
          <SegmentedControl
            options={[...modes.slice(0, 1), { ...modes[1], disabled: true }, modes[2]]}
            value="rendered"
            aria-label="Editor mode with unavailable option"
          />
        </div>
      ),
    },
    {
      name: "Icon only",
      description:
        "Labels move into tooltips; wrap in TooltipProvider as with any Tooltip usage.",
      render: () => (
        <TooltipProvider>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <SegmentedControl options={layouts} value="unified" iconOnly size="xs" aria-label="Diff layout, xs" />
            <SegmentedControl options={layouts} value="unified" iconOnly size="sm" aria-label="Diff layout, sm" />
            <SegmentedControl options={layouts} value="unified" iconOnly size="md" aria-label="Diff layout, md" />
            <SegmentedControl options={layouts} value="unified" iconOnly size="lg" aria-label="Diff layout, lg" />
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Icon option",
      description: "iconOnly on one option: a square icon among text labels, named and tooltipped.",
      render: () => (
        <TooltipProvider>
          <div className="flex flex-col items-center gap-3">
            <SegmentedControl options={[{ value: "recent", label: "Recent" }, { value: "starred", label: "Starred" }, { value: "pick", label: "Choose custom tags", icon: PlusIcon, iconOnly: true }]} value="recent" aria-label="Tag filter" />
            <SegmentedControl fullWidth className="w-80" size="md" options={[{ value: "recent", label: "Recent" }, { value: "starred", label: "Starred" }, { value: "pick", label: "Choose custom tags", icon: PlusIcon, iconOnly: true }]} value="starred" aria-label="Tag filter, full width" />
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Full width",
      description: "fullWidth spans the container with equal, centred segments, like the inputs in a form column.",
      render: () => (
        <TooltipProvider>
          <div className="mx-auto flex w-96 flex-col gap-3">
            <SegmentedControl fullWidth options={[{ value: "off", label: "Off" }, { value: "quiet", label: "Quiet" }, { value: "normal", label: "Normal" }, { value: "loud", label: "Loud" }]} value="normal" aria-label="Volume preset" />
            <SegmentedControl fullWidth size="lg" options={[{ value: "room", label: "Room" }, { value: "plate", label: "Plate" }, { value: "hall", label: "Hall" }]} value="plate" aria-label="Reverb type" />
            <SegmentedControl fullWidth iconOnly size="md" options={layouts} value="split" aria-label="Diff layout, full width" />
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Narrow container",
      description: "In a 200px column the border still encloses every segment: labels truncate, or the group scrolls.",
      render: () => (
        <div className="mx-auto flex w-50 flex-col gap-3">
          <SegmentedControl options={[{ value: "local", label: "This computer" }, { value: "server", label: "Media server" }]} value="local" aria-label="Library location" />
          <SegmentedControl options={[{ value: "xs", label: "Tiny" }, { value: "sm", label: "Small" }, { value: "md", label: "Medium" }, { value: "lg", label: "Large" }, { value: "xl", label: "Huge" }]} value="xl" aria-label="Text size" />
          <SegmentedControl scrollable options={[{ value: "xs", label: "Tiny" }, { value: "sm", label: "Small" }, { value: "md", label: "Medium" }, { value: "lg", label: "Large" }, { value: "xl", label: "Huge" }]} value="xl" aria-label="Text size, scrollable" />
        </div>
      ),
    },
    {
      name: "Full width, tight",
      description: "Five short options in an 18rem control: cells give up padding before any label is cut.",
      render: () => (
        <div className="mx-auto w-72 max-w-full">
          <SegmentedControl fullWidth options={[{ value: "auto", label: "Auto" }, { value: "100", label: "100%" }, { value: "125", label: "125%" }, { value: "150", label: "150%" }, { value: "200", label: "200%" }]} value="100" aria-label="Text size" />
        </div>
      ),
    },
    {
      name: "Stress",
      description: "Long labels scroll (scrollable) or truncate (segmentMaxWidth); empty list; icon-only stays square.",
      render: () => (
        <TooltipProvider>
          <div className="mx-auto flex w-80 flex-col items-center gap-3">
            <SegmentedControl scrollable size="lg" options={[{ value: "a", label: "A-very-long-realistic-segment-label-for-the-stress-demo" }, { value: "b", label: "A".repeat(220) }]} value="a" aria-label="Long labels" />
            <SegmentedControl segmentMaxWidth="5.5rem" options={[{ value: "a", label: "A-very-long-realistic-segment-label-for-the-stress-demo" }, { value: "b", label: "Short" }, { value: "c", label: "A".repeat(220) }]} value="a" aria-label="Capped labels" />
            <SegmentedControl options={[]} value={undefined} aria-label="No options" />
            <SegmentedControl fullWidth options={[{ value: "a", label: "A-very-long-realistic-segment-label-for-the-stress-demo" }, { value: "b", label: "A".repeat(220) }, { value: "c", label: "Short" }]} value="a" aria-label="Full width long labels" />
            <SegmentedControl fullWidth scrollable options={[{ value: "a", label: "A-very-long-realistic-segment-label" }, { value: "b", label: "Another long one" }, { value: "c", label: "Short" }]} value="a" aria-label="Full width scrollable" />
            <SegmentedControl iconOnly size="lg" options={layouts} value="split" aria-label="Icon only, lg" />
            <SegmentedControl options={[{ value: "a", label: "A".repeat(220) }, { value: "b", label: "Choose custom tags", icon: PlusIcon, iconOnly: true }]} value="a" aria-label="Long label beside an icon option" />
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Controlled",
      render: () => <ControlledDemo />,
    },
    {
      name: "Scrollable",
      description: "scrollable keeps 12 options in a w-80 box: sideways scroll, edge fade follows position, active segment kept in view.",
      render: () => <div className="flex justify-center"><ScrollableDemo /></div>,
    },
  ],
};
export default entry;
