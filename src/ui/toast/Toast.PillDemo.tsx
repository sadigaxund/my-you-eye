import { Button } from "../button";
import { setHostOptions, fireToast } from "./Toast.host";

const PILL = { placement: "top-center", mobilePlacement: "top-center", shape: "pill", limit: 3, offset: { top: "3rem" } } as const;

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
    </div>
  );
}
