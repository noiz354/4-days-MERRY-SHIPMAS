"use client";

import { FluentEmoji } from "@lobehub/fluent-emoji";

/**
 * Adapted from `adopt/lobehub-fluent-emoji/src/FluentEmoji/index.tsx` L43–103.
 * One 3D icon per `iconKey`; on CDN/offline failure FluentEmoji falls back to
 * the native unicode glyph, so the list never renders a broken image.
 */
const EMOJI_BY_ICON: Record<string, string> = {
  luggage: "🧳",
  pill: "💊",
  document: "📄",
  milk: "🥛",
  charger: "🔌",
  bottle: "🍼",
  lamp: "🔦",
  shirt: "👕",
  toiletries: "🧴",
  raincoat: "🧥",
  diaper: "🧷",
  snack: "🍎",
  box: "📦",
};

export function ItemEmoji({
  iconKey,
  size = 36,
  className,
}: {
  iconKey: string;
  size?: number;
  className?: string;
}) {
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
