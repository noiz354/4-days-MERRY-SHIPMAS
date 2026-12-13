"use client";

import type { ReactElement } from "react";
import { FluentEmoji } from "@lobehub/fluent-emoji";
import { EMOJI_BY_ICON } from "@/lib/icon-keys";

/**
 * Adapted from `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx` L43–103.
 * One 3D icon per `iconKey`; on CDN/offline failure FluentEmoji falls back to
 * the native unicode glyph, so the list never renders a broken image.
 */
export function ItemEmoji({
  iconKey,
  size = 36,
  className,
}: {
  iconKey: string;
  size?: number;
  className?: string;
}): ReactElement {
  const emoji = EMOJI_BY_ICON[iconKey] ?? EMOJI_BY_ICON.box ?? "📦";
  return (
    <FluentEmoji
      emoji={emoji}
      size={size}
      type="3d"
      className={className}
      aria-hidden
    />
  );
}
