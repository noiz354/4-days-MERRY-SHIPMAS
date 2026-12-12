import type { LatLng } from "@/lib/geo";

export type PlaceSuggestion = LatLng & { name: string };

/** Small offline gazetteer for the `/map` search field; no geocoding network needed. */
export const PLACE_SUGGESTIONS: readonly PlaceSuggestion[] = [
  { name: "Jakarta", lat: -6.2088, lng: 106.8456 },
  { name: "Lembang", lat: -6.8118, lng: 107.6175 },
  { name: "Bandung", lat: -6.9175, lng: 107.6191 },
  { name: "Rest Area KM 57", lat: -6.7, lng: 107.3 },
  { name: "SPBU KM 88", lat: -6.75, lng: 107.4 },
  { name: "Bogor", lat: -6.5971, lng: 106.806 },
  { name: "Cirebon", lat: -6.732, lng: 108.5523 },
  { name: "Semarang", lat: -6.9667, lng: 110.4167 },
  { name: "Yogyakarta", lat: -7.7956, lng: 110.3695 },
  { name: "Surabaya", lat: -7.2575, lng: 112.7521 },
  { name: "Malang", lat: -7.9666, lng: 112.6326 },
  { name: "Bali", lat: -8.4095, lng: 115.1889 },
];

/** Case-insensitive prefix/substring match, capped for the suggestion list. */
export function searchPlaces(query: string, limit = 5): PlaceSuggestion[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return PLACE_SUGGESTIONS.filter((place) =>
    place.name.toLowerCase().includes(needle),
  ).slice(0, limit);
}
