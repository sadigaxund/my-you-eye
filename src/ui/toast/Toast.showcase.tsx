import type { ShowcaseEntry } from "../../showcase/types";
import { useToast } from ".";
import { SharedToaster, setHostOptions, fireToast } from "./Toast.host";
import type { Placement } from "./Toast.host";
import { PillButtons } from "./Toast.PillDemo";
import { Button } from "../button";

function ToastDemo() {
  const { toast } = useToast();

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="secondary" onClick={() => toast({ title: "Hello", description: "This is a default toast." })}>
        Default toast
      </Button>
      <Button onClick={() => toast({ title: "Saved", description: "Changes saved successfully.", variant: "success" })}>
        Success toast
      </Button>
      <Button variant="danger" onClick={() => toast({ title: "Error", description: "Something went wrong.", variant: "danger" })}>
        Error toast
      </Button>
    </div>
  );
}

function ToastSolidToneDemo() {
  const { toast } = useToast();

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button
        variant="secondary"
        onClick={() => toast({ title: "Hello", description: "This is a default toast.", tone: "solid" })}
      >
        Default (solid)
      </Button>
      <Button onClick={() => toast({ title: "Saved", description: "Changes saved successfully.", variant: "success", tone: "solid" })}>
        Success (solid)
      </Button>
      <Button variant="danger" onClick={() => toast({ title: "Error", description: "Something went wrong.", variant: "danger", tone: "solid" })}>
        Error (solid)
      </Button>
    </div>
  );
}

function ToastCustomClassNameDemo() {
  const { toast } = useToast();

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            title: "Draft synced",
            description: "Your note was synced to all devices.",
            className: "border-dashed",
            classNames: { title: "font-mono", description: "italic", close: "opacity-100" },
          })
        }
      >
        Custom className toast
      </Button>
    </div>
  );
}

function PlacementButtons() {
  const show = (p: Placement) => {
    setHostOptions({ placement: p, mobilePlacement: "bottom-center" });
    fireToast({ title: p, description: "Placed via the Toaster placement prop." });
  };

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="secondary" onClick={() => show("top-left")}>Top left</Button>
      <Button variant="secondary" onClick={() => show("top-center")}>Top center</Button>
      <Button variant="secondary" onClick={() => show("top-right")}>Top right</Button>
      <Button variant="secondary" onClick={() => show("bottom-left")}>Bottom left</Button>
      <Button variant="secondary" onClick={() => show("bottom-center")}>Bottom center</Button>
      <Button variant="secondary" onClick={() => show("bottom-right")}>Bottom right</Button>
    </div>
  );
}

function LimitButtons() {
  const show = () => {
    setHostOptions({ placement: "bottom-right", mobilePlacement: "bottom-right", limit: 1 });
    fireToast({ title: "Synced", description: "Only the newest toast stays visible.", politeness: "polite", duration: 2000 });
  };

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="secondary" onClick={show}>
        Polite toast (limit 1, 2s)
      </Button>
    </div>
  );
}

function OffsetButtons() {
  const show = () => {
    setHostOptions({ placement: "bottom-center", mobilePlacement: "bottom-center", offset: { bottom: "4rem" } });
    fireToast({ title: "Above the bar", description: "Lifted 4rem by the offset prop.", closeLabel: "Dismiss" });
  };

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="secondary" onClick={show}>
        Bottom toast (offset 4rem)
      </Button>
    </div>
  );
}

function StressButtons() {
  const longToken = "Unbroken".repeat(27) + "End1234";
  const sentence = "This notification carries an unusually long explanation so the description slot has to wrap across several lines without pushing the close button out of the toast. ".repeat(1).slice(0, 200);
  const show = () => {
    setHostOptions({ placement: "bottom-right", mobilePlacement: "bottom-right" });
    fireToast({ title: longToken, description: longToken, variant: "danger" });
    fireToast({ title: "Your workspace backup could not be completed because of a conflict", description: sentence, variant: "success" });
    fireToast({ title: "", description: "Title-less toast with only a description." });
  };

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="secondary" onClick={show}>
        Fire stress toasts
      </Button>
    </div>
  );
}

const entry: ShowcaseEntry = {
  title: "Toast",
  group: "feedback",
  description: "A transient notification for success, danger, and default states, triggered imperatively via the useToast hook.",
  demos: [
    {
      name: "Placement",
      description: "Toaster placement moves the stack to any corner or edge centre; mobilePlacement overrides it below sm.",
      render: () => <PlacementButtons />,
    },
    {
      name: "Limit and duration",
      description: "Toaster limit keeps only the newest toasts; duration and politeness can be set per toast.",
      render: () => <LimitButtons />,
    },
    {
      name: "Offset",
      description: "offset lifts the stack clear of a fixed bottom bar; the safe-area inset is added automatically.",
      render: () => <OffsetButtons />,
    },
    {
      name: "Pill",
      description: "shape=\"pill\": text-sized, centred under a top bar; a 3s timer nothing pauses; tap dismisses. Stress: 220-char token and a long sentence.",
      render: () => <PillButtons />,
    },
    {
      name: "Stress",
      description: "Long unbroken tokens and sentences in title and description; toasts are capped at max-w-sm.",
      render: () => <StressButtons />,
    },
    {
      name: "Trigger toasts",
      description: "Default, success and danger toasts in the clean look, the opt-in solid tone, and className overrides.",
      // The Toaster's viewport is `position: fixed` — it belongs to the
      // viewport corner, not to this demo's card, so the card must not
      // become its containing block (see ShowcaseDemo.contain). Every
      // trigger lives inside this ONE Toaster on purpose: a demo card
      // creates its own stacking context, so a toast viewport mounted in an
      // earlier card would paint underneath every later card on the page.
      contain: false,
      render: () => (
        <SharedToaster>
          <div className="flex flex-col gap-4">
            <ToastDemo />
            <ToastSolidToneDemo />
            <ToastCustomClassNameDemo />
          </div>
        </SharedToaster>
      ),
    },
  ],
};
export default entry;
