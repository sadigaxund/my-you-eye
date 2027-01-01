import { forwardRef, useState, useRef, useCallback, useEffect } from "react";
import type { HTMLAttributes, KeyboardEvent, ReactNode } from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Spinner } from "../spinner";
import { matchesAccept } from "./acceptFile";

const fileDropVariants = cva(
  "relative flex flex-col items-center justify-center gap-2 rounded-ui border-2 border-dashed p-8 text-center transition-colors cursor-pointer aria-[invalid=true]:border-danger focus-ring focus-visible:ring-[length:var(--focus-ring-width)] focus-visible:ring-ring",
  {
    variants: {
      state: {
        default: "border-border bg-bg hover:bg-secondary/50",
        dragging: "border-primary bg-primary/5",
        error: "border-danger bg-danger/5",
        success: "border-success bg-success/5",
      },
      size: {
        sm: "min-h-20 p-4 text-xs",
        md: "min-h-28 p-8 text-sm",
        lg: "min-h-40 p-10 text-base",
      },
    },
    defaultVariants: {
      state: "default",
      size: "md",
    },
  },
);

export type FileDropRejectReason = "type" | "size" | "count";
export interface FileDropRejection {
  file: File;
  reason: FileDropRejectReason;
}
export type FileDropState = "default" | "dragging" | "error" | "success";

export interface FileDropProps extends Omit<HTMLAttributes<HTMLDivElement>, "onDrop"> {
  /** Receives the files that passed validation (per file: valid files are still delivered when others are rejected). */
  onDrop?: (files: File[]) => void;
  /**
   * Rejected files with the reason. `count` rejects the whole batch when
   * `multiple={false}` and more than one file arrives.
   */
  onReject?: (rejected: FileDropRejection[]) => void;
  /** HTML `accept` format: comma list of `.ext`, `type/*` or `type/subtype`. Applied identically to drop and picker. */
  accept?: string;
  /** Accept several files (default true); false rejects a batch of more than one entirely. */
  multiple?: boolean;
  /** Largest file size in bytes; bigger files are rejected. No limit by default. */
  maxSize?: number;
  /** Drop zone size step; default "md". */
  size?: "sm" | "md" | "lg";
  /** Ignore drops and clicks and dim the zone; default false. */
  disabled?: boolean;
  /** Main line. Default "Drop files here or click to browse". */
  label?: ReactNode;
  /** Secondary line. Default derives from accept / maxSize / multiple. */
  hint?: ReactNode;
  /** Main line while dragging over. Default "Drop files here". */
  dragLabel?: ReactNode;
  /** Replaces the upload glyph. */
  icon?: ReactNode;
  /** Error line for a file `accept` refuses. Default "File type not accepted: {name}". */
  typeErrorLabel?: (file: File) => string;
  /** Error line for a file over `maxSize` (bytes). Default "File too large (max {n}MB): {name}". */
  sizeErrorLabel?: (file: File, maxSize: number) => string;
  /** Error line when `multiple={false}` gets several files. Default "Only one file allowed". */
  countErrorLabel?: string;
  /** Success line. Default "Files added". */
  successLabel?: ReactNode;
  /** Main line while busy. Falls back to `label`. */
  busyLabel?: ReactNode;
  /** Disabled + spinner + aria-busy; drops and clicks are ignored. */
  busy?: boolean;
  /** Controlled override of the visual state. */
  state?: FileDropState;
  /** ms before the success state clears on its own. Default 2000; `Infinity` keeps it. It also clears on the next drag-over. */
  successDuration?: number;
}

const DEFAULT_ICON = (
  <svg viewBox="0 0 24 24" className="size-8 shrink-0 fill-none stroke-current stroke-[1.5]" aria-hidden="true">
    <path d="M7 16a4 4 0 010-8 5 5 0 0110 0 4 4 0 010 8h-1M12 4v12m0 0l-3-3m3 3l3-3" />
  </svg>
);
const DRAG_ICON = (
  <svg viewBox="0 0 24 24" className="size-8 shrink-0 fill-none stroke-current stroke-[1.5]" aria-hidden="true">
    <path d="M12 4v12m0 0l-3-3m3 3l3-3M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
  </svg>
);

const typeError = (file: File) => `File type not accepted: ${file.name}`;
const sizeError = (file: File, maxSize: number) => `File too large (max ${(maxSize / 1024 / 1024).toFixed(0)}MB): ${file.name}`;

const FileDrop = forwardRef<HTMLDivElement, FileDropProps>(
  (
    {
      className, onDrop, onReject, accept, multiple = true, maxSize, size, disabled, label, hint, dragLabel, icon,
      successLabel, busyLabel, typeErrorLabel = typeError, sizeErrorLabel = sizeError, countErrorLabel = "Only one file allowed", busy = false, state: stateProp, successDuration = 2000, onKeyDown, onClick, ...props
    },
    ref,
  ) => {
    const [dragOver, setDragOver] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const inert = Boolean(disabled || busy);

    useEffect(() => {
      if (!success || !Number.isFinite(successDuration)) return;
      const id = setTimeout(() => setSuccess(false), successDuration);
      return () => clearTimeout(id);
    }, [success, successDuration]);

    const validateAndDrop = useCallback((files: FileList) => {
      setError(null);
      setSuccess(false);
      const fileArray = Array.from(files);
      if (!multiple && fileArray.length > 1) {
        setError(countErrorLabel);
        onReject?.(fileArray.map((file) => ({ file, reason: "count" as const })));
        return;
      }
      const accepted: File[] = [];
      const rejected: FileDropRejection[] = [];
      let message: string | null = null;
      for (const file of fileArray) {
        if (accept && !matchesAccept(file, accept)) {
          rejected.push({ file, reason: "type" });
          message ??= typeErrorLabel(file);
        } else if (maxSize && file.size > maxSize) {
          rejected.push({ file, reason: "size" });
          message ??= sizeErrorLabel(file, maxSize);
        } else {
          accepted.push(file);
        }
      }
      if (message) setError(message);
      if (rejected.length) onReject?.(rejected);
      if (accepted.length) {
        setSuccess(true);
        onDrop?.(accepted);
      }
    }, [multiple, accept, maxSize, onDrop, onReject, typeErrorLabel, sizeErrorLabel, countErrorLabel]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
      e.preventDefault();
      if (inert) return;
      setSuccess(false);
      setDragOver(true);
    }, [inert]);

    const handleDragLeave = useCallback(() => setDragOver(false), []);

    const handleDrop = useCallback((e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (inert) return;
      validateAndDrop(e.dataTransfer.files);
    }, [inert, validateAndDrop]);

    const openPicker = useCallback(() => inputRef.current?.click(), []);

    const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) validateAndDrop(e.target.files);
      e.target.value = ""; // let the same file be picked again
    }, [validateAndDrop]);

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || inert || e.target !== e.currentTarget) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openPicker();
      }
    };

    const computed: FileDropState = disabled ? "default" : error ? "error" : success ? "success" : dragOver ? "dragging" : "default";
    const state = stateProp ?? computed;
    const dragging = state === "dragging";
    const statusText = busy ? (busyLabel ?? label) : error ?? (state === "success" ? (successLabel ?? "Files added") : null);

    return (
      <div
        ref={ref}
        role="button"
        tabIndex={inert ? -1 : 0}
        aria-disabled={inert || undefined}
        aria-busy={busy || undefined}
        className={cn(fileDropVariants({ state, size }), inert && "cursor-not-allowed", disabled && "opacity-50", busy && "opacity-75", className)}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onKeyDown={handleKeyDown}
        onClick={(e) => {
          onClick?.(e);
          if (!inert && !e.defaultPrevented) openPicker();
        }}
        {...props}
      >
        <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" tabIndex={-1} aria-hidden="true" onChange={handleFileChange} />
        {/* Live status for assistive tech; the root is `relative` so sr-only stays contained. */}
        <span className="sr-only" role="status" aria-live="polite">{typeof statusText === "string" ? statusText : ""}</span>
        {busy ? (
          <Spinner size="sm" className="text-primary" />
        ) : (
          <span className={cn("flex shrink-0", dragging ? "text-primary" : "text-muted")}>{icon ?? (dragging ? DRAG_ICON : DEFAULT_ICON)}</span>
        )}
        {/* Text slots wrap (wrap-anywhere) so caller strings never escape the zone. */}
        {dragging ? (
          <p className="min-w-0 max-w-full font-medium text-primary wrap-anywhere">{dragLabel ?? "Drop files here"}</p>
        ) : (
          <>
            <p className="min-w-0 max-w-full font-medium text-fg wrap-anywhere">
              {busy ? (busyLabel ?? label ?? "Drop files here or click to browse") : error || state === "success" ? "" : (label ?? "Drop files here or click to browse")}
            </p>
            {!busy && error && <p className="min-w-0 max-w-full text-xs text-danger wrap-anywhere">{error}</p>}
            {!busy && !error && state === "success" && <p className="min-w-0 max-w-full text-xs text-success wrap-anywhere">{successLabel ?? "Files added"}</p>}
            {!error && state !== "success" && (
              <p className="min-w-0 max-w-full text-xs text-muted wrap-anywhere">
                {hint ?? (
                  <>
                    {accept ? `Accepts: ${accept}` : "Any file type"}
                    {maxSize ? ` · Max ${(maxSize / 1024 / 1024).toFixed(0)}MB` : ""}
                    {multiple ? " · Multiple" : ""}
                  </>
                )}
              </p>
            )}
          </>
        )}
      </div>
    );
  },
);
FileDrop.displayName = "FileDrop";

export { FileDrop, fileDropVariants };
