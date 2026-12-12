"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Camera, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Adapted from `adopt/shadcnblocks-kibo/packages/dropzone/index.tsx`:
 * drag-and-drop + file picker, with mobile `capture="environment"` so the
 * camera opens straight from the system picker when the page camera stream
 * is unavailable or denied.
 */
export function Dropzone({
  label,
  hint,
  disabled = false,
  emphasized = false,
  onFiles,
}: {
  label: string;
  hint?: string;
  disabled?: boolean;
  /** Camera-denied state: make the fallback impossible to miss. */
  emphasized?: boolean;
  onFiles: (files: File[]) => void;
}): React.JSX.Element {
  const [dragActive, setDragActive] = useState(false);
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length > 0) onFiles(accepted);
    },
    [onFiles],
  );

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
    noClick: false,
    noKeyboard: false,
    disabled,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
    onDropAccepted: () => setDragActive(false),
    onDropRejected: () => setDragActive(false),
  });

  return (
    <div
      {...getRootProps()}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      aria-label={label}
      className={cn(
        "flex min-h-12 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-[16px] border-2 border-dashed px-4 py-3 text-center transition-[border-color,background-color] duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
        emphasized
          ? "border-warn-hitl bg-warn-hitl/10"
          : "border-border-input/60 bg-surface-card",
        dragActive && "border-accent-voice bg-accent-voice-soft",
        disabled && "cursor-not-allowed opacity-60",
      )}
    >
      <input {...getInputProps()} capture="environment" />
      <span className="inline-flex items-center gap-2 text-[15px] font-semibold text-ink">
        <Upload aria-hidden className="size-5 shrink-0" strokeWidth={2.5} />
        {label}
      </span>
      {hint ? (
        <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-muted">
          <Camera aria-hidden className="size-3.5 shrink-0" strokeWidth={2} />
          {hint}
        </span>
      ) : null}
      <button
        type="button"
        disabled={disabled}
        onClick={(event) => {
          event.stopPropagation();
          open();
        }}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      >
        {label}
      </button>
    </div>
  );
}
