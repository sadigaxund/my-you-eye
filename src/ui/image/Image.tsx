import { forwardRef, useState } from "react";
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
   */
  fallback?: ReactNode;
  /** Called when the fallback is shown because the image failed to load (not for an empty `src`). */
  onFallback?: () => void;
}

const Image = forwardRef<HTMLImageElement, ImageProps>(
  (
    { className, fit, radius, aspect, bordered, shadowed, caption, alt = "", fallback, onFallback, onError, src, loading = "lazy", ...props },
    ref,
  ) => {
    // Remember WHICH src failed (not a boolean) so a new src is retried.
    const [failed, setFailed] = useState<string | null>(null);
    const showFallback = fallback != null && (!src || failed === src);
    const handleError = (e: SyntheticEvent<HTMLImageElement, Event>) => {
      onError?.(e);
      if (fallback != null && src) {
        setFailed(src);
        onFallback?.();
      }
    };
    const box = cn(imageVariants({ fit, radius, aspect, bordered, shadowed }), className);
    const img = showFallback ? (
      <span
        className={cn(box, "inline-flex items-center justify-center overflow-hidden bg-secondary text-muted")}
        {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      >
        {fallback}
      </span>
    ) : (
      <img ref={ref} alt={alt} src={src} loading={loading} onError={handleError} className={box} {...props} />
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
