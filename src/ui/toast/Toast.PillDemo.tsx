import { Button } from "../button";
import { setHostOptions, fireToast } from "./Toast.host";

const PILL = { placement: "top-center", mobilePlacement: "top-center", shape: "pill", limit: 3, offset: { top: "3rem" } } as const;

const TOKEN = "Unbroken".repeat(27) + "End1234";
const SENTENCE = "Your workspace backup could not be completed because of a conflict with the copy stored on the server, so nothing was changed on this device.";
function fireStress() {
  fireToast({ title: TOKEN, variant: "danger", duration: 6000 });
  fireToast({ title: SENTENCE, variant: "success", duration: 6000 });
  fireToast({ title: "", description: "Title-less pill with only a description.", duration: 6000 });
}

/** Pill shape under a top bar, with an unpausable 3 s timer and tap to dismiss. */
export function PillButtons() {
  const open = () =>
    setHostOptions({ ...PILL, pauseOnHover: false, pauseOnFocus: false, pauseOnWindowBlur: false, dismissOnTap: true });
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Button variant="secondary" onClick={() => { open(); fireToast({ title: "Saved to your library", variant: "success", duration: 3000 }); }}>
        Saved
      </Button>
      <Button variant="secondary" onClick={() => { open(); fireToast({ title: "Link copied", duration: 3000 }); }}>
        Link copied
      </Button>
      <Button variant="secondary" onClick={() => { open(); fireToast({ title: "Could not reach the server", variant: "danger", politeness: "assertive", duration: 3000 }); }}>
        Failed
      </Button>
      <Button variant="secondary" onClick={() => { open(); fireStress(); }}>
        Stress
      </Button>
    </div>
  );
}
