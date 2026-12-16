import type { Item } from "@/lib/types";

/**
 * The six Core slots, named once for gate, tabs and brain-dump matching.
 * `keywords` deliberately reuse the icon-key vocabulary in lib/icon-keys.ts:
 * the same words that pick an item's icon also decide which slot it fills,
 * so "powerbank" in speech can never fill the charger slot.
 */
export const CORE_SLOTS = [
  { key: "luggage", labelEn: "Suitcase", labelId: "Koper", patterns: [/koper|suitcase|luggage|tas\s*besar/i] },
  { key: "medicine", labelEn: "Medicine kit", labelId: "Obat & P3K", patterns: [/obat|p3k|vitamin|antimo|tolak\s*angin|minyak\s*(kayu|telon)|betadine|inhaler/i] },
  { key: "documents", labelEn: "Documents", labelId: "Dokumen & STNK", patterns: [/dokumen|stnk|ktp|paspor|passport|\bsim\b|tiket|ticket/i] },
  { key: "kids", labelEn: "Kids' gear & bottle", labelId: "Perlengkapan anak & botol", patterns: [/popok|diaper|botol|baby\s*bottle|dot\s*bayi/i] },
  { key: "snacks", labelEn: "Snacks & drinks", labelId: "Camilan & minum", patterns: [/susu|buah|snack|camilan|makan|makanan|roti|kopi|air\s*minum|minum/i] },
  { key: "charger", labelEn: "Phone charger", labelId: "Charger HP", patterns: [/charger|cas\b|colok|power\s*bank|kabel|adaptor|adapter/i] },
] as const;

export type CoreSlotKey = (typeof CORE_SLOTS)[number]["key"];

const SLOT_BY_KEY = new Map(CORE_SLOTS.map((slot) => [slot.key, slot]));

/** First slot whose keywords appear in an item name, or null. */
export function matchCoreSlot(name: string): CoreSlotKey | null {
  const text = name.toLowerCase();
  for (const slot of CORE_SLOTS) {
    if (slot.patterns.some((pattern) => pattern.test(text))) return slot.key;
  }
  return null;
}

/** Slot filled by name keywords, used when the item itself is not flagged core. */
export function isCoreByName(name: string): boolean {
  return matchCoreSlot(name) !== null;
}

/** Slots with at least one core-flagged item OR a keyword match anywhere on the list. */
export function filledCoreSlots(items: readonly Item[]): Set<CoreSlotKey> {
  const filled = new Set<CoreSlotKey>();
  for (const item of items) {
    if (item.isCoreMustHave === true) {
      const slot = matchCoreSlot(item.name);
      if (slot) filled.add(slot);
    }
    const byName = matchCoreSlot(item.name);
    if (byName) filled.add(byName);
  }
  return filled;
}

export function missingCoreSlots(items: readonly Item[]): CoreSlotKey[] {
  const filled = filledCoreSlots(items);
  return CORE_SLOTS.map((slot) => slot.key).filter((key) => !filled.has(key));
}

export function coreSlotLabel(key: CoreSlotKey, lang: "en" | "id"): string {
  const slot = SLOT_BY_KEY.get(key);
  if (!slot) return key;
  return lang === "id" ? slot.labelId : slot.labelEn;
}
