"use client";

import { cn } from "@/lib/utils";

type Props = {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

export function SetupTextField({
  id,
  label,
  placeholder,
  value,
  error,
  onChange,
}: Props) {
  return (
    <div>
      <label htmlFor={id} className="text-[13px] font-semibold leading-[1.35]">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "mt-2 h-14 w-full rounded-[16px] border bg-surface-card px-4 text-[16px] text-ink outline-none",
          "placeholder:text-ink-muted/70 focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas",
          error ? "border-alert-missing" : "border-border-input",
        )}
      />
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-2 text-[13px] font-medium text-alert-missing"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
