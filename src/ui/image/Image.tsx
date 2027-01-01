import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ImgHTMLAttributes, ReactNode, SyntheticEvent } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const imageVariants = cva("inline-block object-cover bg-secondary", {
  variants: {
    fit: {
      cover: "object-cover",
      contain: "object-contain",
      fill: "object-fill",
      none: "object-none",
      scaleDown: "object-scale-down",
    },
    radius: {
      none: "rounded-none",
      sm: "rounded-ui-sm",
      md: "rounded-ui",
      lg: "rounded-ui-lg",
      full: "rounded-full",
    },
    aspect: {
      auto: "aspect-auto",
      square: "aspect-square",
      video: "aspect-video",
      wide: "aspect-[16/9]",
      tall: "aspect-[3/4]",
    },
    bordered: {
      true: "ring-1 ring-border",
    },
    shadowed: {
      true: "shadow-card",
    },
  },
  defaultVariants: {
    fit: "cover",
    radius: "md",
    aspect: "auto",
  },
});

// useLayoutEffect warns on the server; the check below must run before paint on the client.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** The preview is the `<img>`'s own background, so it needs the background twin of each object-fit. */
const PREVIEW_SIZE = { cover: "cover", contain: "contain", fill: "100% 100%", none: "auto", scaleDown: "contain" } as const;

export interface ImageProps
  extends ImgHTMLAttributes<HTMLImageElement>,
    VariantProps<typeof imageVariants> {
  /** Text under the picture; wraps the image in a `<figure>`. */
  caption?: string;
  /**
   * Shown in place of the image when `src` is empty or the image fails to load.
   * Same box (aspect, radius, size classes), `bg-secondary text-muted`, content centred.
   * The failing `src` is remembered, so a new `src` is tried again. Without
   * `alt` the fallback is aria-hidden; with `alt` it is `role="img"` + `aria-label`.
   * The fallback is a `<span>`, so `ref` points at the `<img>` only while it renders.
   *
   * The `<img>` stays invisible (`visibility: hidden`, layout kept) until it has loaded, so a
   * missing picture never flashes the browser's broken-image icon, with or without a fallback.
   * Already-cached images are detected on mount and show immediately.
   */
  fallback?: ReactNode;
  /** Called when the fallback is shown because the image failed to load (not for an empty `src`). */
  onFallback?: () => void;
  /**
   * A smaller version of the same picture (usually already cached, e.g. a list thumbnail). Shown as soon as it
   * is known to have loaded (at once when cached; until then the box is empty, as without it) in the
   * same box and `fit`, replaced without an empty frame when `src` has loaded, and kept when `src` fails or
   * is empty; `fallback` then shows only if the preview fails too. Give the image a size (class, `aspect`
   * or `width`/`height`): the box cannot take its size from `src` before it loads. Follows `fit`, not an `object-*` class.
   */
  previewSrc?: string;
}

const Image = forwardRef<HTMLImageElement, ImageProps>(
  (
    { className, fit, radius, aspect, bordered, shadowed, caption, alt = "", fallback, onFallback, onError, onLoad, src: mainSrc, srcSet, sizes, previewSrc, style, loading = "lazy", ...props },
    ref,
  ) => {
    // Remember WHICH src failed (not a boolean) so a new src is retried.
    const [failed, setFailed] = useState<string | null>(null);
    // Same idea for load: remember WHICH src has loaded; a new src is hidden again until it does.
    const [loaded, setLoaded] = useState<string | null>(null);
    // The preview stands in as the real <img> once the main picture has failed (or there is none).
    const [mainFailed, setMainFailed] = useState<string | null>(null);
    const standIn = !!previewSrc && (!mainSrc || mainFailed === mainSrc);
    const src = standIn ? previewSrc : mainSrc;
    // Which preview is known to exist. Until it is, the <img> stays invisible: visible with a missing picture
    // and nothing behind it, the browser may draw its broken-picture mark (#239).
    const [previewOk, setPreviewOk] = useState<string | null>(null);
    // Behind the main picture: until it is decoded, so the change-over never paints an empty box.
    const behind = !!previewSrc && !standIn && loaded !== src && previewOk === previewSrc;
    const imgRef = useRef<HTMLImageElement | null>(null);
    const setRefs = useCallback(
      (el: HTMLImageElement | null) => {
        imgRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      },
      [ref],
    );
    const showFallback = fallback != null && (!src || failed === src);
    const handleError = (e: SyntheticEvent<HTMLImageElement, Event>) => {
      if (!standIn || !mainSrc) onError?.(e); // reported once, for the picture the caller asked for
      if (previewSrc && !standIn && mainSrc) {
        setMainFailed(mainSrc);
        return;
      }
      if (fallback != null && src) {
        setFailed(src);
        onFallback?.();
      }
    };
    // An image that finished before React attached its handlers (cache, SSR hydration) never
    // fires load/error again: read its state directly.
    useIsoLayoutEffect(() => {
      const el = imgRef.current;
      if (!el || !src || !el.complete) return;
      if (el.naturalWidth > 0) setLoaded(src);
      else if (previewSrc && !standIn) setMainFailed(src);
      else if (fallback != null) setFailed(src);
    }, [src, fallback, previewSrc, standIn]);
    // Probe the preview with a detached image of the element's own window. A cached one is complete at once,
    // so it is still in the first painted frame. A failed one needs nothing: the <img> just stays hidden.
    useIsoLayoutEffect(() => {
      const el = imgRef.current;
      if (!el || !previewSrc || standIn || (el.complete && el.naturalWidth > 0)) return;
      const probe = new (el.ownerDocument.defaultView ?? window).Image();
      const ok = () => setPreviewOk(previewSrc);
      probe.src = previewSrc;
      if (probe.complete && probe.naturalWidth > 0) ok();
      else probe.onload = ok;
      return () => {
        probe.onload = null;
      };
    }, [previewSrc, standIn, mainSrc]);
    const box = cn(imageVariants({ fit, radius, aspect, bordered, shadowed }), className);
    const img = showFallback ? (
      <span
        className={cn(box, "inline-flex items-center justify-center overflow-hidden bg-secondary text-muted")}
        {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      >
        {fallback}
      </span>
    ) : (
      <img
        // With a preview each picture gets its own element: a browser keeps painting the OLD src until the new one is in.
        key={previewSrc ? src : undefined}
        ref={setRefs}
        alt={alt}
        src={src}
        srcSet={standIn ? undefined : srcSet}
        sizes={standIn ? undefined : sizes}
        loading={loading}
        onLoad={(e) => {
          if (src && behind) {
            const done = () => setLoaded(src);
            e.currentTarget.decode().then(done, done);
          } else if (src) setLoaded(src);
          if (!standIn) onLoad?.(e);
        }}
        onError={handleError}
        className={cn(box, src && loaded !== src && !behind && "invisible", behind && "bg-center bg-no-repeat text-transparent")}
        style={behind ? ({ backgroundImage: `url(${JSON.stringify(previewSrc)})`, backgroundSize: PREVIEW_SIZE[fit ?? "cover"], ...style } satisfies CSSProperties) : style}
        {...props}
      />
    );
    if (caption) {
      return (
        <figure className="inline-flex max-w-full flex-col gap-1.5">
          {img}
          {/* Caption strategy: wrap-anywhere (long unbroken strings break instead of widening the figure). */}
          <figcaption className="min-w-0 wrap-anywhere text-xs text-muted text-center">{caption}</figcaption>
        </figure>
      );
    }
    return img;
  },
);
Image.displayName = "Image";

export { Image, imageVariants };
