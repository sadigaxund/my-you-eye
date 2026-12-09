import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ImgHTMLAttributes, ReactNode, SyntheticEvent } from "react";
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

export interface ImageProps
  extends ImgHTMLAttributes<HTMLImageElement>,
    VariantProps<typeof imageVariants> {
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
}

const Image = forwardRef<HTMLImageElement, ImageProps>(
  (
    { className, fit, radius, aspect, bordered, shadowed, caption, alt = "", fallback, onFallback, onError, onLoad, src, loading = "lazy", ...props },
    ref,
  ) => {
    // Remember WHICH src failed (not a boolean) so a new src is retried.
    const [failed, setFailed] = useState<string | null>(null);
    // Same idea for load: remember WHICH src has loaded; a new src is hidden again until it does.
    const [loaded, setLoaded] = useState<string | null>(null);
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
      onError?.(e);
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
      else if (fallback != null) setFailed(src);
    }, [src, fallback]);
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
        ref={setRefs}
        alt={alt}
        src={src}
        loading={loading}
        onLoad={(e) => {
          if (src) setLoaded(src);
          onLoad?.(e);
        }}
        onError={handleError}
        className={cn(box, src && loaded !== src && "invisible")}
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
