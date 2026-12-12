import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 rounded-[16px] font-semibold transition-[transform,box-shadow,background-color] duration-75 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hud-pill focus-visible:ring-offset-2 focus-visible:ring-offset-bg-canvas disabled:cursor-not-allowed disabled:opacity-70",
  {
    variants: {
      variant: {
        primary:
          "bg-accent-voice text-white shadow-[0_6px_0_0_#9A3412] hover:bg-[#A93A0B] active:translate-y-[4px] active:shadow-[0_2px_0_0_#9A3412]",
        secondary:
          "bg-action-later text-[#2D2D30] shadow-[0_6px_0_0_#C7C5BE] hover:bg-[#DDDCD6] active:translate-y-[4px] active:shadow-[0_2px_0_0_#C7C5BE]",
        hud: "bg-hud-pill text-white hover:bg-[#3A3A3D]",
      },
      size: {
        hero: "h-16 w-full px-6 text-[16px]",
        action: "h-14 w-full px-6 text-[16px]",
        compact: "min-h-11 px-4 text-[13px]",
      },
    },
    defaultVariants: { variant: "primary", size: "action" },
  },
);

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonStyles>;

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonStyles({ variant, size }), className)}
      {...props}
    />
  );
}
