import type { ShowcaseEntry } from "../../showcase/types";
import { Badge } from "../badge";
import { Button } from "../button";
import { Switch } from "../switch";
import { TooltipProvider } from "../tooltip";
import { Tabs, TabsList, TabsTrigger, TabsContent } from ".";

const PlusIcon = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 3v10M3 8h10" />
  </svg>
);

const entry: ShowcaseEntry = {
  title: "Tabs",
  group: "navigation",
  demos: [
    {
      name: "Underline",
      render: () => (
<div className="flex justify-center">
        <Tabs defaultValue="tab1">
          <TabsList variant="underline">
            <TabsTrigger variant="underline" value="tab1">Account</TabsTrigger>
            <TabsTrigger variant="underline" value="tab2">Settings</TabsTrigger>
            <TabsTrigger variant="underline" value="tab3">Billing</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1"><p className="text-sm text-muted pt-2">Account settings here.</p></TabsContent>
          <TabsContent value="tab2"><p className="text-sm text-muted pt-2">Preferences here.</p></TabsContent>
          <TabsContent value="tab3"><p className="text-sm text-muted pt-2">Billing info here.</p></TabsContent>
        </Tabs>
      </div>
),
    },
    {
      name: "Sliding underline",
      description: "indicator=\"slide\": one underline glides between tabs; moves instantly under reduced motion.",
      render: () => (
        <div className="flex justify-center">
          <Tabs defaultValue="tab1">
            <TabsList variant="underline" indicator="slide">
              <TabsTrigger value="tab1">Account</TabsTrigger>
              <TabsTrigger value="tab2">Settings</TabsTrigger>
              <TabsTrigger value="tab3">Billing information</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      ),
    },
    {
      name: "Pills",
      render: () => (
<div className="flex justify-center">
        <Tabs defaultValue="tab1">
          <TabsList variant="pills">
            <TabsTrigger variant="pills" value="tab1">Profile</TabsTrigger>
            <TabsTrigger variant="pills" value="tab2">Security</TabsTrigger>
            <TabsTrigger variant="pills" value="tab3">Notifications</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1"><p className="text-sm text-muted pt-2">Profile info here.</p></TabsContent>
          <TabsContent value="tab2"><p className="text-sm text-muted pt-2">Security settings here.</p></TabsContent>
          <TabsContent value="tab3"><p className="text-sm text-muted pt-2">Notification preferences here.</p></TabsContent>
        </Tabs>
      </div>
),
    },
    {
      name: "Filing",
      render: () => (
        <Tabs defaultValue="tab2" variant="filing">
          <TabsList>
            <TabsTrigger value="tab1">Account</TabsTrigger>
            <TabsTrigger value="tab2">Billing</TabsTrigger>
            <TabsTrigger value="tab3">Notifications</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1"><p className="text-sm text-muted">Account settings here.</p></TabsContent>
          <TabsContent value="tab2"><p className="text-sm text-muted">Billing settings — active tab merges seamlessly into this panel.</p></TabsContent>
          <TabsContent value="tab3"><p className="text-sm text-muted">Notification preferences here.</p></TabsContent>
        </Tabs>
      ),
    },
    {
      name: "Panel join",
      description: "The active filing tab joins the panel with no gap or nick, first, middle or last; a full-width list squares the panel's corner.",
      render: () => (
        <div className="mx-auto flex w-96 max-w-full flex-col gap-6">
          <Tabs defaultValue="a" variant="filing">
            <TabsList>
              <TabsTrigger value="a">Mix</TabsTrigger>
              <TabsTrigger value="b">Master</TabsTrigger>
              <TabsTrigger value="c">Notes</TabsTrigger>
            </TabsList>
            <TabsContent value="a"><p className="text-sm text-muted">First tab active.</p></TabsContent>
          </Tabs>
          <Tabs defaultValue="b" variant="filing">
            <TabsList>
              <TabsTrigger value="a">Mix</TabsTrigger>
              <TabsTrigger value="b">Master</TabsTrigger>
              <TabsTrigger value="c">Notes</TabsTrigger>
            </TabsList>
            <TabsContent value="b"><p className="text-sm text-muted">Middle tab active.</p></TabsContent>
          </Tabs>
          <Tabs defaultValue="c" variant="filing">
            <TabsList>
              <TabsTrigger value="a">Mix</TabsTrigger>
              <TabsTrigger value="b">Master</TabsTrigger>
              <TabsTrigger value="c" trailing={<Badge size="sm" variant="warning" tone="soft">2</Badge>}>Notes</TabsTrigger>
            </TabsList>
            <TabsContent value="c"><p className="text-sm text-muted">Last tab active, with a trailing slot.</p></TabsContent>
          </Tabs>
          <Tabs defaultValue="c" variant="filing">
            <TabsList fullWidth>
              <TabsTrigger value="a">Mix</TabsTrigger>
              <TabsTrigger value="b">Master</TabsTrigger>
              <TabsTrigger value="c">Notes</TabsTrigger>
            </TabsList>
            <TabsContent value="c"><p className="text-sm text-muted">Full width, last tab active.</p></TabsContent>
          </Tabs>
        </div>
      ),
    },
    {
      name: "Trailing slot",
      description: "A sibling after the label: a count, an unsaved mark, a toggle or a close button, never nested in the trigger.",
      render: () => (
        <div className="flex flex-col items-center gap-6">
          <Tabs defaultValue="eq">
            <TabsList variant="underline">
              <TabsTrigger value="eq" trailing={<Switch size="sm" defaultChecked aria-label="Equalizer on" />}>Equalizer</TabsTrigger>
              <TabsTrigger value="comp" trailing={<Switch size="sm" aria-label="Compressor on" />}>Compressor</TabsTrigger>
              <TabsTrigger value="reverb">Reverb</TabsTrigger>
            </TabsList>
            <TabsContent value="eq"><p className="pt-2 text-sm text-muted">Equalizer settings.</p></TabsContent>
            <TabsContent value="comp"><p className="pt-2 text-sm text-muted">Compressor settings.</p></TabsContent>
            <TabsContent value="reverb"><p className="pt-2 text-sm text-muted">Reverb settings.</p></TabsContent>
          </Tabs>
          <Tabs defaultValue="a">
            <TabsList variant="pills">
              <TabsTrigger value="a" trailing={<Badge size="sm" variant="primary" tone="soft">3</Badge>}>Inbox</TabsTrigger>
              <TabsTrigger value="b" trailing={<Button variant="ghost" size="icon-xs" aria-label="Close Drafts"><svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M1 1l6 6M7 1l-6 6" /></svg></Button>}>Drafts</TabsTrigger>
              <TabsTrigger value="c">Sent</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="a" variant="filing">
            <TabsList>
              <TabsTrigger value="a" trailing={<Badge size="sm" variant="warning" tone="soft">Unsaved</Badge>}>mix.json</TabsTrigger>
              <TabsTrigger value="b" trailing={<Button variant="ghost" size="icon-xs" aria-label="Close notes.md"><svg viewBox="0 0 8 8" aria-hidden="true" className="size-2 fill-none stroke-current" strokeWidth="1.5" strokeLinecap="round"><path d="M1 1l6 6M7 1l-6 6" /></svg></Button>}>notes.md</TabsTrigger>
            </TabsList>
            <TabsContent value="a"><p className="text-sm text-muted">File contents.</p></TabsContent>
            <TabsContent value="b"><p className="text-sm text-muted">Notes.</p></TabsContent>
          </Tabs>
        </div>
      ),
    },
    {
      name: "Full width",
      description: "fullWidth: equal tabs that fill the list; label and trailing mark are centred together. Never narrower than a tab's natural width.",
      render: () => (
        <div className="flex flex-col items-center gap-6">
          <div className="w-125">
          <Tabs defaultValue="eq">
            <TabsList fullWidth>
              <TabsTrigger value="eq" trailing={<Switch size="sm" defaultChecked aria-label="EQ on" />}>EQ</TabsTrigger>
              <TabsTrigger value="gate" trailing={<Switch size="sm" aria-label="Gate on" />}>Gate</TabsTrigger>
              <TabsTrigger value="mod" trailing={<Badge size="sm" variant="primary" tone="soft">3</Badge>}>Mod</TabsTrigger>
              <TabsTrigger value="verb">Verb</TabsTrigger>
              <TabsTrigger value="delay">Delay</TabsTrigger>
            </TabsList>
          </Tabs>
          </div>
          <div className="w-125">
          <Tabs defaultValue="eq" variant="pills">
            <TabsList fullWidth>
              <TabsTrigger value="eq" trailing={<Switch size="sm" defaultChecked aria-label="EQ on" />}>EQ</TabsTrigger>
              <TabsTrigger value="gate" trailing={<Switch size="sm" aria-label="Gate on" />}>Gate</TabsTrigger>
              <TabsTrigger value="mod" trailing={<Badge size="sm" variant="primary" tone="soft">3</Badge>}>Mod</TabsTrigger>
              <TabsTrigger value="verb">Verb</TabsTrigger>
              <TabsTrigger value="delay">Delay</TabsTrigger>
            </TabsList>
          </Tabs>
          </div>
          <div className="w-125">
          <Tabs defaultValue="eq" variant="filing">
            <TabsList fullWidth>
              <TabsTrigger value="eq" trailing={<Switch size="sm" defaultChecked aria-label="EQ on" />}>EQ</TabsTrigger>
              <TabsTrigger value="gate" trailing={<Switch size="sm" aria-label="Gate on" />}>Gate</TabsTrigger>
              <TabsTrigger value="mod" trailing={<Badge size="sm" variant="primary" tone="soft">3</Badge>}>Mod</TabsTrigger>
              <TabsTrigger value="verb">Verb</TabsTrigger>
              <TabsTrigger value="delay">Delay</TabsTrigger>
            </TabsList>
          </Tabs>
          </div>
          <div className="w-70">
          <Tabs defaultValue="eq">
            <TabsList fullWidth scrollable>
              <TabsTrigger value="eq" trailing={<Switch size="sm" defaultChecked aria-label="EQ on" />}>EQ</TabsTrigger>
              <TabsTrigger value="gate" trailing={<Switch size="sm" aria-label="Gate on" />}>Gate</TabsTrigger>
              <TabsTrigger value="mod" trailing={<Badge size="sm" variant="primary" tone="soft">3</Badge>}>Mod</TabsTrigger>
              <TabsTrigger value="verb">Verb</TabsTrigger>
              <TabsTrigger value="delay">Delay</TabsTrigger>
            </TabsList>
          </Tabs>
          </div>
        </div>
      ),
    },
    {
      name: "Scrollable",
      description: "More tabs than fit: scrolls sideways only; edge fade follows the scroll position; underline stays visible.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-6">
          <Tabs defaultValue="t3">
            <TabsList variant="underline" scrollable>
              <TabsTrigger value="t1">Overview</TabsTrigger>
              <TabsTrigger value="t2">Equalizer</TabsTrigger>
              <TabsTrigger value="t3">Compressor</TabsTrigger>
              <TabsTrigger value="t4">Reverb</TabsTrigger>
              <TabsTrigger value="t5">Delay</TabsTrigger>
              <TabsTrigger value="t6">Master</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="t2">
            <TabsList variant="pills" scrollable>
              <TabsTrigger value="t1">Overview</TabsTrigger>
              <TabsTrigger value="t2">Equalizer</TabsTrigger>
              <TabsTrigger value="t3">Compressor</TabsTrigger>
              <TabsTrigger value="t4">Reverb</TabsTrigger>
              <TabsTrigger value="t5">Delay</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="t4" variant="filing">
            <TabsList scrollable>
              <TabsTrigger value="t1">Overview</TabsTrigger>
              <TabsTrigger value="t2">Equalizer</TabsTrigger>
              <TabsTrigger value="t3">Compressor</TabsTrigger>
              <TabsTrigger value="t4">Reverb</TabsTrigger>
              <TabsTrigger value="t5">Delay</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      ),
    },
    {
      name: "Icon tab",
      description: "iconOnly on one tab: a square icon among text tabs, named and tooltipped.",
      render: () => (
        <TooltipProvider>
          <div className="flex flex-col items-center gap-4">
            <Tabs defaultValue="recent">
              <TabsList indicator="slide">
                <TabsTrigger value="recent">Recent</TabsTrigger>
                <TabsTrigger value="starred">Starred</TabsTrigger>
                <TabsTrigger value="add" icon={PlusIcon} iconOnly>Add view</TabsTrigger>
              </TabsList>
            </Tabs>
            <Tabs defaultValue="recent" variant="pills">
              <TabsList>
                <TabsTrigger value="recent" icon={PlusIcon}>New</TabsTrigger>
                <TabsTrigger value="add" icon={PlusIcon} iconOnly>Add view</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </TooltipProvider>
      ),
    },
    {
      name: "Abbreviated labels",
      description: "triggerMaxWidth (or labelMaxWidth per tab) truncates long labels; full text on hover, trailing slot stays visible.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-6">
          <Tabs defaultValue="a">
            <TabsList variant="underline" scrollable triggerMaxWidth="7rem">
              <TabsTrigger value="a">Quarterly revenue forecast by region</TabsTrigger>
              <TabsTrigger value="b">Overview</TabsTrigger>
              <TabsTrigger value="c" labelMaxWidth="10rem">Customer retention cohorts</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="a">
            <TabsList variant="pills" scrollable triggerMaxWidth="6rem">
              <TabsTrigger value="a" trailing={<Badge size="sm" variant="primary" tone="soft">12</Badge>}>Unresolved review comments</TabsTrigger>
              <TabsTrigger value="b">Sent</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="a" variant="filing">
            <TabsList scrollable triggerMaxWidth="8rem">
              <TabsTrigger value="a" trailing={<Badge size="sm" variant="warning" tone="soft">Unsaved</Badge>}>quarterly-revenue-forecast-final-v2.json</TabsTrigger>
              <TabsTrigger value="b">notes.md</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      ),
    },
    {
      name: "Stress",
      description: "A 220-character label, a long label with a trailing toggle and an empty list inside a w-80 box, scrolling and abbreviated.",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-6">
          <Tabs defaultValue="a">
            <TabsList scrollable>
              <TabsTrigger value="a" trailing={<Switch size="sm" aria-label="Enabled" />}>A very long realistic tab label for the stress demo</TabsTrigger>
              <TabsTrigger value="b">AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="a" className="self-center">
            <TabsList triggerMaxWidth="5.5rem">
              <TabsTrigger value="a" trailing={<Switch size="sm" aria-label="Enabled" />}>A very long realistic tab label for the stress demo</TabsTrigger>
              <TabsTrigger value="b">AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs defaultValue="a">
            <TabsList scrollable indicator="slide">
              <TabsTrigger value="a">A very long realistic tab label for the stress demo</TabsTrigger>
              <TabsTrigger value="b">Short</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs>
            <TabsList scrollable aria-label="No tabs" />
          </Tabs>
          <Tabs defaultValue="a">
            <TabsList fullWidth scrollable>
              <TabsTrigger value="a" trailing={<Switch size="sm" aria-label="Enabled" />}>A very long realistic tab label for the stress demo</TabsTrigger>
              <TabsTrigger value="b">AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA</TabsTrigger>
            </TabsList>
          </Tabs>
          <Tabs>
            <TabsList fullWidth aria-label="No tabs" />
          </Tabs>
          <TooltipProvider>
            <Tabs defaultValue="a">
              <TabsList scrollable>
                <TabsTrigger value="a">A very long realistic tab label for the stress demo</TabsTrigger>
                <TabsTrigger value="b" icon={PlusIcon} iconOnly>Add view</TabsTrigger>
              </TabsList>
            </Tabs>
          </TooltipProvider>
        </div>
      ),
    },
  ],
};
export default entry;
