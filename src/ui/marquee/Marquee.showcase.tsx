import type { ShowcaseEntry } from "../../showcase/types";
import { Link } from "../link";
import { Marquee } from ".";

const LONG_TITLE =
  "Symphony No. 5 in C minor, Op. 67 (Ludwig van Beethoven) - I. Allegro con brio, recorded live at the Konzerthaus Berlin with the full orchestra and a very patient audience";
const LONG = "x".repeat(220);

const entry: ShowcaseEntry = {
  title: "Marquee",
  group: "display",
  description: "One-line text that scrolls (back and forth, or looping) only when clipped; still it shows an ellipsis.",
  demos: [
    {
      name: "Fits",
      description: "No overflow, so no motion, no focus stop.",
      render: () => (
        <div className="mx-auto w-64 text-sm">
          <Marquee>Midnight City</Marquee>
        </div>
      ),
    },
    {
      name: "Clipped",
      description: "Scrolls to the end, rests at both ends, and pauses on hover or focus.",
      render: () => (
        <div className="mx-auto w-56 text-sm">
          <Marquee>{LONG_TITLE}</Marquee>
        </div>
      ),
    },
    {
      name: "Speed",
      render: () => (
        <div className="mx-auto flex w-56 flex-col gap-2 text-sm">
          <Marquee speed={60}>{LONG_TITLE}</Marquee>
          <Marquee speed={10} pauseOnHover={false}>{LONG_TITLE}</Marquee>
        </div>
      ),
    },
    {
      name: 'mode="loop"',
      description: "One direction, no rests, no jump at the seam; pauses on hover or focus.",
      render: () => (
        <div className="mx-auto flex w-56 flex-col gap-3 text-sm">
          <Marquee mode="loop">{LONG_TITLE}</Marquee>
          <Marquee mode="loop" separator="•" fadeEdges>{LONG_TITLE}</Marquee>
          <Marquee mode="loop" gap="sm" separator="/" speed={60}>{LONG_TITLE}</Marquee>
          <Marquee mode="loop">Midnight City</Marquee>
        </div>
      ),
    },
    {
      name: "Resizable container",
      description: "Drag the corner: the animation starts and stops live.",
      render: () => (
        <div className="mx-auto w-80 max-w-full resize-x overflow-auto rounded-ui border border-border p-2 text-sm">
          <Marquee>{"Resize me until this sentence no longer fits on a single line of the box"}</Marquee>
        </div>
      ),
    },
    {
      name: "Links inside",
      description: "Children can be nodes: each link is one Tab stop, and the line pauses under the pointer or the focus.",
      render: () => (
        <div className="mx-auto flex w-56 flex-col gap-2 text-sm">
          <Marquee>
            <Link href="#marquee">Miles Davis</Link>, <Link href="#marquee">John Coltrane</Link>, <Link href="#marquee">Cannonball Adderley</Link>
          </Marquee>
          <Marquee mode="loop" separator="•">
            <Link href="#marquee">Miles Davis</Link>, <Link href="#marquee">John Coltrane</Link>, <Link href="#marquee">Cannonball Adderley</Link>
          </Marquee>
          <Marquee>
            <Link href="#marquee">Bill Evans</Link>
          </Marquee>
        </div>
      ),
    },
    {
      name: "Stress",
      render: () => (
        <div className="mx-auto flex w-80 flex-col gap-2 text-sm">
          <Marquee>{LONG}</Marquee>
          <Marquee>{LONG_TITLE}</Marquee>
          <Marquee mode="loop" separator="•" fadeEdges>{LONG}</Marquee>
          <Marquee mode="loop" separator="•" gap="lg">{LONG_TITLE}</Marquee>
          <Marquee>{""}</Marquee>
          <Marquee mode="loop">{""}</Marquee>
          <Marquee><Link href="#marquee">{LONG}</Link></Marquee>
        </div>
      ),
    },
  ],
};
export default entry;
