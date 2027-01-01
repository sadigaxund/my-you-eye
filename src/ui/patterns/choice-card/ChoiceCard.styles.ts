import { cva } from "class-variance-authority";

// The card is Card's own surface and paints the state itself (#210): the picked border on its one edge, and the
// picked / hover fill as a flat background layer over `bg-surface`, behind the content. The radio Item is an
// absolute overlay (`data-choice`: radio, toggle button or link) that is only the press area and the focus ring, so the content
// is never inside it. A link never matches `:enabled`, hence its own hover selector.
export const choiceCardVariants = cva(
  "relative flex min-w-0 flex-col gap-inline bg-surface bg-[linear-gradient(var(--choice-fill,transparent),var(--choice-fill,transparent))] text-fg has-[button:disabled]:opacity-50 has-[>a[data-choice][aria-disabled=true]]:opacity-50 has-[>[data-choice][data-state=checked]]:border-primary has-[>[data-choice][data-state=checked]]:[--choice-fill:var(--color-primary-soft)]",
  {
    variants: {
      hover: {
        secondary: "[@media(hover:hover)]:has-[>[data-choice][data-state=unchecked]:enabled:hover]:[--choice-fill:color-mix(in_oklab,var(--color-secondary)_50%,transparent)] [@media(hover:hover)]:has-[>a[data-choice][href]:hover]:[--choice-fill:color-mix(in_oklab,var(--color-secondary)_50%,transparent)]",
        surface: "[@media(hover:hover)]:has-[>[data-choice][data-state=unchecked]:enabled:hover]:[--choice-fill:var(--color-surface-hover)] [@media(hover:hover)]:has-[>a[data-choice][href]:hover]:[--choice-fill:var(--color-surface-hover)]",
      },
      radius: { ui: "rounded-ui", lg: "rounded-ui-lg", sm: "rounded-ui-sm" },
      padding: { sm: "p-panel-sm", md: "p-panel", lg: "p-panel-lg", step: "p-(--choice-card-pad)", tile: "px-0 py-2.5" },
    },
    defaultVariants: { radius: "ui", padding: "md", hover: "secondary" },
  },
);
// Media bleeds to the card's edge by cancelling whichever padding the card uses. It is positioned, so it sits above the
// overlay: a press on the picture passes through to it, while a button or link inside the media keeps its own.
export const mediaVariants = cva("pointer-events-none relative block [&_:is(a,button,input,[role=slider])]:pointer-events-auto min-w-0 overflow-hidden rounded-t-[inherit] [&_img]:block [&_img]:size-full [&_img]:object-cover", {
  variants: {
    padding: { sm: "-mx-panel-sm -mt-panel-sm", md: "-mx-panel -mt-panel", lg: "-mx-panel-lg -mt-panel-lg", step: "-mx-(--choice-card-pad) -mt-(--choice-card-pad)", tile: "-mt-2.5" },
    mediaGap: { sm: "", md: "mb-1" },
    aspect: { auto: "", video: "aspect-video", square: "aspect-square", wide: "aspect-[2/1]" },
  },
  defaultVariants: { padding: "md", aspect: "auto", mediaGap: "sm" },
});
// Tile head: the icon over the name. The icon lets the press through to the radio (its own controls keep it);
// the text keeps 4px from the border, which has no side padding to give.
export const TILE_LEADING =
  "pointer-events-none relative z-10 flex shrink-0 justify-center [&_:is(a,button,input,[role=slider])]:pointer-events-auto [&>svg:not([class*=size-])]:size-4";
export const OVERLAY =
  "absolute inset-0 cursor-pointer rounded-[inherit] text-start focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring disabled:cursor-not-allowed";
