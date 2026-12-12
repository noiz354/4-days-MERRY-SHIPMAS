"use client";

import { useContext, type ComponentProps } from "react";
import { OTPInput, OTPInputContext } from "input-otp";
import { cn } from "@/lib/utils";

/**
 * Adapted from `adopt/shadcn-ui-ui/.../ui/input-otp.tsx#L8-L76`.
 * One real `<input>` (native OTP autofill) with six token-styled slots.
 */
export function InputOTP({
  className,
  containerClassName,
  ...props
}: ComponentProps<typeof OTPInput> & { containerClassName?: string }) {
  return (
    <OTPInput
      data-slot="input-otp"
      containerClassName={cn(
        "flex w-full items-center gap-2 has-disabled:opacity-60",
        containerClassName,
      )}
      className={cn("disabled:cursor-not-allowed", className)}
      {...props}
    />
  );
}

export function InputOTPGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="input-otp-group"
      className={cn("flex w-full items-center gap-2", className)}
      {...props}
    />
  );
}

export function InputOTPSlot({
  index,
  invalid = false,
  className,
  ...props
}: ComponentProps<"div"> & { index: number; invalid?: boolean }) {
  const context = useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = context?.slots[index] ?? {};

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      data-invalid={invalid}
      className={cn(
        "relative flex min-h-[56px] min-w-0 flex-1 items-center justify-center rounded-[14px] border border-border-input bg-surface-card text-[24px] font-bold tabular-nums text-ink",
        invalid && "border-alert-missing text-alert-missing",
        invalid
          ? "data-[active=true]:border-alert-missing"
          : "data-[active=true]:border-hud-pill",
        "data-[active=true]:z-10 data-[active=true]:ring-2 data-[active=true]:ring-hud-pill",
        className,
      )}
      {...props}
    >
      {char}
      {hasFakeCaret ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="h-6 w-px animate-caret-blink bg-ink" />
        </span>
      ) : null}
    </div>
  );
}
