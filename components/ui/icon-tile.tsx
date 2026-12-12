import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Adapted from `adopt/keenthemes-reui/.../reui/icon-tile.tsx` L29–60:
 * cva variant/size structure kept, retokenized to the 12 §3 tokens.
 * `soft` = `--accent-voice-soft` fill with `#9A3412` glyph (6.71:1);
 * `solid` = `--accent-voice` fill with white glyph (5.18:1).
 */
const iconTileStyles = cva(
  "relative inline-flex shrink-0 items-center justify-center align-middle rounded-[12px] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        outline: "border border-[#948F86]/40 bg-surface-card text-ink",
        soft: "bg-accent-voice-soft text-[#9A3412]",
        solid: "bg-accent-voice text-white",
        frame: "border border-[#948F86]/40 bg-action-later text-ink",
      },
      size: {
        sm: "size-8 [&_svg]:size-4",
        default: "size-10 [&_svg]:size-5",
        lg: "size-12 [&_svg]:size-6",
      },
      radius: {
        default: "",
        full: "rounded-full",
      },
    },
    defaultVariants: { variant: "soft", size: "default", radius: "default" },
  },
);

export type IconTileProps = ComponentProps<"span"> & VariantProps<typeof iconTileStyles>;

export function IconTile({ className, variant, size, radius, ...props }: IconTileProps) {
  return (
    <span
      data-slot="icon-tile"
      data-variant={variant ?? "soft"}
      className={cn(iconTileStyles({ variant, size, radius }), className)}
      {...props}
    />
  );
}
